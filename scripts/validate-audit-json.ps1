$ErrorActionPreference = "Stop"
$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$initdb = Join-Path $pgBin "initdb.exe"
$pgCtl = Join-Path $pgBin "pg_ctl.exe"
$psql = Join-Path $pgBin "psql.exe"
foreach ($tool in @($initdb, $pgCtl, $psql)) {
  if (-not (Test-Path -LiteralPath $tool -PathType Leaf)) { throw "PostgreSQL 18 local test tools were not found." }
}

$root = Join-Path $env:LOCALAPPDATA ("Temp\opencode\audit-json-check-" + [Guid]::NewGuid().ToString("N"))
$data = Join-Path $root "data"
$log = Join-Path $root "postgres.log"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$listener.Start()
$port = ([Net.IPEndPoint]$listener.LocalEndpoint).Port
$listener.Stop()
New-Item -ItemType Directory -Force -Path $root | Out-Null
$started = $false

function Invoke-AuditPsql([string[]]$Arguments) {
  $output = & $psql -q -X -w -A -t -v ON_ERROR_STOP=1 -h "127.0.0.1" -p "$port" -U postgres -d postgres @Arguments
  if ($LASTEXITCODE -ne 0) { throw "Local consolidated audit SQL failed; no remote database was accessed." }
  return @($output | ForEach-Object { $_.ToString() })
}

try {
  & $initdb -D $data -U postgres --auth-local=trust --auth-host=trust --no-locale -E UTF8 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Could not initialize the temporary local audit database." }
  & $pgCtl -D $data -l $log -o "-h 127.0.0.1 -p $port -c autovacuum=off" start
  if ($LASTEXITCODE -ne 0) { throw "Could not start the temporary local audit database." }
  $started = $true

  $bootstrap = @'
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema storage;
create table storage.buckets (id text primary key, name text not null, public boolean not null default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text not null, name text not null);
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.buckets, storage.objects to postgres, anon, authenticated, service_role;
'@
  $bootstrapPath = Join-Path $root "bootstrap.sql"
  [IO.File]::WriteAllText($bootstrapPath, $bootstrap, [Text.UTF8Encoding]::new($false))
  Invoke-AuditPsql @("-f", $bootstrapPath) | Out-Null

  $auditPath = Join-Path $PSScriptRoot "..\docs\auditoria-banco-producao.sql"
  $withoutLedger = @(Invoke-AuditPsql @("-f", $auditPath)) -join "`n"
  $withoutLedgerJson = $withoutLedger | ConvertFrom-Json
  if ($withoutLedgerJson.migration_ledger.exists -ne $false -or $withoutLedgerJson.migration_ledger.entries_xml -notmatch "Ledger ausente") {
    throw "The consolidated report did not represent an absent ledger correctly."
  }

  Invoke-AuditPsql @("-c", "create schema supabase_migrations; create table supabase_migrations.schema_migrations(version text primary key, name text); insert into supabase_migrations.schema_migrations values ('20261227150000','create_profiles');") | Out-Null
  $withLedger = @(Invoke-AuditPsql @("-f", $auditPath)) -join "`n"
  $withLedgerJson = $withLedger | ConvertFrom-Json
  if ($withLedgerJson.migration_ledger.exists -ne $true -or $withLedgerJson.migration_ledger.entries_xml -notmatch "20261227150000") {
    throw "The consolidated report did not include the present ledger entry."
  }
  if ($withLedgerJson.tables_rls_columns -isnot [Array] -or $withLedgerJson.rls_policies -isnot [Array] -or
      $withLedgerJson.effective_table_privileges -isnot [Array] -or $withLedgerJson.functions_rpc_security_and_definitions -isnot [Array] -or
      $withLedgerJson.triggers -isnot [Array] -or $withLedgerJson.constraints_foreign_keys -isnot [Array] -or
      $withLedgerJson.indexes -isnot [Array] -or $withLedgerJson.storage -isnot [Array] -or
      $null -eq $withLedgerJson.storage_objects_rls) {
    throw "One or more consolidated JSON sections were not arrays."
  }

  [PSCustomObject]@{
    absentLedgerProducesJson = $true
    presentLedgerProducesJson = $true
    allAuditSectionsPresent = $true
    singleReportColumn = $true
  } | ConvertTo-Json -Compress
} finally {
  if ($started) { & $pgCtl -D $data -m immediate stop | Out-Null }
  Remove-Item -LiteralPath $root -Recurse -Force -ErrorAction SilentlyContinue
}

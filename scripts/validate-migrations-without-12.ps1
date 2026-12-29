$ErrorActionPreference = "Stop"
$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$initdb = Join-Path $pgBin "initdb.exe"
$pgCtl = Join-Path $pgBin "pg_ctl.exe"
$psql = Join-Path $pgBin "psql.exe"
foreach ($tool in @($initdb, $pgCtl, $psql)) {
  if (-not (Test-Path -LiteralPath $tool -PathType Leaf)) { throw "Required local PostgreSQL 18 tool was not found." }
}

$migrationDirectory = Join-Path $PSScriptRoot "..\supabase\migrations"
$migrations = @(Get-ChildItem -LiteralPath $migrationDirectory -Filter "*.sql" -File |
  Where-Object { $_.Name -notlike "20261228120000_*" } |
  Sort-Object Name)
if ($migrations.Count -ne 9 -or -not ($migrations.Name -contains "20261228160000_fix_character_concurrency_rpc_ambiguity.sql")) {
  throw "Expected the nine-file historical path excluding only migration 12, including migration 16."
}

$root = Join-Path $env:LOCALAPPDATA ("Temp\opencode\migration-history-without-12-" + [Guid]::NewGuid().ToString("N"))
$dataDirectory = Join-Path $root "data"
$logPath = Join-Path $root "postgres.log"
$progressPath = Join-Path $root "validation-progress.log"
$portListener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$portListener.Start()
$port = ([Net.IPEndPoint]$portListener.LocalEndpoint).Port
$portListener.Stop()
New-Item -ItemType Directory -Force -Path $root | Out-Null
$serverStarted = $false

function Invoke-LocalPsql([string[]]$PsqlArgs) {
  $output = & $psql -X -w -A -t -v ON_ERROR_STOP=1 -h "127.0.0.1" -p "$port" -U postgres -d postgres @PsqlArgs
  if ($LASTEXITCODE -ne 0) { throw "Local migration-history validation failed; no remote project was accessed." }
  return @($output | ForEach-Object { $_.ToString().Trim() } | Where-Object { $_ -ne "" })
}

function Write-ValidationProgress([string]$Message) {
  Add-Content -LiteralPath $progressPath -Value $Message
  Write-Output $Message
}

try {
  Write-ValidationProgress "Initializing an isolated local PostgreSQL cluster."
  & $initdb -D $dataDirectory -U postgres --auth-local=trust --auth-host=trust --no-locale -E UTF8 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Could not initialize the temporary local PostgreSQL cluster." }
  Write-ValidationProgress "Local PostgreSQL cluster initialized."
  & $pgCtl -D $dataDirectory -l $logPath -o "-h 127.0.0.1 -p $port -c autovacuum=off" start
  if ($LASTEXITCODE -ne 0) { throw "Could not start the temporary local PostgreSQL cluster." }
  $serverStarted = $true
  Write-ValidationProgress "Local PostgreSQL server started."

  $bootstrap = @'
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create schema storage;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null,
  name text not null
);
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.buckets, storage.objects to postgres, anon, authenticated, service_role;
'@
  $bootstrapPath = Join-Path $root "bootstrap.sql"
  [IO.File]::WriteAllText($bootstrapPath, $bootstrap, [Text.UTF8Encoding]::new($false))
  Write-ValidationProgress "Creating minimal local Auth and Storage stubs."
  Invoke-LocalPsql @("-f", $bootstrapPath) | Out-Null
  Write-ValidationProgress "Applying migrations while omitting migration 12."

  foreach ($migration in $migrations) {
    Write-ValidationProgress "Applying local historical-path migration $($migration.BaseName.Substring(0, 14))."
    Invoke-LocalPsql @("-1", "-f", $migration.FullName) | Out-Null
  }

  Write-ValidationProgress "Running the authenticated master/player RPC smoke test."
  $smoke = @'
\set ON_ERROR_STOP on
select gen_random_uuid() as master_id, gen_random_uuid() as player_id \gset
insert into auth.users(id) values (:'master_id'), (:'player_id');
update public.profiles set role = 'mestre' where id = :'master_id';
set role authenticated;
select set_config('request.jwt.claim.sub', :'master_id', false) as ignored \gset
select * from public.save_character_bundle(
  null,
  jsonb_build_object('name','history-master-fixture','age','manual','character_type','pj','status','rascunho','player_id',:'player_id','mechanical_data','{}'::jsonb),
  jsonb_build_object('appearance','fictional history fixture'),
  '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 0
 ) \gset saved_
select set_config('request.jwt.claim.sub', :'player_id', false) as ignored \gset
select * from public.save_character_bundle(
  :'saved_character_id'::uuid,
  jsonb_build_object('name','history-player-edit','age','manual','character_type','pj','status','rascunho','player_id',:'player_id','mechanical_data','{}'::jsonb),
  jsonb_build_object('appearance','fictional player edit'),
  '[]'::jsonb, '[]'::jsonb, null, :'saved_version'::integer
) \gset edited_
select 'rpc_history_path_ok|' || (:'edited_character_id' = :'saved_character_id') || '|' || (:'edited_version'::integer > :'saved_version'::integer);
'@
  $smokePath = Join-Path $root "historical-rpc-smoke.sql"
  [IO.File]::WriteAllText($smokePath, $smoke, [Text.UTF8Encoding]::new($false))
  $smokeResult = @(Invoke-LocalPsql @("-f", $smokePath))
  if (-not ($smokeResult -contains "rpc_history_path_ok|true|true")) {
    $safeResult = @($smokeResult | Where-Object { $_ -match '^rpc_history_path_ok\|(true|false)\|(true|false)$' })
    $safeSummary = if ($safeResult.Count -eq 1) { $safeResult[0] } else { "no-summary-row;rows=$($smokeResult.Count)" }
    throw "The no-migration-12 RPC smoke test did not return the expected safe result ($safeSummary)."
  }
  Write-ValidationProgress "Migrations 01-11 and 13-16 applied without migration 12; authenticated master/player RPC smoke test passed."
} finally {
  if ($serverStarted) { & $pgCtl -D $dataDirectory -m immediate stop | Out-Null }
  Remove-Item -LiteralPath $root -Recurse -Force -ErrorAction SilentlyContinue
}

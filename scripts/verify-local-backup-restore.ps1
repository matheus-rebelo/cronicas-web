param(
  [Parameter(Mandatory = $true)]
  [string]$BackupDirectory
)

$ErrorActionPreference = "Stop"
$envFile = Join-Path $PSScriptRoot "..\.env.test.local"
$values = @{}
foreach ($line in Get-Content -LiteralPath $envFile) {
  if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
  if ($line -notmatch '^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$') { throw "Invalid test environment format." }
  $value = $Matches[2]
  if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) { $value = $value.Substring(1, $value.Length - 2) }
  $values[$Matches[1]] = $value
}
$projectRef = $values["SUPABASE_TEST_PROJECT_REF"]
$projectUrl = [Uri]$values["SUPABASE_TEST_URL"]
if (-not $projectRef -or $projectRef -eq "ksmszqvdycicrrgkadkd" -or $values["SUPABASE_PRODUCTION_PROJECT_REF"] -ne "ksmszqvdycicrrgkadkd" -or
    $projectUrl.Host -ne "$($projectRef).supabase.co" -or $projectUrl.AbsolutePath -ne "/" -or $projectUrl.Query -or $projectUrl.Fragment) {
  throw "Isolated test-project guard failed; no remote query was made."
}

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path.TrimEnd([IO.Path]::DirectorySeparatorChar)
$backupRoot = (Resolve-Path $BackupDirectory).Path.TrimEnd([IO.Path]::DirectorySeparatorChar)
$repoPrefix = $repositoryRoot + [IO.Path]::DirectorySeparatorChar
if ($backupRoot.Equals($repositoryRoot, [StringComparison]::OrdinalIgnoreCase) -or $backupRoot.StartsWith($repoPrefix, [StringComparison]::OrdinalIgnoreCase)) {
  throw "Restore validation requires the private backup outside the repository."
}
$dumpPath = Join-Path $backupRoot "public-database.dump"
$storageSource = Join-Path $backupRoot "character-portraits"
if (-not (Test-Path -LiteralPath $dumpPath -PathType Leaf) -or -not (Test-Path -LiteralPath $storageSource -PathType Container)) {
  throw "The database archive or Storage backup directory is missing."
}

$dbUrl = $values["SUPABASE_TEST_DB_URL"]
$dbMatch = [regex]::Match($dbUrl, '^(?:postgres|postgresql)://(?<user>[^:/?#]+)(?::(?<password>.*))?@(?<host>[^:/?#]+)(?::(?<port>[0-9]+))?/(?<database>[^?]+)(?:\?(?<query>.*))?$')
if (-not $dbMatch.Success) { throw "Test database URL format invalid; values were not printed." }
$dbUser = [Uri]::UnescapeDataString($dbMatch.Groups["user"].Value)
$dbHostName = $dbMatch.Groups["host"].Value
$dbHostRef = if ($dbHostName -match '^db\.([a-z0-9-]+)\.supabase\.(?:co|com|net)$') { $Matches[1] } else { "" }
$dbUserRef = if ($dbUser -match '^postgres\.([a-z0-9-]+)$') { $Matches[1] } else { "" }
if (($dbHostRef -ne $projectRef) -and ($dbUserRef -ne $projectRef)) { throw "Test database connection URL does not match the confirmed test ref." }

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$pgDump = Join-Path $pgBin "pg_dump.exe"
$pgRestore = Join-Path $pgBin "pg_restore.exe"
$initdb = Join-Path $pgBin "initdb.exe"
$pgCtl = Join-Path $pgBin "pg_ctl.exe"
$psql = Join-Path $pgBin "psql.exe"
foreach ($tool in @($pgDump, $pgRestore, $initdb, $pgCtl, $psql)) { if (-not (Test-Path -LiteralPath $tool -PathType Leaf)) { throw "A required PostgreSQL 18 restore tool was not found." } }

function Invoke-RemoteRead([string]$Sql) {
  $env:PGHOST = $dbHostName
  $env:PGPORT = if ($dbMatch.Groups["port"].Success) { $dbMatch.Groups["port"].Value } else { "5432" }
  $env:PGUSER = $dbUser
  $env:PGPASSWORD = [Uri]::UnescapeDataString($dbMatch.Groups["password"].Value)
  $env:PGDATABASE = [Uri]::UnescapeDataString($dbMatch.Groups["database"].Value)
  $env:PGSSLMODE = "require"
  try {
    $result = & $psql -q -X -w -A -t -v ON_ERROR_STOP=1 -c $Sql
    if ($LASTEXITCODE -ne 0) { throw "Read-only test database query failed; credentials were not printed." }
    return @($result | ForEach-Object { $_.ToString().Trim() } | Where-Object { $_ -ne "" })
  } finally {
    Remove-Item Env:PGPASSWORD, Env:PGHOST, Env:PGPORT, Env:PGUSER, Env:PGDATABASE, Env:PGSSLMODE -ErrorAction SilentlyContinue
  }
}

& $pgRestore --list $dumpPath | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Custom-format PostgreSQL archive integrity check failed." }
$sourceIds = @(Invoke-RemoteRead "select id::text from public.profiles order by id;")
if ($sourceIds.Count -eq 0 -or @($sourceIds | Where-Object { $_ -notmatch '^[0-9a-f-]{36}$' }).Count -gt 0) {
  throw "Expected fictitious profile IDs were not present in the test dump source."
}
$sourceSummary = @(Invoke-RemoteRead "select (select count(*) from public.profiles)::text || '|' || (select count(*) from public.characters)::text || '|' || (select count(*) from public.character_player_data)::text || '|' || (select count(*) from public.character_items)::text || '|' || (select count(*) from public.character_conditions)::text || '|' || (select count(*) from public.gm_notes)::text;")
if ($sourceSummary.Count -ne 1) { throw "Could not obtain safe source row-count summary." }

$root = Join-Path $env:LOCALAPPDATA ("Temp\opencode\backup-restore-local-" + [Guid]::NewGuid().ToString("N"))
$dataDirectory = Join-Path $root "data"
$logPath = Join-Path $root "postgres.log"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$listener.Start()
$port = ([Net.IPEndPoint]$listener.LocalEndpoint).Port
$listener.Stop()
New-Item -ItemType Directory -Force -Path $root | Out-Null
$serverStarted = $false
try {
  & $initdb -D $dataDirectory -U postgres --auth-local=trust --auth-host=trust --no-locale -E UTF8 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Could not initialize local restore-validation PostgreSQL." }
  & $pgCtl -D $dataDirectory -l $logPath -o "-h 127.0.0.1 -p $port -c autovacuum=off" start
  if ($LASTEXITCODE -ne 0) { throw "Could not start local restore-validation PostgreSQL." }
  $serverStarted = $true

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
create table storage.buckets (id text primary key, name text not null, public boolean not null default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text not null, name text not null);
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.buckets, storage.objects to postgres, anon, authenticated, service_role;
'@
  $authRows = ($sourceIds | ForEach-Object { "('$($_)')" }) -join ","
  $bootstrap += "`ninsert into auth.users(id) values $authRows;`n"
  $bootstrapPath = Join-Path $root "bootstrap.sql"
  [IO.File]::WriteAllText($bootstrapPath, $bootstrap, [Text.UTF8Encoding]::new($false))
  $bootstrapOutput = Join-Path $root "bootstrap-output.txt"
  $result = & $psql -q -X -w -v ON_ERROR_STOP=1 -h "127.0.0.1" -p "$port" -U postgres -d postgres -f $bootstrapPath
  if ($LASTEXITCODE -ne 0) { throw "Could not create isolated Auth/Storage stubs for restore validation." }

  $historicalMigrations = @(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot "..\supabase\migrations") -Filter "*.sql" -File |
    Where-Object { $_.Name -notlike "20261228120000_*" } | Sort-Object Name)
  if ($historicalMigrations.Count -ne 9) { throw "Expected the nine-migration historical path without migration 12 for restore validation." }
  foreach ($migration in $historicalMigrations) {
    $migrationOutput = & $psql -q -X -w -v ON_ERROR_STOP=1 -h "127.0.0.1" -p "$port" -U postgres -d postgres -1 -f $migration.FullName
    if ($LASTEXITCODE -ne 0) { throw "Could not build the isolated schema required for restore validation." }
  }

  & $pgRestore --exit-on-error --data-only --disable-triggers --no-owner --no-acl --dbname="host=127.0.0.1 port=$port user=postgres dbname=postgres" --schema=public $dumpPath | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "pg_restore data phase failed in the isolated local database." }
  $localSummary = & $psql -q -X -w -A -t -v ON_ERROR_STOP=1 -h "127.0.0.1" -p "$port" -U postgres -d postgres -c "select (select count(*) from public.profiles)::text || '|' || (select count(*) from public.characters)::text || '|' || (select count(*) from public.character_player_data)::text || '|' || (select count(*) from public.character_items)::text || '|' || (select count(*) from public.character_conditions)::text || '|' || (select count(*) from public.gm_notes)::text;"
  if ($LASTEXITCODE -ne 0 -or $localSummary.Trim() -ne $sourceSummary[0]) { throw "Restored PostgreSQL row counts do not match the fictitious source backup." }

  $restoredStorage = Join-Path $root "restored-storage"
  New-Item -ItemType Directory -Path $restoredStorage | Out-Null
  $sourceFiles = @(Get-ChildItem -LiteralPath $storageSource -File -Recurse)
  foreach ($file in $sourceFiles) {
    $relative = $file.FullName.Substring($storageSource.Length).TrimStart([char[]]@([IO.Path]::DirectorySeparatorChar, [IO.Path]::AltDirectorySeparatorChar))
    $target = Join-Path $restoredStorage $relative
    $targetParent = Split-Path $target -Parent
    New-Item -ItemType Directory -Force -Path $targetParent | Out-Null
    Copy-Item -LiteralPath $file.FullName -Destination $target
    $sourceHash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
    $restoredHash = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
    if ($sourceHash -cne $restoredHash) { throw "A restored private portrait failed SHA-256 verification." }
  }
  $restoredFiles = @(Get-ChildItem -LiteralPath $restoredStorage -File -Recurse)
  if ($restoredFiles.Count -ne $sourceFiles.Count) { throw "Restored private Storage file count did not match the backup." }
  Write-Output "Fictional restore passed: PostgreSQL row counts match and $($restoredFiles.Count) private Storage objects were copied and hash-verified locally."
} finally {
  if ($serverStarted) { & $pgCtl -D $dataDirectory -m immediate stop | Out-Null }
  Remove-Item -LiteralPath $root -Recurse -Force -ErrorAction SilentlyContinue
}

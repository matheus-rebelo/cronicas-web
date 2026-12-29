$ErrorActionPreference = "Stop"

$envFile = Join-Path $PSScriptRoot "..\.env.test.local"
if (-not (Test-Path -LiteralPath $envFile -PathType Leaf)) { throw ".env.test.local is required." }

$values = @{}
foreach ($line in Get-Content -LiteralPath $envFile) {
  if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
  if ($line -notmatch '^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$') { throw "Invalid line in .env.test.local." }
  $name = $Matches[1]
  $value = $Matches[2]
  if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) {
    $value = $value.Substring(1, $value.Length - 2)
  }
  $values[$name] = $value
}

$testRef = $values["SUPABASE_TEST_PROJECT_REF"]
$productionRef = $values["SUPABASE_PRODUCTION_PROJECT_REF"]
if ([string]::IsNullOrWhiteSpace($testRef) -or $testRef -eq $productionRef -or $productionRef -ne "ksmszqvdycicrrgkadkd") {
  throw "Test/production project-ref guard failed; no database connection was attempted."
}
$testUrlMatch = [regex]::Match($values["SUPABASE_TEST_URL"], '^https://(?<ref>[a-z0-9-]+)\.supabase\.co(?:/|$)')
$testUri = [Uri]$values["SUPABASE_TEST_URL"]
if (-not $testUrlMatch.Success -or $testUrlMatch.Groups["ref"].Value -ne $testRef -or $testUri.AbsolutePath -ne "/" -or $testUri.Query -or $testUri.Fragment) {
  throw "Supabase test URL does not match its declared project ref; no connection was attempted."
}

$dbUrl = $values["SUPABASE_TEST_DB_URL"]
$schemeEnd = $dbUrl.IndexOf("://")
$at = $dbUrl.LastIndexOf("@")
if ($schemeEnd -lt 0 -or $at -le $schemeEnd) { throw "Test database URL format invalid; no connection was attempted." }
$userinfo = $dbUrl.Substring($schemeEnd + 3, $at - $schemeEnd - 3)
$separator = $userinfo.IndexOf(":")
if ($separator -lt 1) { throw "Test database URL credentials invalid; no connection was attempted." }
$dbUser = [Uri]::UnescapeDataString($userinfo.Substring(0, $separator))
$dbPassword = [Uri]::UnescapeDataString($userinfo.Substring($separator + 1))
$hostPart = $dbUrl.Substring($at + 1)
$slash = $hostPart.IndexOf("/")
if ($slash -lt 1) { throw "Test database URL host invalid; no connection was attempted." }
$hostPort = $hostPart.Substring(0, $slash)
$databasePath = $hostPart.Substring($slash + 1)
$queryPosition = $databasePath.IndexOf("?")
if ($queryPosition -ge 0) { $databasePath = $databasePath.Substring(0, $queryPosition) }
$lastColon = $hostPort.LastIndexOf(":")
if ($lastColon -gt 0) {
  $dbHostName = $hostPort.Substring(0, $lastColon)
  $dbPort = $hostPort.Substring($lastColon + 1)
} else {
  $dbHostName = $hostPort
  $dbPort = "5432"
}
$hostRef = if ($dbHostName -match '^db\.([a-z0-9-]+)\.supabase\.(?:co|com|net)$') { $Matches[1] } else { "" }
$userRef = if ($dbUser -match '^postgres\.([a-z0-9-]+)$') { $Matches[1] } else { "" }
if (($hostRef -ne $testRef) -and ($userRef -ne $testRef)) {
  throw "Database URL cannot be tied to the confirmed test project; no connection was attempted."
}
if ($dbHostName.Contains($productionRef)) { throw "Database URL matches the production project ref; refusing to connect." }

$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
if (-not (Test-Path -LiteralPath $psql -PathType Leaf)) { throw "PostgreSQL psql 18 was not found at the expected local path." }

$env:PGHOST = $dbHostName
$env:PGPORT = $dbPort
$env:PGUSER = $dbUser
$env:PGPASSWORD = $dbPassword
$env:PGDATABASE = $databasePath
$env:PGSSLMODE = "require"

function Invoke-TestPsql([string[]]$PsqlArgs) {
  $output = & $psql -X -w -A -t -v ON_ERROR_STOP=1 @PsqlArgs
  if ($LASTEXITCODE -ne 0) { throw "psql failed against the already verified test project; credentials were not printed." }
  return @($output | ForEach-Object { $_.ToString().Trim() } | Where-Object { $_ -ne "" })
}

try {
  $identityQuery = "select current_database() || '|' || current_user || '|' || coalesce((select string_agg(c.relname, ',') from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes')), 'none');"
  $identity = @(Invoke-TestPsql @("-c", $identityQuery))
  if ($identity.Count -ne 1 -or -not $identity[0].EndsWith("|none")) {
    throw "The confirmed test project is not an empty application database; no migrations were applied."
  }
  Write-Output "Read-only preflight confirmed a fresh application schema on the test project."

  $ledgerCheck = @(Invoke-TestPsql @("-c", "select to_regclass('supabase_migrations.schema_migrations') is not null;"))
  if ($ledgerCheck.Count -ne 1) { throw "Could not verify the test migration ledger state." }
  if ($ledgerCheck[0] -eq "t") {
    $ledgerCount = @(Invoke-TestPsql @("-c", "select count(*) from supabase_migrations.schema_migrations;"))
    if ($ledgerCount.Count -ne 1 -or $ledgerCount[0] -ne "0") { throw "Test migration ledger is not empty; refusing to continue." }
  } else {
    Invoke-TestPsql @("-c", "create schema supabase_migrations; create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);") | Out-Null
  }

  $migrationDirectory = Join-Path $PSScriptRoot "..\supabase\migrations"
  $migrations = @(Get-ChildItem -LiteralPath $migrationDirectory -Filter "*.sql" -File | Sort-Object Name)
  if ($migrations.Count -ne 10 -or -not ($migrations.Name -contains "20261228150000_add_character_optimistic_concurrency.sql") -or -not ($migrations.Name -contains "20261228160000_fix_character_concurrency_rpc_ambiguity.sql")) {
    throw "Unexpected migration set; expected all ten chronological migrations including versions 15 and 16."
  }

  $tempDirectory = Join-Path $env:LOCALAPPDATA ("Temp\opencode\test-migrations-" + [Guid]::NewGuid().ToString("N"))
  New-Item -ItemType Directory -Force -Path $tempDirectory | Out-Null
  try {
    foreach ($migration in $migrations) {
      $version = $migration.BaseName.Substring(0, 14)
      $name = $migration.BaseName.Substring(15).Replace("'", "''")
      $migrationPath = $migration.FullName.Replace("\", "/").Replace("'", "''")
      $wrapper = @"
\set ON_ERROR_STOP on
begin;
\i '$migrationPath'
insert into supabase_migrations.schema_migrations(version, name) values ('$version', '$name');
commit;
"@
      $wrapperPath = Join-Path $tempDirectory "$version.sql"
      [IO.File]::WriteAllText($wrapperPath, $wrapper, [Text.UTF8Encoding]::new($false))
      Write-Output "Applying test migration $version."
      Invoke-TestPsql @("-f", $wrapperPath) | Out-Null
    }
  } finally {
    Remove-Item -LiteralPath $tempDirectory -Recurse -Force -ErrorAction SilentlyContinue
  }

  $applied = @(Invoke-TestPsql @("-c", "select version || '|' || name from supabase_migrations.schema_migrations order by version;"))
  if ($applied.Count -ne 10 -or -not ($applied -contains "20261228150000|add_character_optimistic_concurrency") -or -not ($applied -contains "20261228160000|fix_character_concurrency_rpc_ambiguity")) {
    throw "Migration ledger verification did not return the expected ten entries."
  }
  Write-Output "All ten migrations applied chronologically and verified in the isolated test ledger."
} finally {
  Remove-Item Env:PGPASSWORD, Env:PGHOST, Env:PGPORT, Env:PGUSER, Env:PGDATABASE, Env:PGSSLMODE -ErrorAction SilentlyContinue
}

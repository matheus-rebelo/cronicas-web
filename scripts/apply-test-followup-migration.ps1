$ErrorActionPreference = "Stop"
$envFile = Join-Path $PSScriptRoot "..\.env.test.local"
if (-not (Test-Path -LiteralPath $envFile -PathType Leaf)) { throw ".env.test.local is required." }

$values = @{}
foreach ($line in Get-Content -LiteralPath $envFile) {
  if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
  if ($line -notmatch '^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$') { throw "Invalid line in .env.test.local." }
  $value = $Matches[2]
  if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) {
    $value = $value.Substring(1, $value.Length - 2)
  }
  $values[$Matches[1]] = $value
}

$testRef = $values["SUPABASE_TEST_PROJECT_REF"]
$testUri = [Uri]$values["SUPABASE_TEST_URL"]
if (-not $testRef -or $testRef -eq "ksmszqvdycicrrgkadkd" -or $values["SUPABASE_PRODUCTION_PROJECT_REF"] -ne "ksmszqvdycicrrgkadkd" -or
    $testUri.Host -ne "$($testRef).supabase.co" -or $testUri.AbsolutePath -ne "/" -or $testUri.Query -or $testUri.Fragment) {
  throw "Test project identity or origin-only URL guard failed; no connection was attempted."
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
$databaseName = $hostPart.Substring($slash + 1)
$queryPosition = $databaseName.IndexOf("?")
if ($queryPosition -ge 0) { $databaseName = $databaseName.Substring(0, $queryPosition) }
$lastColon = $hostPort.LastIndexOf(":")
if ($lastColon -gt 0) { $dbHostName = $hostPort.Substring(0, $lastColon); $dbPort = $hostPort.Substring($lastColon + 1) }
else { $dbHostName = $hostPort; $dbPort = "5432" }
$hostRef = if ($dbHostName -match '^db\.([a-z0-9-]+)\.supabase\.(?:co|com|net)$') { $Matches[1] } else { "" }
$userRef = if ($dbUser -match '^postgres\.([a-z0-9-]+)$') { $Matches[1] } else { "" }
if (($hostRef -ne $testRef) -and ($userRef -ne $testRef)) { throw "Database URL does not match the confirmed test ref; no connection was attempted." }
if ($dbHostName.Contains("ksmszqvdycicrrgkadkd")) { throw "Database URL contains the production ref; refusing to connect." }

$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
if (-not (Test-Path -LiteralPath $psql -PathType Leaf)) { throw "PostgreSQL psql was not found." }
$env:PGHOST = $dbHostName
$env:PGPORT = $dbPort
$env:PGUSER = $dbUser
$env:PGPASSWORD = $dbPassword
$env:PGDATABASE = $databaseName
$env:PGSSLMODE = "require"

function Invoke-TestPsql([string[]]$PsqlArgs) {
  $output = & $psql -X -w -A -t -v ON_ERROR_STOP=1 @PsqlArgs
  if ($LASTEXITCODE -ne 0) { throw "psql operation failed against the verified test project; credentials were not printed." }
  return @($output | ForEach-Object { $_.ToString().Trim() } | Where-Object { $_ -ne "" })
}

try {
  $versions = @(Invoke-TestPsql @("-c", "select string_agg(version, ',' order by version) from supabase_migrations.schema_migrations;"))
  if ($versions.Count -ne 1) { throw "Could not verify the current migration ledger." }
  $expected = "20261227150000,20261227160000,20261227170000,20261227180000,20261227190000,20261228120000,20261228130000,20261228140000,20261228150000"
  if ($versions[0] -eq "$expected,20261228160000") {
    Write-Output "Follow-up migration 20261228160000 is already recorded; no migration was reapplied."
    return
  }
  if ($versions[0] -ne $expected) { throw "Test ledger does not match the expected nine applied migrations; refusing to continue." }

  $migration = Join-Path $PSScriptRoot "..\supabase\migrations\20261228160000_fix_character_concurrency_rpc_ambiguity.sql"
  if (-not (Test-Path -LiteralPath $migration -PathType Leaf)) { throw "Follow-up migration file was not found." }
  $migrationPath = (Resolve-Path $migration).Path.Replace("\", "/").Replace("'", "''")
  $wrapper = @"
\set ON_ERROR_STOP on
begin;
\i '$migrationPath'
insert into supabase_migrations.schema_migrations(version, name) values ('20261228160000', 'fix_character_concurrency_rpc_ambiguity');
commit;
"@
  $temporary = Join-Path $env:LOCALAPPDATA ("Temp\opencode\test-followup-" + [Guid]::NewGuid().ToString("N") + ".sql")
  try {
    [IO.File]::WriteAllText($temporary, $wrapper, [Text.UTF8Encoding]::new($false))
    Write-Output "Applying only follow-up test migration 20261228160000."
    Invoke-TestPsql @("-f", $temporary) | Out-Null
  } finally {
    Remove-Item -LiteralPath $temporary -Force -ErrorAction SilentlyContinue
  }

  $verified = @(Invoke-TestPsql @("-c", "select count(*) from supabase_migrations.schema_migrations where version = '20261228160000' and name = 'fix_character_concurrency_rpc_ambiguity';"))
  if ($verified.Count -ne 1 -or $verified[0] -ne "1") { throw "Follow-up migration ledger verification failed." }
  Write-Output "Follow-up migration 20261228160000 applied once and verified."
} finally {
  Remove-Item Env:PGPASSWORD, Env:PGHOST, Env:PGPORT, Env:PGUSER, Env:PGDATABASE, Env:PGSSLMODE -ErrorAction SilentlyContinue
}

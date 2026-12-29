param(
  [Parameter(Mandatory = $true)]
  [string]$BackupDirectory,
  [string]$EnvironmentFile = ".env.test.local"
)

$ErrorActionPreference = "Stop"
$environmentPath = [IO.Path]::GetFullPath((Join-Path (Get-Location) $EnvironmentFile))
if (-not (Test-Path -LiteralPath $environmentPath -PathType Leaf)) { throw "The selected ignored environment file was not found." }
$values = @{}
foreach ($line in Get-Content -LiteralPath $environmentPath) {
  if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
  if ($line -notmatch '^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$') { throw "Invalid environment file format; values were not printed." }
  $value = $Matches[2]
  if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) {
    $value = $value.Substring(1, $value.Length - 2)
  }
  $values[$Matches[1]] = $value
}

$isTestFile = (Split-Path $environmentPath -Leaf) -eq ".env.test.local"
if ($isTestFile) {
  $urlText = $values["SUPABASE_TEST_URL"]
  $ref = $values["SUPABASE_TEST_PROJECT_REF"]
  $key = $values["SUPABASE_TEST_SERVICE_ROLE_KEY"]
  $dbUrl = $values["SUPABASE_TEST_DB_URL"]
  $productionRef = $values["SUPABASE_PRODUCTION_PROJECT_REF"]
} else {
  $urlText = $values["SUPABASE_BACKUP_URL"]
  $ref = $values["SUPABASE_BACKUP_PROJECT_REF"]
  $key = $values["SUPABASE_BACKUP_SERVICE_ROLE_KEY"]
  $dbUrl = $values["SUPABASE_BACKUP_DB_URL"]
  $productionRef = $values["SUPABASE_PRODUCTION_PROJECT_REF"]
}

if (-not $ref -or -not $key -or -not $dbUrl -or $productionRef -ne "ksmszqvdycicrrgkadkd") { throw "Backup target variables or production guard are missing." }
$projectUrl = [Uri]$urlText
if ($projectUrl.Host -ne "$($ref).supabase.co" -or $projectUrl.AbsolutePath -ne "/" -or $projectUrl.Query -or $projectUrl.Fragment) {
  throw "Backup project URL must be origin-only and match its declared ref."
}
$isProductionTarget = $ref -eq $productionRef
if ($isProductionTarget -and $isTestFile) { throw "Test env file may not point to production." }

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path.TrimEnd([IO.Path]::DirectorySeparatorChar)
$destination = [IO.Path]::GetFullPath($BackupDirectory)
$repoPrefix = $repositoryRoot + [IO.Path]::DirectorySeparatorChar
if ($destination.Equals($repositoryRoot, [StringComparison]::OrdinalIgnoreCase) -or $destination.StartsWith($repoPrefix, [StringComparison]::OrdinalIgnoreCase)) {
  throw "Private backup output must be outside the repository."
}
if (Test-Path -LiteralPath $destination) {
  if (@(Get-ChildItem -LiteralPath $destination -Force).Count -gt 0) { throw "Backup output directory must be new or empty." }
} else { New-Item -ItemType Directory -Path $destination | Out-Null }

$typedRef = Read-Host "Confirm the backup target project ref by typing '$ref'"
if ($typedRef -cne $ref) { throw "Target ref confirmation did not match; no backup started." }
$confirmationPhrase = if ($isProductionTarget) { "BACKUP PRODUCTION READ ONLY" } else { "BACKUP TEST ONLY" }
$typedPhrase = Read-Host "Type '$confirmationPhrase' to confirm read-only backup"
if ($typedPhrase -cne $confirmationPhrase) { throw "Backup confirmation did not match; no backup started." }

$dbMatch = [regex]::Match($dbUrl, '^(?:postgres|postgresql)://(?<user>[^:/?#]+)(?::(?<password>.*))?@(?<host>[^:/?#]+)(?::(?<port>[0-9]+))?/(?<database>[^?]+)(?:\?(?<query>.*))?$')
if (-not $dbMatch.Success) { throw "Backup database URL format is invalid; no connection was attempted." }
$dbUser = [Uri]::UnescapeDataString($dbMatch.Groups["user"].Value)
$dbHostName = $dbMatch.Groups["host"].Value
$dbHostRef = if ($dbHostName -match '^db\.([a-z0-9-]+)\.supabase\.(?:co|com|net)$') { $Matches[1] } else { "" }
$dbUserRef = if ($dbUser -match '^postgres\.([a-z0-9-]+)$') { $Matches[1] } else { "" }
if (($dbHostRef -ne $ref) -and ($dbUserRef -ne $ref)) { throw "Backup database URL does not match the confirmed project ref." }
if ($dbHostName.Contains($productionRef) -and -not $isProductionTarget) { throw "Database URL unexpectedly contains the production ref." }

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$pgDump = Join-Path $pgBin "pg_dump.exe"
if (-not (Test-Path -LiteralPath $pgDump -PathType Leaf)) { throw "PostgreSQL pg_dump 18 was not found." }
$dumpPath = Join-Path $destination "public-database.dump"
$pgEnv = @{
  PGHOST = $dbHostName
  PGPORT = if ($dbMatch.Groups["port"].Success) { $dbMatch.Groups["port"].Value } else { "5432" }
  PGUSER = $dbUser
  PGPASSWORD = [Uri]::UnescapeDataString($dbMatch.Groups["password"].Value)
  PGDATABASE = [Uri]::UnescapeDataString($dbMatch.Groups["database"].Value)
  PGSSLMODE = "require"
}
$oldPgEnv = @{}
foreach ($name in $pgEnv.Keys) { $oldPgEnv[$name] = [Environment]::GetEnvironmentVariable($name, "Process"); [Environment]::SetEnvironmentVariable($name, $pgEnv[$name], "Process") }

try {
  Write-Output "Exporting the public PostgreSQL schema/data from the confirmed target."
  & $pgDump --no-password --format=custom --schema=public --no-owner --no-acl --file=$dumpPath
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $dumpPath -PathType Leaf)) { throw "pg_dump failed; diagnostics were suppressed to protect connection data." }
} finally {
  foreach ($name in $pgEnv.Keys) {
    if ($null -eq $oldPgEnv[$name]) { Remove-Item "Env:$name" -ErrorAction SilentlyContinue }
    else { [Environment]::SetEnvironmentVariable($name, $oldPgEnv[$name], "Process") }
  }
}

$storagePath = Join-Path $destination "character-portraits"
New-Item -ItemType Directory -Path $storagePath | Out-Null
$env:SUPABASE_BACKUP_URL = $urlText
$env:SUPABASE_BACKUP_SERVICE_ROLE_KEY = $key
$env:SUPABASE_BACKUP_PROJECT_REF = $ref
$env:SUPABASE_BACKUP_STORAGE_DIR = $storagePath
if ($isProductionTarget) { $env:SUPABASE_BACKUP_ALLOW_PRODUCTION = "EXPLICIT_READ_ONLY_BACKUP_CONFIRMED" }
try {
  node (Join-Path $PSScriptRoot "backup-supabase-storage.mjs")
  if ($LASTEXITCODE -ne 0) { throw "Private Storage backup failed; inspect only redacted status and use the same confirmed target." }
} finally {
  Remove-Item Env:SUPABASE_BACKUP_URL, Env:SUPABASE_BACKUP_SERVICE_ROLE_KEY, Env:SUPABASE_BACKUP_PROJECT_REF, Env:SUPABASE_BACKUP_STORAGE_DIR, Env:SUPABASE_BACKUP_ALLOW_PRODUCTION -ErrorAction SilentlyContinue
}

powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "verify-private-backup.ps1") -BackupDirectory $destination
if ($LASTEXITCODE -ne 0) { throw "Backup file verification failed." }
Write-Output "Database and private Storage backup completed and verified outside the repository. Keep this directory private."

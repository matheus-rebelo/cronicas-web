$ErrorActionPreference = "Stop"

# Load only the dedicated ignored test env file. Never print secret values.
$envFile = Join-Path $PSScriptRoot "..\.env.test.local"
$allowedEnvNames = @(
  "SUPABASE_TEST_URL",
  "SUPABASE_TEST_PROJECT_REF",
  "SUPABASE_TEST_PUBLISHABLE_KEY",
  "SUPABASE_TEST_SERVICE_ROLE_KEY",
  "SUPABASE_TEST_DB_URL",
  "SUPABASE_TEST_MASTER_EMAIL",
  "SUPABASE_TEST_MASTER_PASSWORD",
  "SUPABASE_TEST_PLAYER_EMAIL",
  "SUPABASE_TEST_PLAYER_PASSWORD",
  "SUPABASE_TEST_SECOND_PLAYER_EMAIL",
  "SUPABASE_TEST_SECOND_PLAYER_PASSWORD",
  "SUPABASE_PRODUCTION_PROJECT_REF"
)
if (Test-Path -LiteralPath $envFile -PathType Leaf) {
  foreach ($line in Get-Content -LiteralPath $envFile) {
    if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
    if ($line -notmatch '^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$') { throw "Invalid line in .env.test.local; expected KEY=VALUE." }
    $name = $Matches[1]
    if ($name -notin $allowedEnvNames) { throw "Unexpected variable name in .env.test.local: $name" }
    $value = $Matches[2]
    if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) {
      $value = $value.Substring(1, $value.Length - 2)
    }
    [Environment]::SetEnvironmentVariable($name, $value, "Process")
  }
}

$required = @(
  "SUPABASE_TEST_URL",
  "SUPABASE_TEST_PUBLISHABLE_KEY",
  "SUPABASE_TEST_SERVICE_ROLE_KEY",
  "SUPABASE_TEST_MASTER_EMAIL",
  "SUPABASE_TEST_MASTER_PASSWORD",
  "SUPABASE_TEST_PLAYER_EMAIL",
  "SUPABASE_TEST_PLAYER_PASSWORD",
  "SUPABASE_TEST_SECOND_PLAYER_EMAIL",
  "SUPABASE_TEST_SECOND_PLAYER_PASSWORD",
  "SUPABASE_TEST_PROJECT_REF",
  "SUPABASE_PRODUCTION_PROJECT_REF"
)

$missing = @($required | Where-Object { [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($_)) })
if ($missing.Count -gt 0) {
  throw "Missing dedicated integration environment variables: $($missing -join ', ')"
}

$uri = [Uri]$env:SUPABASE_TEST_URL
if ($uri.AbsolutePath -ne "/" -or $uri.Query -or $uri.Fragment) {
  throw "SUPABASE_TEST_URL must be the project origin only; paths, query strings, and fragments are refused."
}
$projectRef = $env:SUPABASE_TEST_PROJECT_REF
$isLocal = $uri.Host -in @("127.0.0.1", "localhost") -and $uri.Port -eq 54321
if ($isLocal) {
  if ([string]::IsNullOrWhiteSpace($projectRef)) { $projectRef = "local-supabase" }
} elseif ($uri.Scheme -ne "https" -or $uri.Host -notmatch "^([a-z0-9-]+)\.supabase\.co$") {
  throw "SUPABASE_TEST_URL must be a local Supabase URL or an https://<project-ref>.supabase.co URL."
} else {
  $hostProjectRef = $Matches[1]
  if ([string]::IsNullOrWhiteSpace($projectRef)) { $projectRef = $hostProjectRef }
  if ($projectRef -ne $hostProjectRef) { throw "SUPABASE_TEST_PROJECT_REF does not match SUPABASE_TEST_URL." }
}

if ($projectRef -eq $env:SUPABASE_PRODUCTION_PROJECT_REF) {
  throw "Refusing to run destructive fixtures against the configured production project ref."
}

$typedRef = Read-Host "Confirme o ref do projeto Supabase descartável digitando exatamente '$projectRef'"
if ($typedRef -cne $projectRef) { throw "Project ref confirmation did not match; no tests were started." }
$confirmation = Read-Host "Digite EXECUTAR TESTES DESTRUTIVOS para continuar"
if ($confirmation -cne "EXECUTAR TESTES DESTRUTIVOS") { throw "Confirmation did not match; no tests were started." }

$env:CRONICAS_ALLOW_SUPABASE_INTEGRATION_TESTS = "YES_USE_DEDICATED_TEST_PROJECT"
npm.cmd test -- tests/integration/characters.test.ts
exit $LASTEXITCODE

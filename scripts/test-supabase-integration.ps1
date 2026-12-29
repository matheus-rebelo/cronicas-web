$ErrorActionPreference = "Stop"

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

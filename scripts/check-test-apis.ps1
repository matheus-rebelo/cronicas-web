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

$ref = $values["SUPABASE_TEST_PROJECT_REF"]
$url = [Uri]$values["SUPABASE_TEST_URL"]
if (-not $ref -or $url.Scheme -ne "https" -or $url.Host -ne "$($ref).supabase.co" -or $url.AbsolutePath -ne "/" -or $url.Query -or $url.Fragment) {
  throw "Test URL must be the origin only and match SUPABASE_TEST_PROJECT_REF; no request was sent."
}
if ($ref -eq "ksmszqvdycicrrgkadkd" -or $values["SUPABASE_PRODUCTION_PROJECT_REF"] -ne "ksmszqvdycicrrgkadkd") {
  throw "Test/production project-ref guard failed; no request was sent."
}
if (-not $values["SUPABASE_TEST_PUBLISHABLE_KEY"] -or -not $values["SUPABASE_TEST_SERVICE_ROLE_KEY"]) {
  throw "Both dedicated test API keys are required."
}

Add-Type -AssemblyName System.Net.Http
$client = New-Object System.Net.Http.HttpClient
try {
  $checks = @(
    @{ Name = "auth-health"; Method = [System.Net.Http.HttpMethod]::Get; Path = "/auth/v1/health"; Key = $values["SUPABASE_TEST_PUBLISHABLE_KEY"] },
    @{ Name = "data-api-route"; Method = [System.Net.Http.HttpMethod]::Options; Path = "/rest/v1/profiles"; Key = $values["SUPABASE_TEST_PUBLISHABLE_KEY"] },
    @{ Name = "auth-admin-read"; Method = [System.Net.Http.HttpMethod]::Get; Path = "/auth/v1/admin/users?page=1&per_page=1"; Key = $values["SUPABASE_TEST_SERVICE_ROLE_KEY"] }
  )
  $results = foreach ($check in $checks) {
    $request = New-Object System.Net.Http.HttpRequestMessage($check.Method, "$($url.AbsoluteUri.TrimEnd('/'))$($check.Path)")
    $request.Headers.Add("apikey", $check.Key)
    $request.Headers.Add("Authorization", "Bearer $($check.Key)")
    $response = $client.SendAsync($request).GetAwaiter().GetResult()
    $bodyText = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
    $errorCode = "none"
    try {
      $parsedError = $bodyText | ConvertFrom-Json
      if ($parsedError.code) { $errorCode = [string]$parsedError.code }
    } catch { }
    [PSCustomObject]@{ endpoint = $check.Name; status = [int]$response.StatusCode; errorCode = $errorCode }
  }
  $results | ConvertTo-Json -Compress
  if (@($results | Where-Object { $_.status -lt 200 -or $_.status -ge 300 }).Count -gt 0) {
    throw "One or more test Supabase APIs are unavailable; no account or database mutation was attempted."
  }
} finally {
  $client.Dispose()
}

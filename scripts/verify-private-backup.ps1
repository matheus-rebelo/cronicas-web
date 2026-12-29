param(
  [Parameter(Mandatory = $true)]
  [string]$BackupDirectory,
  [switch]$Verify
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path.TrimEnd([IO.Path]::DirectorySeparatorChar)
$backupRoot = (Resolve-Path $BackupDirectory).Path.TrimEnd([IO.Path]::DirectorySeparatorChar)
$repoPrefix = $repoRoot + [IO.Path]::DirectorySeparatorChar
if ($backupRoot.Equals($repoRoot, [StringComparison]::OrdinalIgnoreCase) -or
    $backupRoot.StartsWith($repoPrefix, [StringComparison]::OrdinalIgnoreCase)) {
  throw "Backup verification refuses paths inside the repository. Store private backups elsewhere."
}

$manifestPath = Join-Path $backupRoot "SHA256SUMS.csv"
if ($Verify) {
  if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) { throw "SHA256SUMS.csv was not found." }
  $manifest = Import-Csv -LiteralPath $manifestPath
  if (-not $manifest) { throw "The backup manifest is empty." }
  foreach ($entry in $manifest) {
    $candidate = [IO.Path]::GetFullPath((Join-Path $backupRoot $entry.Path))
    if (-not $candidate.StartsWith($backupRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
      throw "Manifest contains a path outside the selected backup directory."
    }
    if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) { throw "A file listed in the manifest is missing." }
    $actual = (Get-FileHash -LiteralPath $candidate -Algorithm SHA256).Hash
    if ($actual -cne $entry.SHA256) { throw "A backup file failed SHA-256 verification." }
  }
  Write-Output "Backup files and SHA-256 values verified. No file contents were displayed."
  exit 0
}

$files = @(Get-ChildItem -LiteralPath $backupRoot -File -Recurse | Where-Object { $_.FullName -ne $manifestPath })
if ($files.Count -eq 0) { throw "No backup files were found under the selected directory." }
$rows = foreach ($file in $files) {
  [PSCustomObject]@{
    Path = $file.FullName.Substring($backupRoot.Length).TrimStart([char[]]@([IO.Path]::DirectorySeparatorChar, [IO.Path]::AltDirectorySeparatorChar))
    SHA256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
    Bytes = $file.Length
  }
}
$rows | Export-Csv -LiteralPath $manifestPath -NoTypeInformation -Encoding utf8
Write-Output "Created a private SHA-256 manifest for $($files.Count) files. Keep it with the backup outside the repository."

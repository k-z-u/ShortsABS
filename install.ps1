# ShortsABS installer for Windows (PowerShell). Run again to update.
#   gh api repos/k-z-u/ShortsABS/contents/install.ps1 -H "Accept: application/vnd.github.raw" | Out-String | Invoke-Expression
$ErrorActionPreference = 'Stop'
$repo = 'k-z-u/ShortsABS'
$dir = if ($env:SHORTSABS_DIR) { $env:SHORTSABS_DIR } else { Join-Path $HOME 'ShortsABS' }

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  Write-Error 'gh (GitHub CLI) not found. Install it from https://cli.github.com'
}

$updated = Test-Path (Join-Path $dir '.git')
if ($updated) {
  Write-Host "Updating: $dir"
  git -C $dir pull --ff-only
} else {
  Write-Host "Downloading: $repo -> $dir"
  gh repo clone $repo $dir -- --depth 1
}

$ext = Join-Path $dir 'extension'
Set-Clipboard -Value $ext
if (-not $env:SHORTSABS_NO_OPEN) {
  try { Start-Process chrome 'chrome://extensions' } catch {}
}

Write-Host ''
if ($updated) {
  Write-Host 'Updated. Press the reload button on ShortsABS in chrome://extensions.'
} else {
  Write-Host 'Next, in Chrome:'
  Write-Host '  1. Open chrome://extensions'
  Write-Host '  2. Turn on "Developer mode" (top right)'
  Write-Host '  3. Click "Load unpacked" and choose this folder (already copied to clipboard):'
  Write-Host "     $ext"
}

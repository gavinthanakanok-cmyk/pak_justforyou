# Build the public version of the site into ./public
# Copies only files the website actually uses (skips tools/, .claude/, screenshots, unused images).
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File tools\build-public.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out  = Join-Path $root 'public'

if (Test-Path $out) { Remove-Item $out -Recurse -Force -Confirm:$false }
New-Item -ItemType Directory -Force $out | Out-Null

# 1) HTML pages, CSS, JS
Get-ChildItem $root -Filter *.html -File | Copy-Item -Destination $out
Copy-Item (Join-Path $root 'css') $out -Recurse
Copy-Item (Join-Path $root 'js')  $out -Recurse

# 2) Images referenced by the pages / data files
$refs = New-Object System.Collections.Generic.HashSet[string]
$sources = @(Get-ChildItem $root -Filter *.html -File) +
           @(Get-ChildItem (Join-Path $root 'js')  -Filter *.js  -File) +
           @(Get-ChildItem (Join-Path $root 'css') -Filter *.css -File)
foreach ($f in $sources) {
  # skip comment lines (they contain example paths like "photo/ข่าว1.jpg")
  $lines = Get-Content $f.FullName -Encoding UTF8 | Where-Object { $_ -notmatch '^\s*(\*|//|/\*)' }
  $text = $lines -join "`n"
  foreach ($m in [regex]::Matches($text, '(?:photo|img)/[^"''`)\s?*$]+\.(?:png|jpe?g|svg|webp|gif)')) {
    [void]$refs.Add($m.Value)
    # members' photos also have a background-removed version in photo/cut/*.png (used on the home page)
    if ($m.Value -match '^photo/[^/]+\.jpe?g$') {
      $cut = ($m.Value -replace '^photo/', 'photo/cut/') -replace '\.jpe?g$', '.png'
      [void]$refs.Add($cut)
    }
  }
}

$missing = @()
foreach ($r in $refs) {
  $src = Join-Path $root $r
  if (Test-Path $src) {
    $dst = Join-Path $out $r
    New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
    Copy-Item $src $dst
  } else {
    $missing += $r
  }
}

$files = Get-ChildItem $out -Recurse -File
$mb = [math]::Round(($files | Measure-Object Length -Sum).Sum / 1MB, 2)
Write-Host "Built $out  ($($files.Count) files, $mb MB)"
if ($missing) { Write-Warning ("Referenced but not found: " + ($missing -join ', ')) }

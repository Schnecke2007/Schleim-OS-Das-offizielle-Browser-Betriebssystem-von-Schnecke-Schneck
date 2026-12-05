[CmdletBinding()]
param(
    [ValidateSet('x64', 'arm64')]
    [string]$Architecture = 'x64',
    [string]$SourceDirectory = (Join-Path $PSScriptRoot 'source\firefox')
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$repoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..'))
$sourceRevision = (Get-Content (Join-Path $PSScriptRoot 'source-revision.txt') -Raw).Trim()
if ($sourceRevision -notmatch '^[0-9a-f]{40}$') {
    throw 'source-revision.txt must contain one full 40-character upstream commit SHA.'
}

if ([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture -ne [System.Runtime.InteropServices.Architecture]::X64) {
    throw 'Mozilla documents Windows x64 as the supported Windows build host. Use an x64 Windows host for both x64 and ARM64 targets.'
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git is required. Install Git or use the MozillaBuild shell, which includes Git.'
}
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    throw 'Python is required to generate the branded Firefox icon family.'
}

$sourcePath = [System.IO.Path]::GetFullPath($SourceDirectory)
if ($sourcePath.Contains(' ')) {
    throw "Firefox source paths must not contain spaces. Current path: $sourcePath"
}

git config --global core.longpaths true
if ($LASTEXITCODE -ne 0) { throw 'Could not enable Git long-path support.' }
git config --global core.protectNTFS false
if ($LASTEXITCODE -ne 0) { throw 'Could not configure Git for the Mozilla source checkout.' }

if (-not (Test-Path (Join-Path $sourcePath '.git'))) {
    New-Item -ItemType Directory -Force -Path (Split-Path $sourcePath -Parent) | Out-Null
    git clone --depth 1 --filter=blob:none https://github.com/mozilla-firefox/firefox.git $sourcePath
    if ($LASTEXITCODE -ne 0) { throw 'Could not clone the upstream Firefox source repository.' }
}

git -C $sourcePath fetch --depth 1 origin $sourceRevision
if ($LASTEXITCODE -ne 0) { throw "Could not fetch Firefox source revision $sourceRevision." }
git -C $sourcePath checkout --detach $sourceRevision
if ($LASTEXITCODE -ne 0) { throw "Could not check out Firefox source revision $sourceRevision." }

$actualRevision = (git -C $sourcePath rev-parse HEAD).Trim()
if ($actualRevision -ne $sourceRevision) {
    throw "Upstream source revision mismatch. Expected $sourceRevision, got $actualRevision."
}

$unofficialBranding = Join-Path $sourcePath 'browser\branding\unofficial'
$schleimBranding = Join-Path $sourcePath 'browser\branding\schleim'
if (-not (Test-Path (Join-Path $unofficialBranding 'moz.build'))) {
    throw 'The upstream unofficial branding template is missing.'
}

if (Test-Path $schleimBranding) {
    Remove-Item $schleimBranding -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $schleimBranding | Out-Null
Copy-Item (Join-Path $unofficialBranding '*') $schleimBranding -Recurse -Force
Copy-Item (Join-Path $PSScriptRoot 'branding\*') $schleimBranding -Recurse -Force

$logo = Join-Path $repoRoot 'Platforms\Windows\assets\icon.png'
$assetGenerator = Join-Path $PSScriptRoot 'generate-brand-assets.py'
python -m pip install --quiet Pillow
if ($LASTEXITCODE -ne 0) { throw 'Could not install Pillow for brand asset generation.' }
python $assetGenerator --source $logo --destination $schleimBranding
if ($LASTEXITCODE -ne 0) { throw 'Could not generate Schleim Firefox branding assets.' }

$nativeTheme = Join-Path $schleimBranding 'theme\browser-chrome.css'
$sharedThemePath = Join-Path $sourcePath 'browser\themes\shared\browser-shared.css'
if (-not (Test-Path $nativeTheme)) {
    throw 'The Schleim native browser theme file is missing.'
}
if (-not (Test-Path $sharedThemePath)) {
    throw 'The upstream Firefox browser chrome stylesheet is missing.'
}

$themeMarker = '/* SCHLEIM-BROWSER-THEME-START */'
$sharedTheme = Get-Content -LiteralPath $sharedThemePath -Raw
$markerIndex = $sharedTheme.IndexOf($themeMarker, [System.StringComparison]::Ordinal)
if ($markerIndex -ge 0) {
    $sharedTheme = $sharedTheme.Substring(0, $markerIndex).TrimEnd()
}
$themeCss = Get-Content -LiteralPath $nativeTheme -Raw
$sharedTheme = $sharedTheme.TrimEnd() + [Environment]::NewLine + $themeMarker + [Environment]::NewLine + $themeCss
[System.IO.File]::WriteAllText($sharedThemePath, $sharedTheme, [System.Text.UTF8Encoding]::new($false))

$mozconfigName = if ($Architecture -eq 'arm64') { 'mozconfig.winarm64' } else { 'mozconfig.win64' }
Copy-Item (Join-Path $PSScriptRoot $mozconfigName) (Join-Path $sourcePath 'mozconfig') -Force

Write-Host "Firefox source prepared at: $sourcePath"
Write-Host "Pinned upstream revision: $actualRevision"
Write-Host "Build target: Windows $Architecture"
Write-Host 'Next: open the MozillaBuild shell, change to this source directory, and run ./mach build followed by ./mach package.'

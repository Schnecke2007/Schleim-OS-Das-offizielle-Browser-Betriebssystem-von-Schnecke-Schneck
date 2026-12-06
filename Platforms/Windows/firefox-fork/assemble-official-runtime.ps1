[CmdletBinding()]
param(
    [ValidateSet('x64','arm64')]
    [string]$Architecture = 'x64',
    [string]$RepositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path,
    [string]$WorkDirectory = ''
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$RepositoryRoot = [System.IO.Path]::GetFullPath($RepositoryRoot)
$FirefoxVersion = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'source-release.txt') -Raw).Trim()
$SourceRevision = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'source-revision.txt') -Raw).Trim()
if ($FirefoxVersion -notmatch '^\d+\.\d+(?:\.\d+)?$') { throw "Invalid pinned Firefox release version: $FirefoxVersion" }
if ($SourceRevision -notmatch '^[0-9a-f]{40}$') { throw 'source-revision.txt must contain a complete upstream commit SHA.' }

$platform = if ($Architecture -eq 'arm64') { 'win64-aarch64' } else { 'win64' }
$installerName = "Firefox Setup $FirefoxVersion.exe"
$downloadUri = "https://ftp.mozilla.org/pub/firefox/releases/$FirefoxVersion/$platform/en-US/$([Uri]::EscapeDataString($installerName))"
$sbomUri = "https://ftp.mozilla.org/pub/firefox/releases/$FirefoxVersion/$platform/en-US/firefox-$FirefoxVersion.sbom.json"
$workRoot = if ($WorkDirectory) { [System.IO.Path]::GetFullPath($WorkDirectory) } elseif ($env:RUNNER_TEMP) { Join-Path $env:RUNNER_TEMP "schleim-firefox-$Architecture" } else { Join-Path ([System.IO.Path]::GetTempPath()) "schleim-firefox-$Architecture" }
New-Item -ItemType Directory -Force -Path $workRoot | Out-Null

$installerPath = Join-Path $workRoot $installerName
$extractRoot = Join-Path $workRoot 'extracted'
$runtimeRoot = Join-Path $RepositoryRoot "Platforms\Windows\vendor\firefox\win-$Architecture"
New-Item -ItemType Directory -Force -Path $runtimeRoot | Out-Null

Write-Host "Downloading official Mozilla Firefox $FirefoxVersion for Windows $Architecture."
Invoke-WebRequest -Uri $downloadUri -OutFile $installerPath
if (!(Test-Path $installerPath) -or (Get-Item $installerPath).Length -lt 50MB) { throw "Firefox installer download is missing or unexpectedly small: $downloadUri" }

$installerSignature = Get-AuthenticodeSignature -FilePath $installerPath
if ($installerSignature.Status -ne 'Valid' -or $installerSignature.SignerCertificate.Subject -notmatch 'Mozilla Corporation') {
    throw "Installer signature validation failed: $($installerSignature.Status) / $($installerSignature.SignerCertificate.Subject)"
}

$sevenZipCandidates = @(
    (Get-Command '7z.exe' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -ErrorAction SilentlyContinue),
    'C:\Program Files\7-Zip\7z.exe',
    'C:\Program Files (x86)\7-Zip\7z.exe'
) | Where-Object { $_ -and (Test-Path $_) }
$sevenZip = $sevenZipCandidates | Select-Object -First 1
if (-not $sevenZip) { throw '7-Zip was not found on the build runner.' }

if (Test-Path $extractRoot) { Remove-Item $extractRoot -Recurse -Force }
New-Item -ItemType Directory -Force -Path $extractRoot | Out-Null
& $sevenZip x $installerPath "-o$extractRoot" -y | Out-Host
if ($LASTEXITCODE -ne 0) { throw "7-Zip failed to extract Mozilla Firefox (exit $LASTEXITCODE)." }

$coreRoot = Join-Path $extractRoot 'core'
$firefoxSource = Join-Path $coreRoot 'firefox.exe'
if (!(Test-Path $firefoxSource)) {
    $candidate = Get-ChildItem -LiteralPath $extractRoot -Filter 'firefox.exe' -File -Recurse | Select-Object -First 1
    if ($null -eq $candidate) { throw 'The Mozilla installer archive did not contain firefox.exe.' }
    $coreRoot = $candidate.Directory.FullName
}

if (Test-Path $runtimeRoot) { Remove-Item $runtimeRoot -Recurse -Force }
New-Item -ItemType Directory -Force -Path $runtimeRoot | Out-Null
Copy-Item -Path (Join-Path $coreRoot '*') -Destination $runtimeRoot -Recurse -Force

$firefoxExecutable = Join-Path $runtimeRoot 'firefox.exe'
if (!(Test-Path $firefoxExecutable)) { throw 'Firefox runtime staging failed: firefox.exe is missing.' }
$stream = [System.IO.File]::OpenRead($firefoxExecutable)
try {
    $reader = [System.IO.BinaryReader]::new($stream)
    try {
        $stream.Position = 0x3c
        $peOffset = $reader.ReadInt32()
        $stream.Position = $peOffset
        if ($reader.ReadUInt32() -ne 0x00004550) { throw 'firefox.exe has an invalid PE signature.' }
        $machine = $reader.ReadUInt16()
    } finally { $reader.Dispose() }
} finally { $stream.Dispose() }
$expectedMachine = if ($Architecture -eq 'arm64') { 0xAA64 } else { 0x8664 }
if ($machine -ne $expectedMachine) { throw ("PE architecture mismatch. Expected {0}; got 0x{1:X4}." -f $Architecture, $machine) }

$runtimeSignature = Get-AuthenticodeSignature -FilePath $firefoxExecutable
if ($runtimeSignature.Status -ne 'Valid' -or $runtimeSignature.SignerCertificate.Subject -notmatch 'Mozilla Corporation') {
    throw "Extracted Firefox signature validation failed: $($runtimeSignature.Status)"
}

$sbomPath = Join-Path $runtimeRoot 'MOZILLA-FIREFOX-SBOM.json'
Invoke-WebRequest -Uri $sbomUri -OutFile $sbomPath
if (!(Test-Path $sbomPath) -or (Get-Item $sbomPath).Length -lt 1000) { throw 'Mozilla Firefox SBOM is missing or unexpectedly small.' }
try { $null = Get-Content -LiteralPath $sbomPath -Raw | ConvertFrom-Json } catch { throw "Mozilla SBOM is invalid JSON: $($_.Exception.Message)" }

$extensionRoot = Join-Path $RepositoryRoot 'extension'
$extensionStage = Join-Path $workRoot 'extension'
if (Test-Path $extensionStage) { Remove-Item $extensionStage -Recurse -Force }
New-Item -ItemType Directory -Force -Path $extensionStage | Out-Null
Copy-Item -Path (Join-Path $extensionRoot '*') -Destination $extensionStage -Recurse -Force
Copy-Item -LiteralPath (Join-Path $RepositoryRoot 'Platforms\Windows\assets\icon.png') -Destination (Join-Path $extensionStage 'firefox-icon.png') -Force
Copy-Item -LiteralPath (Join-Path $extensionRoot 'firefox\manifest.json') -Destination (Join-Path $extensionStage 'manifest.json') -Force
$expectedAddonId = 'schleim-browser@schnecke-schneck'
$extensionManifest = Get-Content -LiteralPath (Join-Path $extensionStage 'manifest.json') -Raw | ConvertFrom-Json
if ($extensionManifest.browser_specific_settings.gecko.id -ne $expectedAddonId) { throw 'Firefox XPI Gecko ID differs from Native Messaging host configuration.' }

Add-Type -AssemblyName System.IO.Compression.FileSystem
$distributionExtensions = Join-Path $runtimeRoot 'distribution\extensions'
New-Item -ItemType Directory -Force -Path $distributionExtensions | Out-Null
$xpiPath = Join-Path $distributionExtensions "$expectedAddonId.xpi"
if (Test-Path $xpiPath) { Remove-Item $xpiPath -Force }
[System.IO.Compression.ZipFile]::CreateFromDirectory($extensionStage, $xpiPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)
$xpi = [System.IO.Compression.ZipFile]::OpenRead($xpiPath)
try {
    $manifestEntry = $xpi.GetEntry('manifest.json')
    if ($null -eq $manifestEntry) { throw 'Generated XPI has no root manifest.json.' }
    $reader = [System.IO.StreamReader]::new($manifestEntry.Open())
    try { $packedManifest = $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
    if ($packedManifest.browser_specific_settings.gecko.id -ne $expectedAddonId) { throw 'Generated XPI Gecko ID is invalid.' }
} finally { $xpi.Dispose() }

$runtimeMetadata = [ordered]@{
    product = 'Schleim Browser'
    engine = 'Mozilla Firefox / Gecko'
    firefoxVersion = $FirefoxVersion
    architecture = $Architecture
    sourceRepository = 'https://github.com/mozilla-firefox/firefox'
    sourceRevision = $SourceRevision
    officialBinaryUri = $downloadUri
    officialBinarySigner = $runtimeSignature.SignerCertificate.Subject
    buildMode = 'official-mozilla-binary-repackage'
    nativeEngineModifications = $false
    locallyPackagedComponents = @('Native .NET Windows launcher and profile manager','Preinstalled Schleim Firefox WebExtension','Per-profile Schleim userChrome.css theme','Native Messaging host and Windows integration')
    extensionId = $expectedAddonId
    license = 'Mozilla Public License 2.0 and upstream third-party licenses'
    sbom = 'MOZILLA-FIREFOX-SBOM.json'
}
$metadataJson = $runtimeMetadata | ConvertTo-Json -Depth 8
[System.IO.File]::WriteAllText((Join-Path $runtimeRoot 'schleim-runtime.json'), $metadataJson + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))

$notices = @"
# Third-party notices – Schleim Browser

The Gecko runtime is taken from the official Mozilla Firefox $FirefoxVersion Windows $Architecture release.
The Firefox executable remains signed by Mozilla Corporation and is not locally recompiled.
Official binary: $downloadUri
Pinned upstream source revision: $SourceRevision
Mozilla SBOM: MOZILLA-FIREFOX-SBOM.json

Firefox is distributed under the Mozilla Public License 2.0 and other third-party licenses.
The Schleim Browser launcher, profile theme, WebExtension and Windows integration are maintained
separately in the Schleim OS repository. This package is not a locally compiled Gecko fork and
is not an official Mozilla product.
"@
[System.IO.File]::WriteAllText((Join-Path $runtimeRoot 'THIRD-PARTY-NOTICES.md'), $notices + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))

Write-Host "Verified and staged Mozilla Firefox $FirefoxVersion ($Architecture) at $runtimeRoot."
Write-Host "Firefox PE machine: 0x$('{0:X4}' -f $machine); signature: $($runtimeSignature.Status)."

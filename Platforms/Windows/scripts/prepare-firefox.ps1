param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('x64', 'arm64')]
  [string]$Architecture
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$vendorRoot = Join-Path $root 'vendor'
$runtimeDirectory = Join-Path $vendorRoot 'firefox'
$downloadDirectory = Join-Path $vendorRoot 'downloads'
$installerPath = Join-Path $downloadDirectory 'Firefox-Setup.exe'

New-Item -ItemType Directory -Force -Path $downloadDirectory | Out-Null
if (Test-Path $runtimeDirectory) {
  Remove-Item -LiteralPath $runtimeDirectory -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $runtimeDirectory | Out-Null

$mozillaOs = if ($Architecture -eq 'arm64') { 'win64-aarch64' } else { 'win64' }
$downloadUri = "https://download.mozilla.org/?product=firefox-latest-ssl&os=$mozillaOs&lang=de"
Write-Host "Downloading official Mozilla Firefox ($Architecture) from $downloadUri"
Invoke-WebRequest -Uri $downloadUri -OutFile $installerPath -MaximumRedirection 10

$signature = Get-AuthenticodeSignature -FilePath $installerPath
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Mozilla') {
  throw "Firefox installer signature validation failed. Status: $($signature.Status); signer: $($signature.SignerCertificate.Subject)"
}

$arguments = '/S /InstallDirectoryPath="' + $runtimeDirectory + '" /DesktopShortcut=false /StartMenuShortcut=false /TaskbarShortcut=false /PrivateBrowsingShortcut=false'
$process = Start-Process -FilePath $installerPath -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden
if ($process.ExitCode -ne 0) {
  throw "Mozilla Firefox installation to the staging directory failed with exit code $($process.ExitCode)."
}

$firefoxExecutable = Join-Path $runtimeDirectory 'firefox.exe'
if (!(Test-Path $firefoxExecutable)) {
  throw "The Mozilla installer did not produce firefox.exe at $firefoxExecutable."
}
if (!(Test-Path (Join-Path $runtimeDirectory 'omni.ja')) -or
    !(Test-Path (Join-Path $runtimeDirectory 'browser/omni.ja'))) {
  throw 'The downloaded Firefox package is incomplete: required runtime archives are missing.'
}

$stream = [System.IO.File]::OpenRead($firefoxExecutable)
try {
  $reader = [System.IO.BinaryReader]::new($stream)
  if ($reader.ReadUInt16() -ne 0x5A4D) { throw 'firefox.exe has no valid DOS header.' }
  $stream.Position = 0x3c
  $peOffset = $reader.ReadInt32()
  $stream.Position = $peOffset
  if ($reader.ReadUInt32() -ne 0x00004550) { throw 'firefox.exe has no valid PE signature.' }
  $machine = $reader.ReadUInt16()
} finally {
  $stream.Dispose()
}

$expectedMachine = if ($Architecture -eq 'arm64') { 0xAA64 } else { 0x8664 }
if ($machine -ne $expectedMachine) {
  throw "Firefox architecture mismatch. Expected $Architecture (0x$($expectedMachine.ToString('X4'))), got PE machine 0x$($machine.ToString('X4'))."
}

$firefoxVersion = (Get-Item $firefoxExecutable).VersionInfo.ProductVersion
if ($firefoxVersion -notmatch '^\d+(\.\d+){1,3}$') {
  throw "Mozilla Firefox installer returned an invalid runtime version: $firefoxVersion"
}
$installerHash = (Get-FileHash $installerPath -Algorithm SHA256).Hash
$metadata = [ordered]@{
  product = 'Mozilla Firefox'
  version = $firefoxVersion
  architecture = $Architecture
  source = $downloadUri
  installerSha256 = $installerHash
  signer = $signature.SignerCertificate.Subject
  packagedAtUtc = [DateTime]::UtcNow.ToString('o')
}
$metadata | ConvertTo-Json -Depth 4 | Set-Content -Path (Join-Path $runtimeDirectory 'firefox-runtime.json') -Encoding UTF8

@'
Schleim Browser includes an unmodified Mozilla Firefox runtime downloaded from Mozilla.
Firefox is a trademark of the Mozilla Foundation. Schleim Browser is an independent project
and is not affiliated with, sponsored by, or endorsed by Mozilla.
The Firefox runtime binaries are shipped unmodified. Schleim Browser applies a separate,
profile-local userChrome.css theme and copies its own logo into that profile.
The profile theme does not replace Mozilla's internal product and license information.
Firefox component licenses and notices remain with the distributed Firefox files.
See about:license inside the browser runtime for the license information.
'@ | Set-Content -Path (Join-Path $runtimeDirectory 'THIRD-PARTY-NOTICES.txt') -Encoding UTF8

Write-Host "Bundled Firefox $firefoxVersion ($Architecture) ready at $runtimeDirectory"
) {
  throw "Mozilla Firefox installer returned an invalid runtime version: $firefoxVersion"
}
$installerHash = (Get-FileHash $installerPath -Algorithm SHA256).Hash
$metadata = [ordered]@{
  product = 'Mozilla Firefox'
  version = $firefoxVersion
  architecture = $Architecture
  source = $downloadUri
  installerSha256 = $installerHash
  signer = $signature.SignerCertificate.Subject
  packagedAtUtc = [DateTime]::UtcNow.ToString('o')
}
$metadata | ConvertTo-Json -Depth 4 | Set-Content -Path (Join-Path $runtimeDirectory 'firefox-runtime.json') -Encoding UTF8

@'
Schleim Browser includes an unmodified Mozilla Firefox runtime downloaded from Mozilla.
Firefox is a trademark of the Mozilla Foundation. Schleim Browser is an independent project
and is not affiliated with, sponsored by, or endorsed by Mozilla.
The Firefox runtime binaries are shipped unmodified. Schleim Browser applies a separate,
profile-local userChrome.css theme and copies its own logo into that profile.
The profile theme does not replace Mozilla's internal product and license information.
Firefox component licenses and notices remain with the distributed Firefox files.
See about:license inside the browser runtime for the license information.
'@ | Set-Content -Path (Join-Path $runtimeDirectory 'THIRD-PARTY-NOTICES.txt') -Encoding UTF8

Write-Host "Bundled Firefox $firefoxVersion ($Architecture) ready at $runtimeDirectory"

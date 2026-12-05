[CmdletBinding()]
param(
    [ValidateSet('x64','arm64')]
    [string]$Architecture = 'x64',
    [string]$RepositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path,
    [string]$MozillaBuildRoot = 'C:\mozilla-build',
    [string]$SourceDirectory = ''
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$sourceDirectory = if ([string]::IsNullOrWhiteSpace($SourceDirectory)) { Join-Path $RepositoryRoot 'Platforms\Windows\firefox-fork\source\firefox' } else { [System.IO.Path]::GetFullPath($SourceDirectory) }
if (-not (Test-Path (Join-Path $sourceDirectory 'mach'))) {
    throw 'Firefox source tree is missing. Run prepare-source.ps1 before this script.'
}
if ($sourceDirectory.Contains(' ')) {
    throw "Firefox source path must not contain spaces: $sourceDirectory"
}

$bashCandidates = @(
    (Join-Path $MozillaBuildRoot 'msys2\usr\bin\bash.exe'),
    (Join-Path $MozillaBuildRoot 'msys\bin\bash.exe')
)
$bash = $bashCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $bash) {
    throw "MozillaBuild Bash was not found under $MozillaBuildRoot."
}

$cygpathCandidates = @(
    (Join-Path $MozillaBuildRoot 'msys2\usr\bin\cygpath.exe'),
    (Join-Path $MozillaBuildRoot 'msys\bin\cygpath.exe')
)
$cygpath = $cygpathCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $cygpath) {
    throw 'MozillaBuild cygpath.exe was not found.'
}

$repoPosix = (& $cygpath -u $RepositoryRoot).Trim()
$sourcePosix = (& $cygpath -u $sourceDirectory).Trim()
if ($LASTEXITCODE -ne 0 -or -not $repoPosix -or -not $sourcePosix) {
    throw 'Could not convert repository paths to MozillaBuild paths.'
}

# Firefox uses the host Rust toolchain for both native and cross-compiled targets.
# MozillaBuild bootstrap does not install Rust standard libraries for cross targets.
$rustTarget = if ($Architecture -eq 'arm64') { 'aarch64-pc-windows-msvc' } else { 'x86_64-pc-windows-msvc' }
$rustup = Join-Path $env:USERPROFILE '.cargo\bin\rustup.exe'
if (-not (Test-Path $rustup)) {
    $rustupCommand = Get-Command rustup.exe -ErrorAction SilentlyContinue
    if ($rustupCommand) { $rustup = $rustupCommand.Source }
}
if (-not (Test-Path $rustup)) {
    throw 'rustup.exe was not found. Firefox cross-compilation requires the Rust target standard library.'
}
Write-Host "Installing/verifying Rust target $rustTarget for Firefox $Architecture build."
& $rustup target add $rustTarget
if ($LASTEXITCODE -ne 0) {
    throw "Could not install Rust target $rustTarget (exit $LASTEXITCODE)."
}

$env:MOZILLABUILD = $MozillaBuildRoot
$env:SCHLEIM_FIREFOX_SOURCE_DIR = $sourceDirectory
$env:PATH = (Join-Path $MozillaBuildRoot 'bin') + ';' +
            (Join-Path $MozillaBuildRoot 'msys2\usr\bin') + ';' + $env:PATH

$tempRoot = if ($env:RUNNER_TEMP) { $env:RUNNER_TEMP } else { $env:TEMP }
$scriptPath = Join-Path $tempRoot ("schleim-firefox-build-" + $Architecture + ".sh")
$script = @"
set -euo pipefail
cd "$sourcePosix"
./mach --no-interactive bootstrap --application-choice browser --no-system-changes
# Let Firefox's own moz.configure bootstrap_path() install the target-specific
# Windows App SDK under MOZBUILD_STATE_PATH/toolchains. A manual
# "mach artifact toolchain --from-build" from the source directory extracts
# into the wrong working directory and bypasses Mozilla's toolchain index.
unset MOZ_WINDOWS_APP_SDK_DIR
cd "$repoPosix"
./Platforms/Windows/firefox-fork/build-firefox.sh $Architecture
"@
$crlf = [string]([char]13) + [string]([char]10)
$lf = [string]([char]10)
$script = $script.Replace($crlf, $lf)
[System.IO.File]::WriteAllText($scriptPath, $script, [System.Text.UTF8Encoding]::new($false))
$scriptPosix = (& $cygpath -u $scriptPath).Trim()

Write-Host "Bootstrapping the pinned Firefox source with MozillaBuild for Windows $Architecture."
$command = 'bash "' + $scriptPosix + '"'
& $bash --login -c $command
if ($LASTEXITCODE -ne 0) {
    throw "Mozilla Firefox source build failed for Windows $Architecture (exit $LASTEXITCODE)."
}

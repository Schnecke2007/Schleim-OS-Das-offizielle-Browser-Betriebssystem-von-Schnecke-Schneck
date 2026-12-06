[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][string]$BundleDirectory,
    [ValidateSet('x64','arm64')][string]$Architecture = 'x64',
    [switch]$SkipBrowserSmoke
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$firefox = Join-Path $BundleDirectory 'Firefox\firefox.exe'
$nativeHost = Join-Path $BundleDirectory 'NativeHost\SchleimBrowser.NativeHost.exe'
if (-not (Test-Path $firefox)) { throw "Firefox executable missing from bundle: $firefox" }
if (-not (Test-Path $nativeHost)) { throw "Native Messaging host missing from bundle: $nativeHost" }
$xpi = Join-Path $BundleDirectory 'Firefox\distribution\extensions\schleim-browser@schnecke-schneck.xpi'
if (-not (Test-Path $xpi)) { throw "Bundled Firefox WebExtension missing: $xpi" }

if ($Architecture -eq 'x64') {
    $dataRoot = Join-Path $env:RUNNER_TEMP 'SchleimNativeHostSmoke'
    $profileRoot = Join-Path $dataRoot 'Profiles'
    $guestProfile = Join-Path $env:RUNNER_TEMP 'SchleimNativeHostGuest'
    New-Item -ItemType Directory -Force -Path $profileRoot,$guestProfile | Out-Null
    $env:SCHLEIM_PROFILE_DIR = $guestProfile
    $env:SCHLEIM_PROFILE_ID = 'native-host-smoke'
    $env:SCHLEIM_PROFILE_NAME = 'Gast'
    $env:SCHLEIM_GUEST = '1'
    $env:SCHLEIM_DATA_ROOT = $dataRoot

    $start = [System.Diagnostics.ProcessStartInfo]::new()
    $start.FileName = $nativeHost
    $start.UseShellExecute = $false
    $start.CreateNoWindow = $true
    $start.RedirectStandardInput = $true
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $process = [System.Diagnostics.Process]::new()
    $process.StartInfo = $start
    if (-not $process.Start()) { throw 'Could not start the Native Messaging host.' }

    $request = [System.Text.Encoding]::UTF8.GetBytes('{"action":"profile.current"}')
    $header = [BitConverter]::GetBytes([int]$request.Length)
    $process.StandardInput.BaseStream.Write($header,0,$header.Length)
    $process.StandardInput.BaseStream.Write($request,0,$request.Length)
    $process.StandardInput.BaseStream.Flush()
    $process.StandardInput.Close()

    $responseHeader = New-Object byte[] 4
    $read = 0
    while ($read -lt 4) {
        $count = $process.StandardOutput.BaseStream.Read($responseHeader,$read,4-$read)
        if ($count -le 0) { throw 'Native host returned no protocol header.' }
        $read += $count
    }
    $responseLength = [BitConverter]::ToInt32($responseHeader,0)
    if ($responseLength -le 0 -or $responseLength -gt 100000) { throw "Invalid Native Messaging response length: $responseLength" }
    $responseBytes = New-Object byte[] $responseLength
    $read = 0
    while ($read -lt $responseLength) {
        $count = $process.StandardOutput.BaseStream.Read($responseBytes,$read,$responseLength-$read)
        if ($count -le 0) { throw 'Native host returned a truncated response.' }
        $read += $count
    }
    $process.WaitForExit(10000) | Out-Null
    $nativeResponse = [System.Text.Encoding]::UTF8.GetString($responseBytes) | ConvertFrom-Json
    if (-not $nativeResponse.ok -or $nativeResponse.profileId -ne 'native-host-smoke' -or -not $nativeResponse.guest) {
        throw 'Native Messaging host did not return the expected current-profile response.'
    }
    Write-Host 'Native Messaging stdio protocol smoke test passed.'
}

if (-not $SkipBrowserSmoke -and $Architecture -eq 'x64') {
    $profile = Join-Path $env:RUNNER_TEMP 'SchleimFirefoxSmokeProfile'
    New-Item -ItemType Directory -Force -Path $profile | Out-Null
    $process = Start-Process -FilePath $firefox -ArgumentList @('-headless','-no-remote','-profile',$profile,'about:blank') -PassThru
    try {
        $deadline = (Get-Date).AddSeconds(35)
        $metadataPath = Join-Path $profile 'extensions.json'
        while ((Get-Date) -lt $deadline -and -not (Test-Path $metadataPath) -and -not $process.HasExited) {
            Start-Sleep -Seconds 1
        }
        if (-not (Test-Path $metadataPath)) {
            throw 'Firefox did not create its extension registry during the headless smoke test.'
        }
        $metadata = Get-Content $metadataPath -Raw | ConvertFrom-Json
        $addonRecords = @()
        if ($metadata.addons -is [System.Array]) {
            $addonRecords = @($metadata.addons)
        } elseif ($null -ne $metadata.addons) {
            $addonRecords = @($metadata.addons.PSObject.Properties | ForEach-Object { $_.Value })
        }
        $addon = $addonRecords |
            Where-Object { $null -ne $_ -and $_.PSObject.Properties.Name -contains 'id' -and $_.id -eq 'schleim-browser@schnecke-schneck' } |
            Select-Object -First 1
        if ($null -eq $addon -or -not $addon.active -or $addon.appDisabled -or $addon.userDisabled) {
            throw 'The bundled Schleim Firefox WebExtension is missing, inactive or disabled.'
        }
        Write-Host 'Firefox headless startup and active Schleim WebExtension smoke test passed.'
    }
    finally {
        if (-not $process.HasExited) {
            try { $process.Kill($true) } catch {}
        }
        $process.Dispose()
    }
}

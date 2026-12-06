const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const windowsRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(windowsRoot, 'package.json'), 'utf8'));
const projectFile = fs.readFileSync(path.join(windowsRoot, 'NativeLauncher', 'SchleimBrowser.Launcher.csproj'), 'utf8');
const launcherSource = fs.readFileSync(path.join(windowsRoot, 'NativeLauncher', 'Program.cs'), 'utf8');
const workflowSource = fs.readFileSync(path.resolve(windowsRoot, '../../.github/workflows/windows-firefox-release.yml'), 'utf8');
const runtimeBuilder = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'assemble-official-runtime.ps1'), 'utf8');
const releaseVersion = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'source-release.txt'), 'utf8').trim();
const firefoxManifest = JSON.parse(fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/manifest.json'), 'utf8'));
const nativeHostProject = fs.readFileSync(path.join(windowsRoot, 'NativeHost', 'SchleimBrowser.NativeHost.csproj'), 'utf8');
const nativeHostSource = fs.readFileSync(path.join(windowsRoot, 'NativeHost', 'Program.cs'), 'utf8');

test('active Windows package has no Electron or Chromium dependency', () => {
  const dependencies = JSON.stringify({
    dependencies: packageJson.dependencies ?? {},
    devDependencies: packageJson.devDependencies ?? {},
    optionalDependencies: packageJson.optionalDependencies ?? {}
  }).toLowerCase();
  assert.doesNotMatch(dependencies, /electron|electron-builder|webview2|chromium/);
  assert.equal(packageJson.scripts?.start, undefined);
});

test('native launcher uses Firefox as a separate process and installs profile theme', () => {
  assert.ok(projectFile.includes('net10.0-windows'));
  assert.ok(projectFile.includes('BrowserTheme\\browser-chrome.css'));
  assert.ok(launcherSource.includes('FirefoxExecutable'));
  assert.ok(launcherSource.includes('startInfo.ArgumentList.Add("-no-remote")'));
  assert.ok(launcherSource.includes('startInfo.ArgumentList.Add("-profile")'));
  assert.ok(launcherSource.includes('userChrome.css'));
  assert.ok(launcherSource.includes('toolkit.legacyUserProfileCustomizations.stylesheets'));
  assert.doesNotMatch(launcherSource, /Electron|WebContentsView|WebView2|Chromium/i);
});

test('Windows workflow assembles official Mozilla binaries without source or artifact builds', () => {
  assert.ok(workflowSource.includes('assemble-official-runtime.ps1'));
  assert.ok(workflowSource.includes('matrix:'));
  assert.ok(workflowSource.includes('architecture: [x64, arm64]'));
  assert.ok(workflowSource.includes('Copy official Firefox runtime and Schleim theme into package'));
  assert.ok(workflowSource.includes('Sign Schleim Firefox extension with Mozilla AMO for release'));
  assert.ok(workflowSource.includes('--channel unlisted'));
  assert.ok(workflowSource.includes('secrets.AMO_JWT_ISSUER'));
  assert.ok(workflowSource.includes('"/O$releaseDirectory"'));
  assert.match(fs.readFileSync(path.join(windowsRoot, 'tests', 'smoke-firefox-bundle.ps1'), 'utf8'), /metadata\.addons -is \[System\.Array\]/);
  assert.ok(workflowSource.includes('Copy-Item -Path (Join-Path $runtimeSource'));
  assert.doesNotMatch(workflowSource, /MozillaBuild|mach bootstrap|mach artifact|build-on-mozillabuild|prepare-source\.ps1/i);
  assert.match(runtimeBuilder, /ftp\.mozilla\.org\/pub\/firefox\/releases/);
  assert.match(runtimeBuilder, /Get-AuthenticodeSignature/);
  assert.match(runtimeBuilder, /0xAA64/);
  assert.match(runtimeBuilder, /MOZILLA-FIREFOX-SBOM\.json/);
  assert.match(releaseVersion, /^\d+\.\d+(?:\.\d+)?$/);
});

test('Mozilla upstream source revision is pinned for provenance', () => {
  const revision = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'source-revision.txt'), 'utf8').trim();
  assert.match(revision, /^[0-9a-f]{40}$/);
});

const firefoxBackground = fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/background.js'), 'utf8');
const bootstrap = fs.readFileSync(path.resolve(windowsRoot, '../../extension/scripts/profile-bootstrap.js'), 'utf8');

test('Firefox WebExtension declares Gecko ID and Native Messaging capability', () => {
  assert.equal(firefoxManifest.browser_specific_settings.gecko.id, 'schleim-browser@schnecke-schneck');
  assert.ok(firefoxManifest.permissions.includes('nativeMessaging'));
  assert.ok(firefoxManifest.background.scripts.includes('firefox/background.js'));
  assert.equal(firefoxManifest.chrome_url_overrides.newtab, 'pages/newtab.html');
  assert.ok(firefoxManifest.options_ui.page.includes('firefox/options.html'));
});

test('Firefox profile bootstrap uses the installed native host name', () => {
  assert.ok(bootstrap.includes("sendNativeMessage('schleim-browser'"));
  assert.ok(firefoxBackground.includes("const NATIVE_HOST = 'schleim-browser'"));
});

test('native host implements Firefox stdio protocol and Windows DPAPI storage', () => {
  assert.ok(nativeHostProject.includes('System.Security.Cryptography.ProtectedData'));
  assert.ok(nativeHostSource.includes('BinaryPrimitives.ReadInt32LittleEndian'));
  assert.ok(nativeHostSource.includes('ProtectedData.Protect'));
  assert.ok(nativeHostSource.includes('ProtectedData.Unprotect'));
  assert.ok(nativeHostSource.includes('"account.begin-login"'));
  assert.ok(nativeHostSource.includes('"cloud.backup"'));
  assert.ok(nativeHostSource.includes('"passwords.save"'));
  assert.ok(nativeHostSource.includes('"vpn.connect"'));
});

test('Firefox extension JavaScript files pass Node syntax validation', () => {
  const firefoxRoot = path.resolve(windowsRoot, '../../extension/firefox');
  const files = [
    path.join(firefoxRoot, 'background.js'),
    path.join(firefoxRoot, 'popup.js'),
    path.join(firefoxRoot, 'options.js'),
    path.join(firefoxRoot, 'password-manager.js'),
    path.resolve(windowsRoot, '../../extension/scripts/media-upload-worker.js'),
    path.resolve(windowsRoot, '../../extension/scripts/profile-bootstrap.js')
  ];
  for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert.equal(result.status, 0, file + ': ' + (result.stderr || result.stdout || 'syntax check failed'));
  }
});

test('launcher exposes Windows default-browser registration and notification test', () => {
  assert.match(launcherSource, /Software\\Clients\\StartMenuInternet\\SchleimBrowser/);
  assert.match(launcherSource, /Software\\RegisteredApplications/);
  assert.match(launcherSource, /ms-settings:defaultapps/);
  assert.match(launcherSource, /ShowBalloonTip/);
  assert.match(launcherSource, /--unregister-native-host/);
});

test('Firefox WebExtension manifest declares Native Messaging and media worker', () => {
  assert.equal(firefoxManifest.manifest_version, 3);
  assert.equal(firefoxManifest.browser_specific_settings.gecko.id, 'schleim-browser@schnecke-schneck');
  assert.ok(firefoxManifest.permissions.includes('nativeMessaging'));
  assert.ok(firefoxManifest.permissions.includes('downloads'));
  assert.ok(firefoxManifest.background.scripts.includes('scripts/media-upload-worker.js'));
});

test('Native host is a self-contained Windows executable and uses DPAPI', () => {
  assert.match(nativeHostProject, /net10\.0-windows/);
  assert.match(nativeHostProject, /System\.Security\.Cryptography\.ProtectedData/);
  assert.match(nativeHostSource, /ProtectedData\.Protect/);
  assert.match(nativeHostSource, /ProtectedData\.Unprotect/);
  assert.match(nativeHostSource, /AES-256-GCM|AesGcm/);
});

test('Firefox cloud backup excludes credentials from settings snapshot', () => {
  const optionsSource = fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/options.js'), 'utf8');
  assert.match(optionsSource, /extensionSettingsSnapshot/);
  assert.match(optionsSource, /extensionData:\s*extensionSettingsSnapshot\(\)/);
  assert.match(optionsSource, /account\|session\|token\|password\|passphrase/);
  assert.match(optionsSource, /localStorage\.setItem/);
  assert.match(launcherSource, /SCHLEIM_BASE_DIR/);
});

test('Firefox runtime staging packages the active Firefox XPI and project icon', () => {
  assert.match(runtimeBuilder, /firefox\\manifest\.json/);
  assert.match(runtimeBuilder, /firefox-icon\.png/);
  assert.match(runtimeBuilder, /distribution\\extensions/);
});

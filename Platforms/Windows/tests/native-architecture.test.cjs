const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const windowsRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(windowsRoot, 'package.json'), 'utf8'));
const projectFile = fs.readFileSync(path.join(windowsRoot, 'NativeLauncher', 'SchleimBrowser.Launcher.csproj'), 'utf8');
const launcherSource = fs.readFileSync(path.join(windowsRoot, 'NativeLauncher', 'Program.cs'), 'utf8');
const x64Config = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'mozconfig.win64'), 'utf8');
const armConfig = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'mozconfig.winarm64'), 'utf8');
const firefoxManifest = JSON.parse(fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/manifest.json'), 'utf8'));
const nativeHostProject = fs.readFileSync(path.join(windowsRoot, 'NativeHost', 'SchleimBrowser.NativeHost.csproj'), 'utf8');
const nativeHostSource = fs.readFileSync(path.join(windowsRoot, 'NativeHost', 'Program.cs'), 'utf8');

test('active Windows package has no Electron or Chromium dependency', () => {
  const dependencyManifest = JSON.stringify({
    dependencies: packageJson.dependencies ?? {},
    devDependencies: packageJson.devDependencies ?? {},
    optionalDependencies: packageJson.optionalDependencies ?? {}
  }).toLowerCase();

  assert.doesNotMatch(dependencyManifest, /electron|electron-builder|webview2|chromium/);
  assert.equal(packageJson.scripts?.start, undefined);
});

test('native launcher uses Firefox as a separate native process', () => {
  assert.ok(projectFile.includes('net10.0-windows'));
  assert.ok(launcherSource.includes('FirefoxExecutable'));
  assert.ok(launcherSource.includes('startInfo.ArgumentList.Add("-no-remote")'));
  assert.ok(launcherSource.includes('startInfo.ArgumentList.Add("-profile")'));
  assert.doesNotMatch(launcherSource, /Electron|WebContentsView|WebView2|Chromium/i);
  assert.doesNotMatch(launcherSource, /userChrome\.css|toolkit\.legacyUserProfileCustomizations/i);
});

test('both Firefox source configurations use Schleim branding', () => {
  assert.ok(x64Config.includes('--with-branding=browser/branding/schleim'));
  assert.ok(armConfig.includes('--with-branding=browser/branding/schleim'));
  assert.ok(armConfig.includes('win64-aarch64/common-win64'));
  assert.ok(armConfig.includes('obj-schleim-winarm64'));
});

test('the upstream Firefox source is pinned to a full commit SHA', () => {
  const revision = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'source-revision.txt'), 'utf8').trim();
  assert.match(revision, /^[0-9a-f]{40}$/);
});

const firefoxManifest = JSON.parse(fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/manifest.json'), 'utf8'));
const firefoxBackground = fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/background.js'), 'utf8');
const nativeHostProject = fs.readFileSync(path.join(windowsRoot, 'NativeHost', 'SchleimBrowser.NativeHost.csproj'), 'utf8');
const nativeHostSource = fs.readFileSync(path.join(windowsRoot, 'NativeHost', 'Program.cs'), 'utf8');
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

test('native host implements the Firefox stdio protocol and Windows DPAPI storage', () => {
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

test('native launcher exposes Windows default-browser registration and notification test', () => {
  assert.match(launcherSource, /Software\\Clients\\StartMenuInternet\\SchleimBrowser/);
  assert.match(launcherSource, /Software\\RegisteredApplications/);
  assert.match(launcherSource, /ms-settings:defaultapps/);
  assert.match(launcherSource, /ShowBalloonTip/);
  assert.match(launcherSource, /--unregister-native-host/);
});

test('Firefox WebExtension manifest declares the native host and media worker', () => {
  assert.equal(firefoxManifest.manifest_version, 3);
  assert.equal(firefoxManifest.browser_specific_settings.gecko.id, 'schleim-browser@schnecke-schneck');
  assert.ok(firefoxManifest.permissions.includes('nativeMessaging'));
  assert.ok(firefoxManifest.permissions.includes('downloads'));
  assert.ok(firefoxManifest.background.scripts.includes('scripts/media-upload-worker.js'));
});

test('native host is a self-contained Windows executable and uses DPAPI', () => {
  assert.match(nativeHostProject, /net10\\.0-windows/);
  assert.match(nativeHostProject, /System\.Security\.Cryptography\.ProtectedData/);
  assert.match(nativeHostSource, /ProtectedData\.Protect/);
  assert.match(nativeHostSource, /ProtectedData\.Unprotect/);
  assert.match(nativeHostSource, /AES-256-GCM|AesGcm/);
});

test('Firefox cloud backup includes safe extension settings but excludes credentials', () => {
  const optionsSource = fs.readFileSync(path.resolve(windowsRoot, '../../extension/firefox/options.js'), 'utf8');
  assert.match(optionsSource, /SENSITIVE_STORAGE_KEY/);
  assert.match(optionsSource, /collectSafeExtensionLocalStorage/);
  assert.match(optionsSource, /extensionLocalStorage/);
  assert.match(optionsSource, /browser\.storage\.local\.get\(null\)/);
  assert.match(optionsSource, /localStorage\.setItem/);
  assert.match(launcherSource, /SCHLEIM_BASE_DIR/);
});

test('Firefox XPI build stages the project logo referenced by the manifest', () => {
  assert.equal(firefoxManifest.icons['48'], 'firefox-icon.png');
  assert.equal(firefoxManifest.action.default_icon['16'], 'firefox-icon.png');
  const buildScript = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'build-firefox.sh'), 'utf8');
  assert.match(buildScript, /assets\/icon\.png/);
  assert.match(buildScript, /firefox-icon\.png/);
});

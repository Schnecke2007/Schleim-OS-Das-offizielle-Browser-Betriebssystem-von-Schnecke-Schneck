const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const windowsRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(windowsRoot, 'package.json'), 'utf8'));
const projectFile = fs.readFileSync(path.join(windowsRoot, 'NativeLauncher', 'SchleimBrowser.Launcher.csproj'), 'utf8');
const launcherSource = fs.readFileSync(path.join(windowsRoot, 'NativeLauncher', 'Program.cs'), 'utf8');
const x64Config = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'mozconfig.win64'), 'utf8');
const armConfig = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'mozconfig.winarm64'), 'utf8');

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

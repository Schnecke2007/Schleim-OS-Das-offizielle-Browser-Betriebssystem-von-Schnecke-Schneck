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
  const serialized = JSON.stringify(packageJson).toLowerCase();
  assert.equal(serialized.includes('electron'), false);
  assert.equal(serialized.includes('chromium'), false);
  assert.equal(serialized.includes('webview2'), false);
});

test('native launcher uses Firefox as a separate native process', () => {
  assert.match(projectFile, /net10\\.0-windows/);
  assert.match(launcherSource, /FirefoxExecutable/);
  assert.match(launcherSource, /ArgumentList\\.Add\\("-no-remote"\\)/);
  assert.match(launcherSource, /ArgumentList\\.Add\\("-profile"\\)/);
  assert.doesNotMatch(launcherSource, /Electron|WebContentsView|WebView2|Chromium/i);
});

test('both Firefox source configurations use Schleim branding', () => {
  assert.match(x64Config, /--with-branding=browser\\/branding\\/schleim/);
  assert.match(armConfig, /--with-branding=browser\\/branding\\/schleim/);
  assert.match(armConfig, /--target=aarch64-pc-windows-msvc/);
});

test('the upstream Firefox source is pinned to a full commit SHA', () => {
  const revision = fs.readFileSync(path.join(windowsRoot, 'firefox-fork', 'source-revision.txt'), 'utf8').trim();
  assert.match(revision, /^[0-9a-f]{40}$/);
});

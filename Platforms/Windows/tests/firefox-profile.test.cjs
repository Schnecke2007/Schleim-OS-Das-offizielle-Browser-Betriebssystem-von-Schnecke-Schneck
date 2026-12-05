'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  findFirefoxExecutable,
  createFirefoxUserJs,
  createFirefoxUserChromeCss,
  ensureFirefoxProfile
} = require('../firefox-profile.cjs');

test('prefers the bundled Firefox executable over a system installation', () => {
  const bundled = path.join(os.tmpdir(), 'Schleim Browser', 'firefox.exe');
  const system = path.join(os.tmpdir(), 'Mozilla Firefox', 'firefox.exe');
  const result = findFirefoxExecutable({
    preferredPath: bundled,
    candidates: [system],
    registryPaths: [],
    existsSync: candidate => candidate === bundled || candidate === system
  });
  assert.equal(result, path.resolve(bundled));
});

test('generated Firefox preferences use the Android NextDNS DoH endpoint', () => {
  const contents = createFirefoxUserJs();
  assert.match(contents, /user_pref\("network\.trr\.mode", 3\);/);
  assert.match(contents, /https:\/\/dns\.nextdns\.io\/36e7f3\/Schleim-Browser/);
  assert.match(contents, /toolkit\.legacyUserProfileCustomizations\.stylesheets/);
});

test('updates managed DNS preferences without removing unrelated profile preferences', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-profile-'));
  try {
    fs.writeFileSync(path.join(directory, 'user.js'), [
      '// Managed by Schleim Browser.',
      'user_pref("network.trr.mode", 2);',
      'user_pref("network.trr.uri", "https://old.invalid/dns-query");',
      'user_pref("custom.user.preference", true);',
      'user_pref("network.trr.mode", 1);'
    ].join('\n'));
    ensureFirefoxProfile(directory);
    const contents = fs.readFileSync(path.join(directory, 'user.js'), 'utf8');
    assert.equal((contents.match(/user_pref\("network\.trr\.mode"/g) || []).length, 1);
    assert.equal((contents.match(/user_pref\("network\.trr\.uri"/g) || []).length, 1);
    assert.match(contents, /user_pref\("network\.trr\.mode", 3\);/);
    assert.match(contents, /https:\/\/dns\.nextdns\.io\/36e7f3\/Schleim-Browser/);
    assert.match(contents, /user_pref\("custom\.user\.preference", true\);/);
    assert.match(contents, /browser\.startup\.homepage/);

    const chrome = fs.readFileSync(path.join(directory, 'chrome', 'userChrome.css'), 'utf8');
    assert.match(chrome, /#251205/);
    assert.match(chrome, /#59351d/);
    assert.match(chrome, /#d5a66d/);
    assert.match(chrome, /Segoe UI Variable/);
    assert.match(chrome, /icons\/schleim-browser\.png/);
    assert.match(chrome, /BEGIN SCHLEIM BROWSER MANAGED THEME/);
    assert.match(chrome, /END SCHLEIM BROWSER MANAGED THEME/);
    assert.match(chrome, /Schleim Browser/);
    const deployedIcon = fs.readFileSync(path.join(directory, 'chrome', 'icons', 'schleim-browser.png'));
    const sourceIcon = fs.readFileSync(path.join(__dirname, '..', 'assets', 'icon.png'));
    assert.deepEqual(deployedIcon, sourceIcon);
    for (const iconName of [
      'back.svg', 'forward.svg', 'reload.svg', 'stop.svg', 'home.svg',
      'download.svg', 'bookmark.svg', 'extensions.svg', 'menu.svg', 'new-tab.svg'
    ]) {
      const iconPath = path.join(directory, 'chrome', 'icons', iconName);
      const iconContent = fs.readFileSync(iconPath, 'utf8');
      assert.match(iconContent, /^<svg /);
      assert.ok(chrome.includes('icons/' + iconName), 'Theme must reference ' + iconName);
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('refreshes the managed theme on every launch without duplicating it or removing custom CSS', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-theme-'));
  try {
    const chromeDirectory = path.join(directory, 'chrome');
    fs.mkdirSync(chromeDirectory, { recursive: true });
    const themePath = path.join(chromeDirectory, 'userChrome.css');
    fs.writeFileSync(themePath, [
      '/* My custom rule outside the Schleim-managed section. */',
      '.my-custom-rule { color: red; }',
      '/* Managed by Schleim Browser. UI colors and branding. */',
      ':root { --toolbar-bgcolor: #000000 !important; }'
    ].join('\n'));
    ensureFirefoxProfile(directory);
    const first = fs.readFileSync(themePath, 'utf8');
    assert.match(first, /\.my-custom-rule \{ color: red; \}/);
    assert.match(first, /BEGIN SCHLEIM BROWSER MANAGED THEME/);
    assert.match(first, /#251205/);
    assert.doesNotMatch(first, /Managed by Schleim Browser\. UI colors and branding/);

    ensureFirefoxProfile(directory);
    const second = fs.readFileSync(themePath, 'utf8');
    assert.equal((second.match(/BEGIN SCHLEIM BROWSER MANAGED THEME/g) || []).length, 1);
    assert.equal((second.match(/Schleim Browser";/g) || []).length, 1);
    assert.match(second, /\.my-custom-rule \{ color: red; \}/);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('invalid homepage URLs fall back to the Schleim Browser start page', () => {
  assert.match(createFirefoxUserJs('javascript:alert(1)'), /schnecke2007\.github\.io/);
});

test('Firefox theme uses the Schleim brown color palette', () => {
  const css = createFirefoxUserChromeCss();
  assert.match(css, /#59351d/);
  assert.match(css, /#251205/);
});

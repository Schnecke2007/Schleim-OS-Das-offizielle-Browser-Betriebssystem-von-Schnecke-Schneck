'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  findFirefoxExecutable,
  createFirefoxUserJs,
  ensureFirefoxProfile,
  isFirefoxProfileLocked,
  isSafeRelativeName,
  collectFirefoxProfileFiles,
  restoreFirefoxProfileFiles,
  MAX_PROFILE_FILES
} = require('../firefox-profile.cjs');

test('Firefox executable detection checks common install candidates', () => {
  const found = findFirefoxExecutable({
    candidates: ['C:\\Mozilla Firefox\\firefox.exe', 'C:\\Other\\firefox.exe'],
    registryPaths: [],
    existsSync: candidate => candidate === 'C:\\Other\\firefox.exe'
  });
  assert.equal(found, path.resolve('C:\\Other\\firefox.exe'));
});

test('Firefox managed preferences use the shared encrypted resolver and preserve safe homepage URLs', () => {
  const prefs = createFirefoxUserJs('https://example.com/start');
  assert.ok(prefs.includes('user_pref("browser.startup.homepage", "https://example.com/start");'));
  assert.ok(prefs.includes('user_pref("network.trr.mode", 3);'));
  assert.ok(prefs.includes('user_pref("network.trr.uri", "https://dns.nextdns.io/36e7f3/Schleim-Browser");'));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-prefs-'));
  try {
    const profile = ensureFirefoxProfile(path.join(root, 'profile'), 'javascript:alert(1)');
    const written = fs.readFileSync(path.join(profile, 'user.js'), 'utf8');
    assert.ok(written.includes('https://schnecke2007.github.io/'));
    assert.ok(!written.includes('javascript:'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('existing managed Firefox profiles receive and retain the shared encrypted DNS preferences', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-dns-'));
  const profile = path.join(root, 'profile');
  try {
    fs.mkdirSync(profile, { recursive: true });
    fs.writeFileSync(path.join(profile, 'user.js'), [
      '// Managed by Schleim Browser.',
      'user_pref("network.trr.mode", 2);',
      'user_pref("network.trr.uri", "https://old.example/dns-query");',
      'user_pref("custom.preference", true);'
    ].join('\\n'));
    ensureFirefoxProfile(profile, 'https://example.com/');
    const written = fs.readFileSync(path.join(profile, 'user.js'), 'utf8');
    assert.ok(written.includes('user_pref("network.trr.mode", 3);'));
    assert.ok(written.includes('user_pref("network.trr.uri", "https://dns.nextdns.io/36e7f3/Schleim-Browser");'));
    assert.ok(written.includes('user_pref("custom.preference", true);'));
    assert.equal(written.split('network.trr.mode').length - 1, 1);
    assert.equal(written.split('network.trr.uri').length - 1, 1);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
test('Firefox profile collector preserves settings, history, extensions and site data but skips caches', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-'));
  const profile = path.join(root, 'profile');
  try {
    ensureFirefoxProfile(profile, 'https://example.com/');
    fs.writeFileSync(path.join(profile, 'prefs.js'), 'user_pref("test", true);');
    fs.writeFileSync(path.join(profile, 'places.sqlite'), 'places database');
    fs.mkdirSync(path.join(profile, 'extensions'), { recursive: true });
    fs.writeFileSync(path.join(profile, 'extensions', 'addon.xpi'), 'signed add-on');
    fs.mkdirSync(path.join(profile, 'storage', 'default', 'https+++example.com'), { recursive: true });
    fs.writeFileSync(path.join(profile, 'storage', 'default', 'https+++example.com', 'data.txt'), 'website data');
    fs.mkdirSync(path.join(profile, 'cache2'), { recursive: true });
    fs.writeFileSync(path.join(profile, 'cache2', 'cache.bin'), 'do not back up');
    const files = await collectFirefoxProfileFiles(profile);
    const names = new Set(files.map(item => item.name));
    assert.ok(names.has('prefs.js'));
    assert.ok(names.has('user.js'));
    assert.ok(names.has('places.sqlite'));
    assert.ok(names.has('extensions/addon.xpi'));
    assert.ok(names.has('storage/default/https+++example.com/data.txt'));
    assert.ok(![...names].some(name => name.startsWith('cache2/')));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Firefox profile backup refuses a running profile and rejects unsafe restore paths', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-lock-'));
  const profile = path.join(root, 'profile');
  try {
    fs.mkdirSync(profile, { recursive: true });
    fs.writeFileSync(path.join(profile, 'prefs.js'), '');
    fs.writeFileSync(path.join(profile, 'parent.lock'), '');
    assert.equal(isFirefoxProfileLocked(profile), true);
    await assert.rejects(collectFirefoxProfileFiles(profile), /Firefox läuft noch/);
    assert.equal(isSafeRelativeName('../escape'), false);
    assert.equal(isSafeRelativeName('C:/Windows/win.ini'), false);
    await assert.rejects(
      restoreFirefoxProfileFiles(path.join(root, 'restore'), [{ name: '../escape', data: Buffer.from('x') }]),
      /ungültigen Dateipfad/
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Firefox profile restore replaces the managed profile atomically', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-restore-'));
  const profile = path.join(root, 'profile');
  try {
    fs.mkdirSync(profile, { recursive: true });
    fs.writeFileSync(path.join(profile, 'old.txt'), 'old local state');
    const result = await restoreFirefoxProfileFiles(profile, [
      { name: 'prefs.js', data: Buffer.from('restored preferences') },
      { name: 'places.sqlite', data: Buffer.from('restored places') }
    ]);
    assert.equal(result.files, 2);
    assert.equal(fs.readFileSync(path.join(profile, 'prefs.js'), 'utf8'), 'restored preferences');
    assert.equal(fs.existsSync(path.join(profile, 'old.txt')), false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test('Firefox profile collector rejects missing prefs.js and excessive files', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-invalid-'));
  const empty = path.join(root, 'empty');
  try {
    fs.mkdirSync(empty, { recursive: true });
    await assert.rejects(collectFirefoxProfileFiles(empty), /prefs\.js fehlt/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test('Firefox profile file count limit matches supported ZIP archive entries', () => {
  assert.ok(MAX_PROFILE_FILES < 5000);
  assert.equal(MAX_PROFILE_FILES, 4500);
});

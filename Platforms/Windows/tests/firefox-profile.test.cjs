'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  findFirefoxExecutable,
  ensureFirefoxProfile,
  isFirefoxProfileLocked
} = require('../firefox-profile.cjs');

test('discovers a separately installed Firefox executable', () => {
  const system = path.join(os.tmpdir(), 'Mozilla Firefox', 'firefox.exe');
  const result = findFirefoxExecutable({
    candidates: [system],
    registryPaths: [],
    existsSync: candidate => candidate === system
  });
  assert.equal(result, path.resolve(system));
});

test('creates an isolated profile directory without modifying Firefox defaults or UI', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-profile-'));
  try {
    assert.equal(ensureFirefoxProfile(directory), path.resolve(directory));
    assert.equal(fs.existsSync(path.join(directory, 'user.js')), false);
    assert.equal(fs.existsSync(path.join(directory, 'chrome', 'userChrome.css')), false);
    assert.equal(fs.readdirSync(directory).length, 0);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('leaves existing user preferences and custom themes untouched', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-profile-'));
  try {
    const chrome = path.join(directory, 'chrome');
    fs.mkdirSync(chrome, { recursive: true });
    const prefs = 'user_pref("browser.startup.homepage", "https://example.test/");\n';
    const theme = '/* user-owned theme */\n:root { --toolbar-bgcolor: #123456 !important; }\n';
    fs.writeFileSync(path.join(directory, 'user.js'), prefs);
    fs.writeFileSync(path.join(chrome, 'userChrome.css'), theme);
    ensureFirefoxProfile(directory);
    assert.equal(fs.readFileSync(path.join(directory, 'user.js'), 'utf8'), prefs);
    assert.equal(fs.readFileSync(path.join(chrome, 'userChrome.css'), 'utf8'), theme);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('detects active Firefox profile locks', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-firefox-lock-'));
  try {
    assert.equal(isFirefoxProfileLocked(directory), false);
    fs.writeFileSync(path.join(directory, 'parent.lock'), '');
    assert.equal(isFirefoxProfileLocked(directory), true);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

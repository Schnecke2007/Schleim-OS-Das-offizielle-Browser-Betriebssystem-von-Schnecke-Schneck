'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { safeHttpUrl, normalizeAddressInput, cleanProfileName } = require('../browser-utils.cjs');
const { BrowserDataStore } = require('../browser-data.cjs');

test('only HTTP and HTTPS external URLs are accepted', () => {
  assert.equal(safeHttpUrl('https://example.com/a'), 'https://example.com/a');
  assert.equal(safeHttpUrl('http://localhost:3000'), 'http://localhost:3000/');
  assert.equal(safeHttpUrl('javascript:alert(1)'), null);
  assert.equal(safeHttpUrl('file:///C:/Windows/win.ini'), null);
});

test('address input distinguishes URLs from search queries', () => {
  assert.equal(normalizeAddressInput('example.com'), 'https://example.com/');
  assert.equal(normalizeAddressInput('how does Schleim OS work'), 'https://www.google.com/search?q=how%20does%20Schleim%20OS%20work');
  assert.equal(normalizeAddressInput(''), null);
  assert.equal(normalizeAddressInput('javascript:alert(1)'), 'https://www.google.com/search?q=javascript%3Aalert(1)');
});

test('profile names are trimmed and validated', () => {
  assert.equal(cleanProfileName('  Privat  '), 'Privat');
  assert.throws(() => cleanProfileName('  '));
  assert.throws(() => cleanProfileName('invalid\nname'));
});

test('bookmarks and history persist independently for each profile', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-browser-'));
  try {
    const first = new BrowserDataStore(directory, 'profile-a');
    first.addBookmark('https://example.com', 'Example');
    first.addHistory('https://example.com', 'Example');
    const second = new BrowserDataStore(directory, 'profile-b');
    assert.equal(second.getBookmarks().length, 0);
    assert.equal(second.getHistory().length, 0);
    const reloaded = new BrowserDataStore(directory, 'profile-a');
    assert.equal(reloaded.getBookmarks()[0].title, 'Example');
    assert.equal(reloaded.getHistory()[0].url, 'https://example.com/');
    reloaded.clearHistory();
    assert.equal(new BrowserDataStore(directory, 'profile-a').getHistory().length, 0);
    reloaded.saveTabs([{ url: 'https://example.com' }, { url: 'javascript:alert(1)' }]);
    assert.deepEqual(new BrowserDataStore(directory, 'profile-a').getTabs(), [{ url: 'https://example.com/' }]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('guest browser data is never written to disk', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-guest-'));
  try {
    const guest = new BrowserDataStore(directory, 'guest-id', true);
    guest.addBookmark('https://guest.example', 'Guest');
    guest.addHistory('https://guest.example', 'Guest');
    assert.equal(guest.getBookmarks().length, 1);
    assert.equal(fs.readdirSync(directory).length, 0);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

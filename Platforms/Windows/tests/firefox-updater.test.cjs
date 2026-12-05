'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { compareVersions, isValidVersion, readFirefoxRuntimeVersion } = require('../firefox-updater.cjs');

test('compares Mozilla runtime versions including patch releases', () => {
  assert.equal(compareVersions('161.0.1', '161.0.0'), 1);
  assert.equal(compareVersions('161.0.0', '161.0.1'), -1);
  assert.equal(compareVersions('161.0.1.0', '161.0.1'), 0);
  assert.equal(compareVersions('161.0.1', '161.0.1'), 0);
});

test('accepts stable Mozilla Firefox version strings and rejects prerelease strings', () => {
  assert.equal(isValidVersion('161.0.1'), true);
  assert.equal(isValidVersion('161.0.1.0'), true);
  assert.equal(isValidVersion('161.0-beta'), false);
  assert.equal(isValidVersion(''), false);
});

test('reads the packaged Mozilla runtime metadata version', () => {
  const fakeFs = { readFileSync: () => JSON.stringify({ product: 'Mozilla Firefox', version: '161.0.1.0' }) };
  assert.equal(readFirefoxRuntimeVersion('firefox-runtime.json', fakeFs), '161.0.1.0');
});

test('fails closed when runtime metadata is missing or malformed', () => {
  assert.equal(readFirefoxRuntimeVersion('missing.json', { readFileSync: () => { throw new Error('missing'); } }), '0.0.0');
  assert.equal(readFirefoxRuntimeVersion('bad.json', { readFileSync: () => '{not json' }), '0.0.0');
  assert.equal(readFirefoxRuntimeVersion('bad-version.json', { readFileSync: () => JSON.stringify({ version: '161.0-beta' }) }), '0.0.0');
});

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { findHttpUrlInArgs } = require('../browser-utils.cjs');

test('default-browser argument parser selects the incoming HTTP or HTTPS URL', () => {
  assert.equal(
    findHttpUrlInArgs(['Schleim Browser.exe', '--profile', 'Standard', 'https://example.com/a?q=1']),
    'https://example.com/a?q=1'
  );
  assert.equal(
    findHttpUrlInArgs(['Schleim Browser.exe', 'http://example.org/path']),
    'http://example.org/path'
  );
});

test('default-browser argument parser ignores unsafe and non-web protocols', () => {
  assert.equal(findHttpUrlInArgs(['Schleim Browser.exe', 'file:///C:/Windows/win.ini', 'javascript:alert(1)']), null);
  assert.equal(findHttpUrlInArgs('--not-an-argument-array'), null);
});

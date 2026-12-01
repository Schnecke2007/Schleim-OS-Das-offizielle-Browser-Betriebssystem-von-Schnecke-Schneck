'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { PasswordVault } = require('../password-vault.cjs');

function mockSafeStorage() {
  return {
    isEncryptionAvailable: () => true,
    encryptString: value => Buffer.from('mock-encrypted:' + Buffer.from(value).toString('base64')),
    decryptString: value => {
      const raw = Buffer.from(value).toString();
      if (!raw.startsWith('mock-encrypted:')) throw new Error('not encrypted');
      return Buffer.from(raw.slice('mock-encrypted:'.length), 'base64').toString();
    }
  };
}

test('vault encrypts records on disk and returns redacted list', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-vault-'));
  try {
    const file = path.join(dir, 'vault.enc');
    const vault = new PasswordVault(file, mockSafeStorage());
    const saved = vault.save({ origin: 'https://example.com/login', username: 'schnecke', password: 'secret-password' });
    assert.equal(saved.origin, 'https://example.com');
    assert.deepEqual(vault.list().map(x => x.username), ['schnecke']);
    assert.equal(vault.list()[0].password, undefined);
    assert.equal(vault.get(saved.id).password, 'secret-password');
    assert.equal(fs.readFileSync(file, 'utf8').includes('secret-password'), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('vault updates matching origin and username and removes entries', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-vault-'));
  try {
    const vault = new PasswordVault(path.join(dir, 'vault.enc'), mockSafeStorage());
    const first = vault.save({ origin: 'https://example.com/a', username: 'user', password: 'one' });
    const second = vault.save({ origin: 'https://example.com/b', username: 'user', password: 'two' });
    assert.equal(first.id, second.id);
    assert.equal(vault.get(first.id).password, 'two');
    assert.equal(vault.remove(first.id), true);
    assert.equal(vault.remove(first.id), false);
    assert.deepEqual(vault.list(), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('vault rejects unsafe protocols and empty credentials', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-vault-'));
  try {
    const vault = new PasswordVault(path.join(dir, 'vault.enc'), mockSafeStorage());
    assert.throws(() => vault.save({ origin: 'javascript:alert(1)', username: 'u', password: 'p' }));
    assert.throws(() => vault.save({ origin: 'https://example.com', username: '', password: 'p' }));
    assert.throws(() => vault.save({ origin: 'https://example.com', username: 'u', password: '' }));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

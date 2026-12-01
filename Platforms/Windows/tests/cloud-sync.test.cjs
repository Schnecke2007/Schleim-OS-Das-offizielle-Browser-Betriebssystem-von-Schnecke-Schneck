'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { encryptBackup, decryptBackup, createZip, readZip, BACKUP_FORMAT, BACKUP_ITERATIONS } = require('../cloud-sync.cjs');

test('cloud envelope matches Android PBKDF2/AES-GCM parameters and round-trips', () => {
  const plain = Buffer.from('Schleim Browser profile payload');
  const salt = Buffer.alloc(16, 7);
  const iv = Buffer.alloc(12, 9);
  const envelope = encryptBackup(plain, 'a-long-cloud-passphrase', { salt, iv });
  assert.equal(envelope.format, BACKUP_FORMAT);
  assert.equal(envelope.schemaVersion, 1);
  assert.equal(envelope.cipher, 'AES-256-GCM');
  assert.equal(envelope.kdf, 'PBKDF2WithHmacSHA256');
  assert.equal(envelope.iterations, BACKUP_ITERATIONS);
  const key = crypto.pbkdf2Sync('a-long-cloud-passphrase', salt, BACKUP_ITERATIONS, 32, 'sha256');
  const independent = crypto.createDecipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.from(envelope.ciphertext, 'base64');
  independent.setAuthTag(ciphertext.subarray(ciphertext.length - 16));
  const decoded = Buffer.concat([independent.update(ciphertext.subarray(0, -16)), independent.final()]);
  assert.deepEqual(decoded, plain);
  assert.deepEqual(decryptBackup(envelope, 'a-long-cloud-passphrase'), plain);
});

test('wrong cloud password and malformed envelopes are rejected', () => {
  const envelope = encryptBackup(Buffer.from('secret archive'), 'another-long-passphrase');
  assert.throws(() => decryptBackup(envelope, 'wrong-password'));
  assert.throws(() => decryptBackup({ ...envelope, kdf: 'unknown' }, 'another-long-passphrase'));
});

test('zip writer and reader preserve Android profile.json and Windows extension entries', () => {
  const source = [
    { name: 'profile.json', data: Buffer.from('{"format":"schleim-browser-profile","schemaVersion":1}') },
    { name: 'windows/extensions/sample/manifest.json', data: Buffer.from('{"manifest_version":3}') }
  ];
  const zip = createZip(source);
  const restored = readZip(zip);
  assert.deepEqual(restored.get('profile.json'), source[0].data);
  assert.deepEqual(restored.get('windows/extensions/sample/manifest.json'), source[1].data);
});

test('zip reader rejects traversal names and corrupted checksums', () => {
  const valid = createZip([{ name: 'profile.json', data: Buffer.from('{}') }]);
  const damaged = Buffer.from(valid);
  const dataOffset = 30 + Buffer.byteLength('profile.json');
  damaged[dataOffset] ^= 0xff;
  assert.throws(() => readZip(damaged), /Prüfsumme/);
  assert.throws(() => createZip([{ name: '../escape', data: Buffer.from('x') }]), /Dateiname/);
});

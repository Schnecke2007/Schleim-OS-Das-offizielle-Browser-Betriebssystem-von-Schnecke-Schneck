'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readExtensionManifest, copyExtensionDirectory, ExtensionManager } = require('../extension-manager.cjs');

test('extension manifest validation requires Chromium MV2 or MV3 metadata', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-ext-'));
  try {
    fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'Example Extension', version: '1.0.0' }));
    assert.equal(readExtensionManifest(root).manifestVersion, 3);
    fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify({ manifest_version: 4, name: 'Bad', version: '1' }));
    assert.throws(() => readExtensionManifest(root), /Manifest-Version/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('extension manager stores profile-local unpacked extensions and restores registry state', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-ext-manager-'));
  const source = path.join(root, 'source');
  const profile = path.join(root, 'profile');
  fs.mkdirSync(source);
  fs.writeFileSync(path.join(source, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'Demo', version: '1.2.3' }));
  fs.writeFileSync(path.join(source, 'worker.js'), 'self.addEventListener("install", () => {});');
  const loaded = new Map();
  const api = {
    getAllExtensions: () => [...loaded.values()],
    getExtension: id => loaded.get(id) || null,
    loadExtension: async folder => {
      const ext = { id: 'a'.repeat(32), name: 'Demo', version: '1.2.3', path: folder };
      loaded.set(ext.id, ext);
      return ext;
    },
    removeExtension: id => loaded.delete(id)
  };
  try {
    const manager = new ExtensionManager(profile);
    const list = await manager.installFromDirectory(source, api);
    assert.equal(list.length, 1);
    assert.equal(list[0].enabled, true);
    assert.equal((await manager.setEnabled(list[0].id, false, api))[0].enabled, false);
    assert.equal((await manager.setEnabled(list[0].id, true, api))[0].enabled, true);
    assert.equal((await manager.remove(list[0].id, api)).length, 0);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('extension ZIP import installs a packed Chromium extension after safe extraction', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-ext-zip-'));
  const profile = path.join(root, 'profile');
  const zipPath = path.join(root, 'demo-extension.zip');
  const { createZip } = require('../cloud-sync.cjs');
  const manifest = { manifest_version: 3, name: 'ZIP Demo', version: '2.0.0', permissions: ['storage'] };
  fs.writeFileSync(zipPath, createZip([
    { name: 'ZIP-Demo/manifest.json', data: Buffer.from(JSON.stringify(manifest)) },
    { name: 'ZIP-Demo/service-worker.js', data: Buffer.from('chrome.runtime.onInstalled.addListener(() => {});') }
  ]));
  const loaded = new Map();
  let nextId = 0;
  const api = {
    getAllExtensions: () => [...loaded.values()],
    getExtension: id => loaded.get(id) || null,
    loadExtension: async folder => {
      const extension = {
        id: (++nextId).toString(16).padStart(32, '0'),
        name: 'ZIP Demo',
        version: '2.0.0',
        path: folder
      };
      loaded.set(extension.id, extension);
      return extension;
    },
    removeExtension: id => loaded.delete(id)
  };
  try {
    const manager = new ExtensionManager(profile);
    const installed = await manager.installFromZipFile(zipPath, api);
    assert.equal(installed.length, 1);
    assert.equal(installed[0].name, 'ZIP Demo');
    assert.equal(installed[0].version, '2.0.0');
    assert.equal(installed[0].enabled, true);
    assert.ok(fs.existsSync(path.join(profile, 'extensions', installed[0].folder, 'manifest.json')));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('extension ZIP importer rejects invalid archives and unsafe paths', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-ext-zip-invalid-'));
  const { createZip } = require('../cloud-sync.cjs');
  const invalidPath = path.join(root, 'invalid.zip');
  fs.writeFileSync(invalidPath, Buffer.from('not a zip archive'));
  const manager = new ExtensionManager(path.join(root, 'profile'));
  const api = { getAllExtensions: () => [], getExtension: () => null, loadExtension: async () => ({ id: 'a'.repeat(32) }), removeExtension: () => {} };
  try {
    await assert.rejects(manager.installFromZipFile(invalidPath, api));
    assert.throws(() => createZip([{ name: '../outside.txt', data: Buffer.from('nope') }]), /Ungültiger Dateiname/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

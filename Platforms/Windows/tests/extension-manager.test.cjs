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

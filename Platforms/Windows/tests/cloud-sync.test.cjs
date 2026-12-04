'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { SchleimCloudSync, encryptBackup, decryptBackup, createZip, readZip, BACKUP_FORMAT, BACKUP_ITERATIONS } = require('../cloud-sync.cjs');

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
  const endOfCentralDirectory = damaged.length - 22;
  const centralDirectoryOffset = damaged.readUInt32LE(endOfCentralDirectory + 16);
  damaged[centralDirectoryOffset + 16] ^= 0xff; // Corrupt the stored CRC while keeping DEFLATE data intact.
  assert.throws(() => readZip(damaged), /Prüfsumme/);
  assert.throws(() => createZip([{ name: '../escape', data: Buffer.from('x') }]), /Dateiname/);
});

test('Windows restores Android profile-v1 archive fields and password entries', async () => {
  const passphrase = 'shared-cloud-passphrase-2026';
  const bookmarks = [{ id: 'android-bookmark', url: 'https://example.com/', title: 'Example', createdAt: '2026-11-30T12:00:00Z' }];
  const history = [{ url: 'https://example.org/', title: 'History', visitedAt: 1764504000000 }];
  const tabs = [{ url: 'https://example.net/', title: 'Restored tab' }];
  const profile = {
    format: 'schleim-browser-profile',
    schemaVersion: 1,
    exportedAt: '2026-11-30T12:00:00Z',
    ownerLogin: 'schnecke2007',
    preferences: {
      browser_bookmarks: JSON.stringify(bookmarks),
      browser_history: JSON.stringify(history),
      saved_open_tabs: JSON.stringify(tabs),
      saved_active_tab: 0,
      desktop_mode: false
    },
    passwords: [{ guid: 'android-guid', origin: 'https://example.com', formActionOrigin: '', httpRealm: '', username: 'user', password: 'secret' }],
    addons: []
  };
  const zip = createZip([{ name: 'profile.json', data: Buffer.from(JSON.stringify(profile), 'utf8') }]);
  const envelope = encryptBackup(zip, passphrase);
  const cloud = Object.create(SchleimCloudSync.prototype);
  cloud.getAccount = () => ({ login: 'schnecke2007' });
  cloud.getPassphrase = () => passphrase;
  cloud.downloadEnvelope = async () => envelope;
  const restored = await cloud.restoreBackup();
  assert.deepEqual(restored.browserData.bookmarks, bookmarks);
  assert.deepEqual(restored.browserData.history, history);
  assert.deepEqual(restored.browserData.tabs, tabs);
  assert.equal(restored.activeTabIndex, 0);
  assert.equal(restored.desktopMode, false);
  assert.equal(restored.passwords[0].guid, 'android-guid');
});

test('Windows backup writes Android-compatible profile preferences including active tab and desktop mode', async () => {
  const passphrase = 'shared-cloud-passphrase-2026';
  let uploaded;
  const cloud = Object.create(SchleimCloudSync.prototype);
  cloud.getAccount = () => ({ login: 'schnecke2007' });
  cloud.getPassphrase = () => passphrase;
  cloud.uploadEnvelope = async envelope => { uploaded = envelope; };
  const bookmarks = [{ id: 'b1', url: 'https://example.com/', title: 'Example' }];
  const history = [{ url: 'https://example.org/', title: 'History' }];
  const tabs = [{ url: 'https://example.net/', title: 'Tab 1' }, { url: 'https://example.edu/', title: 'Tab 2', active: true }];
  await cloud.createBackup({ browserData: { bookmarks, history, tabs, activeTabIndex: 1, desktopMode: false }, passwords: [], extensionEntries: [] });
  const archive = readZip(decryptBackup(uploaded, passphrase));
  const profile = JSON.parse(archive.get('profile.json').toString('utf8'));
  assert.equal(profile.format, 'schleim-browser-profile');
  assert.equal(profile.schemaVersion, 1);
  assert.equal(profile.preferences.saved_active_tab, 1);
  assert.equal(profile.preferences.desktop_mode, false);
  assert.deepEqual(JSON.parse(profile.preferences.browser_bookmarks), bookmarks);
  assert.deepEqual(JSON.parse(profile.preferences.browser_history), history);
  assert.deepEqual(JSON.parse(profile.preferences.saved_open_tabs), tabs);
});


test('Firefox profile backup uses its own encrypted file format and round-trips profile files', async () => {
  const passphrase = 'shared-cloud-passphrase-2026';
  const profileFiles = [
    { name: 'prefs.js', data: Buffer.from('user_pref("browser.startup.page", 1);') },
    { name: 'places.sqlite', data: Buffer.from('Firefox bookmarks and history') },
    { name: 'extensions/addon@example.xpi', data: Buffer.from('Firefox add-on package') },
    { name: 'storage/default/https+++example.com/ls/data.sqlite', data: Buffer.from('site storage') }
  ];
  let uploadedEnvelope;
  let uploadedPath;
  const cloud = Object.create(SchleimCloudSync.prototype);
  cloud.getAccount = () => ({ login: 'schnecke2007' });
  cloud.getPassphrase = () => passphrase;
  cloud.firefoxBackupPath = 'schleim-browser/firefox-profile-v1.enc';
  cloud.legacyFirefoxBackupPath = cloud.firefoxBackupPath;
  cloud.uploadEnvelope = async (envelope, backupPath) => {
    uploadedEnvelope = envelope;
    uploadedPath = backupPath;
  };
  const saved = await cloud.createFirefoxBackup(profileFiles);
  assert.equal(uploadedPath, 'schleim-browser/firefox-profile-v1.enc');
  assert.equal(saved.files, profileFiles.length);
  const zipped = decryptBackup(uploadedEnvelope, passphrase);
  const files = readZip(zipped);
  const metadata = JSON.parse(files.get('profile.json').toString('utf8'));
  assert.equal(metadata.format, 'schleim-browser-firefox-profile');
  assert.equal(metadata.ownerLogin, 'schnecke2007');
  assert.deepEqual(files.get('firefox-profile/places.sqlite'), profileFiles[1].data);

  cloud.downloadEnvelope = async (backupPath, legacyPath) => {
    assert.equal(backupPath, cloud.firefoxBackupPath);
    assert.equal(legacyPath, cloud.legacyFirefoxBackupPath);
    return uploadedEnvelope;
  };
  const restored = await cloud.restoreFirefoxBackup();
  assert.equal(restored.files, profileFiles.length);
  assert.deepEqual(restored.profileFiles.map(item => item.name).sort(), profileFiles.map(item => item.name).sort());
  assert.deepEqual(restored.profileFiles.find(item => item.name === 'prefs.js').data, profileFiles[0].data);
});

test('Firefox backup rejects traversal paths before cloud upload', async () => {
  const cloud = Object.create(SchleimCloudSync.prototype);
  cloud.getAccount = () => ({ login: 'schnecke2007' });
  cloud.getPassphrase = () => 'shared-cloud-passphrase-2026';
  cloud.firefoxBackupPath = 'schleim-browser/firefox-profile-v1.enc';
  cloud.uploadEnvelope = async () => { throw new Error('upload must not run'); };
  await assert.rejects(
    cloud.createFirefoxBackup([{ name: '../escape', data: Buffer.from('x') }]),
    /ungültigen oder zu großen Eintrag/
  );
});

test('VPN cloud backup uploads each profile and restore replaces matches without duplicating', async () => {
  const local = new Map([
    ['Home VPN', '[Interface]\nPrivateKey = local\n'],
  ]);
  const uploaded = [];
  const replaced = [];
  const imported = [];
  const vpnManager = {
    profileNames: () => [...local.keys()],
    exportProfile: name => local.get(name),
    importProfile: (name, config) => { local.set(name, config); imported.push(name); },
    replaceProfile: async (name, config) => { local.set(name, config); replaced.push(name); }
  };
  const cloud = Object.create(SchleimCloudSync.prototype);
  cloud.uploadEncryptedVpnProfile = async (name, config) => uploaded.push({ name, config });
  const result = await cloud.backupVpnProfiles(vpnManager);
  assert.equal(result.uploaded, 1);
  assert.equal(uploaded[0].name, 'Home VPN');
  cloud.listEncryptedVpnProfiles = async () => ['Home VPN', 'Work VPN'];
  cloud.downloadEncryptedVpnProfile = async name => name === 'Home VPN'
    ? '[Interface]\nPrivateKey = cloud-updated\n'
    : '[Interface]\nPrivateKey = work\n';
  const restored = await cloud.restoreVpnProfiles(vpnManager);
  assert.equal(restored.replaced, 1);
  assert.equal(restored.imported, 1);
  assert.deepEqual(replaced, ['Home VPN']);
  assert.deepEqual(imported, ['Work VPN']);
  assert.match(local.get('Home VPN'), /cloud-updated/);
  assert.match(local.get('Work VPN'), /PrivateKey = work/);
});

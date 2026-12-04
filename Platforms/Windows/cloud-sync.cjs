'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');

const BACKUP_PATH = 'schleim-browser/profile-v1.enc';
const FIREFOX_BACKUP_PATH = 'schleim-browser/firefox-profile-v1.enc';
const REPOSITORY_NAME = 'schleim-os-cloud';
const GITHUB_API = 'https://api.github.com';
const DEVICE_CODE_URL = 'https://github.com/login/device/code';
const TOKEN_URL = 'https://github.com/login/oauth/access_token';
const DEVICE_GRANT = 'urn:ietf:params:oauth:grant-type:device_code';
const GITHUB_APP_CLIENT_ID = 'Iv23lihfJBU95UVCrVt1';
const GITHUB_APP_SLUG = 'schleim-os-account';
const API_VERSION = '2022-11-28';
const USER_AGENT = 'Schleim-Browser-Windows';
const BACKUP_FORMAT = 'schleim-browser-encrypted-profile';
const BACKUP_KDF = 'PBKDF2WithHmacSHA256';
const BACKUP_ITERATIONS = 180000;
const MAX_BACKUP_BYTES = 45 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 5000;

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function encryptBackup(plain, passphrase, options = {}) {
  if (typeof passphrase !== 'string' || passphrase.length < 12) {
    throw new Error('Das Schleim-Cloud-Passwort muss mindestens 12 Zeichen lang sein.');
  }
  const salt = options.salt ? Buffer.from(options.salt) : crypto.randomBytes(16);
  const iv = options.iv ? Buffer.from(options.iv) : crypto.randomBytes(12);
  const iterations = options.iterations ?? BACKUP_ITERATIONS;
  if (salt.length !== 16 || iv.length !== 12 || !Number.isInteger(iterations) || iterations < 100000 || iterations > 500000) {
    throw new Error('Ungültige Parameter für die Cloud-Verschlüsselung.');
  }
  const key = crypto.pbkdf2Sync(passphrase, salt, iterations, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv, { authTagLength: 16 });
  const ciphertext = Buffer.concat([cipher.update(Buffer.from(plain)), cipher.final(), cipher.getAuthTag()]);
  return {
    format: BACKUP_FORMAT,
    schemaVersion: 1,
    cipher: 'AES-256-GCM',
    kdf: BACKUP_KDF,
    iterations,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    ciphertext: ciphertext.toString('base64')
  };
}

function decryptBackup(envelope, passphrase) {
  if (!envelope || envelope.format !== BACKUP_FORMAT || envelope.schemaVersion !== 1 ||
      envelope.cipher !== 'AES-256-GCM' || envelope.kdf !== BACKUP_KDF) {
    throw new Error('Die Cloud-Sicherung besitzt ein unbekanntes oder nicht unterstütztes Format.');
  }
  const iterations = Number(envelope.iterations);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 500000) {
    throw new Error('Ungültige Schlüsselableitung in der Cloud-Sicherung.');
  }
  const salt = Buffer.from(String(envelope.salt || ''), 'base64');
  const iv = Buffer.from(String(envelope.iv || ''), 'base64');
  const ciphertext = Buffer.from(String(envelope.ciphertext || ''), 'base64');
  if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16 || ciphertext.length > MAX_BACKUP_BYTES) {
    throw new Error('Die verschlüsselte Cloud-Sicherung ist beschädigt oder zu groß.');
  }
  const key = crypto.pbkdf2Sync(String(passphrase || ''), salt, iterations, 32, 'sha256');
  const tag = ciphertext.subarray(ciphertext.length - 16);
  const data = ciphertext.subarray(0, ciphertext.length - 16);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

function dosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

function createZip(entries) {
  if (!Array.isArray(entries) || entries.length > MAX_ZIP_ENTRIES) throw new Error('Zu viele Einträge im Browser-Backup.');
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const stamp = dosDateTime();
  for (const item of entries) {
    const name = String(item.name || '').replace(/\\/g, '/');
    if (!name || name.startsWith('/') || /^[A-Za-z]:/.test(name) || name.split('/').includes('..')) {
      throw new Error('Ungültiger Dateiname im Browser-Backup.');
    }
    const filename = Buffer.from(name, 'utf8');
    const data = Buffer.from(item.data || []);
    if (data.length > MAX_BACKUP_BYTES) throw new Error('Eine Backup-Datei ist zu groß.');
    const compressed = zlib.deflateRawSync(data, { level: 6 });
    const checksum = crc32(data);
    const local = Buffer.alloc(30 + filename.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(stamp.time, 10);
    local.writeUInt16LE(stamp.day, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(filename.length, 26);
    local.writeUInt16LE(0, 28);
    filename.copy(local, 30);
    localParts.push(local, compressed);

    const central = Buffer.alloc(46 + filename.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(0x0314, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(stamp.time, 12);
    central.writeUInt16LE(stamp.day, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(filename.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    filename.copy(central, 46);
    centralParts.push(central);
    offset += local.length + compressed.length;
  }
  const centralDirectory = Buffer.concat(centralParts);
  const localData = Buffer.concat(localParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(localData.length, 16);
  end.writeUInt16LE(0, 20);
  const result = Buffer.concat([localData, centralDirectory, end]);
  if (result.length > MAX_BACKUP_BYTES) throw new Error('Das Browser-Backup überschreitet 45 MB.');
  return result;
}

function readZip(buffer) {
  const input = Buffer.from(buffer);
  if (input.length > MAX_BACKUP_BYTES) throw new Error('Das Browser-Backup überschreitet 45 MB.');
  let eocd = -1;
  for (let i = input.length - 22; i >= Math.max(0, input.length - 65557); i -= 1) {
    if (input.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Die ZIP-Sicherung ist unvollständig.');
  const count = input.readUInt16LE(eocd + 10);
  const directoryOffset = input.readUInt32LE(eocd + 16);
  if (count > MAX_ZIP_ENTRIES || directoryOffset >= input.length) throw new Error('Ungültiges ZIP-Verzeichnis.');
  const files = new Map();
  let cursor = directoryOffset;
  let total = 0;
  for (let index = 0; index < count; index += 1) {
    if (cursor + 46 > input.length || input.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Ungültiger ZIP-Verzeichniseintrag.');
    }
    const flags = input.readUInt16LE(cursor + 8);
    const method = input.readUInt16LE(cursor + 10);
    const checksum = input.readUInt32LE(cursor + 16);
    const compressedSize = input.readUInt32LE(cursor + 20);
    const plainSize = input.readUInt32LE(cursor + 24);
    const nameLength = input.readUInt16LE(cursor + 28);
    const extraLength = input.readUInt16LE(cursor + 30);
    const commentLength = input.readUInt16LE(cursor + 32);
    const localOffset = input.readUInt32LE(cursor + 42);
    const name = input.subarray(cursor + 46, cursor + 46 + nameLength).toString('utf8');
    cursor += 46 + nameLength + extraLength + commentLength;
    if ((flags & 1) !== 0 || ![0, 8].includes(method)) throw new Error('Verschlüsselte oder unbekannte ZIP-Einträge werden nicht unterstützt.');
    if (!name || name.startsWith('/') || name.includes('\\') || /^[A-Za-z]:/.test(name) || name.split('/').includes('..')) {
      throw new Error('Die Sicherung enthält einen unsicheren Dateipfad.');
    }
    if (name.endsWith('/')) continue;
    total += plainSize;
    if (total > MAX_BACKUP_BYTES || plainSize > MAX_BACKUP_BYTES || localOffset + 30 > input.length) {
      throw new Error('Die entpackte Sicherung ist zu groß.');
    }
    if (input.readUInt32LE(localOffset) !== 0x04034b50) throw new Error('Ungültiger ZIP-Dateikopf.');
    const localNameLength = input.readUInt16LE(localOffset + 26);
    const localExtraLength = input.readUInt16LE(localOffset + 28);
    const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
    if (dataOffset + compressedSize > input.length) throw new Error('ZIP-Dateidaten sind abgeschnitten.');
    const compressed = input.subarray(dataOffset, dataOffset + compressedSize);
    const data = method === 0 ? Buffer.from(compressed) : zlib.inflateRawSync(compressed, { maxOutputLength: MAX_BACKUP_BYTES });
    if (data.length !== plainSize || crc32(data) !== checksum) throw new Error('ZIP-Prüfsumme stimmt nicht überein.');
    files.set(name, data);
  }
  return files;
}

class SchleimCloudSync {
  constructor({ profileDirectory, profileId = 'default', profileName = 'Standard', safeStorage, fetchImpl = globalThis.fetch }) {
    if (!profileDirectory) throw new Error('Profilverzeichnis fehlt.');
    this.profileDirectory = profileDirectory;
    this.profileId = String(profileId || 'default');
    this.profileName = String(profileName || 'Standard');
    this.profileSlug = this.profileName.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'profile';
    this.backupPath = this.profileName.toLowerCase() === 'standard'
      ? BACKUP_PATH
      : 'schleim-browser/profiles/' + this.profileSlug + '/profile-v1.enc';
    this.legacyBackupPath = this.profileName.toLowerCase() === 'standard'
      ? BACKUP_PATH
      : 'schleim-browser/profiles/' + this.profileId + '/profile-v1.enc';
    this.firefoxBackupPath = this.profileName.toLowerCase() === 'standard'
      ? FIREFOX_BACKUP_PATH
      : 'schleim-browser/profiles/' + this.profileSlug + '/firefox-profile-v1.enc';
    this.legacyFirefoxBackupPath = this.profileName.toLowerCase() === 'standard'
      ? FIREFOX_BACKUP_PATH
      : 'schleim-browser/profiles/' + this.profileId + '/firefox-profile-v1.enc';
    this.vpnServerDirectory = this.profileName.toLowerCase() === 'standard'
      ? 'schleim-browser/VPN/Server'
      : 'schleim-browser/profiles/' + this.profileSlug + '/VPN/Server';
    this.legacyVpnServerDirectory = this.profileName.toLowerCase() === 'standard'
      ? 'schleim-browser/VPN/Server'
      : 'schleim-browser/profiles/' + this.profileId + '/VPN/Server';
    this.safeStorage = safeStorage;
    this.fetch = fetchImpl;
    this.sessionFile = path.join(profileDirectory, 'schleim-cloud-session.enc');
    this.passphraseFile = path.join(profileDirectory, 'schleim-cloud-passphrase.enc');
    this.deviceCode = null;
  }

  _assertEncryption() {
    if (!this.safeStorage || !this.safeStorage.isEncryptionAvailable()) {
      throw new Error('Windows-Datenschutzspeicher ist nicht verfügbar. Cloud-Zugangsdaten werden nicht unverschlüsselt gespeichert.');
    }
  }

  _writeSecret(file, value) {
    this._assertEncryption();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const encrypted = this.safeStorage.encryptString(JSON.stringify(value));
    const temporary = file + '.tmp-' + crypto.randomUUID();
    try {
      fs.writeFileSync(temporary, encrypted, { mode: 0o600 });
      fs.renameSync(temporary, file);
    } finally {
      try { fs.rmSync(temporary, { force: true }); } catch {}
    }
  }

  _readSecret(file) {
    this._assertEncryption();
    try {
      return JSON.parse(this.safeStorage.decryptString(fs.readFileSync(file)));
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw new Error('Gesicherte Schleim-Cloud-Zugangsdaten können nicht gelesen werden.');
    }
  }

  getAccount() {
    const session = this._readSecret(this.sessionFile);
    if (!session) return null;
    return {
      login: session.login,
      name: session.name,
      email: session.email,
      repository: session.repository,
      repositoryUrl: session.repositoryUrl,
      lastBackupAt: session.lastBackupAt || ''
    };
  }

  hasPassphrase() {
    return Boolean(this._readSecret(this.passphraseFile)?.value);
  }

  setPassphrase(value) {
    if (typeof value !== 'string' || value.length < 12 || value.length > 1024) {
      throw new Error('Das Cloud-Passwort muss mindestens 12 Zeichen lang sein.');
    }
    this._writeSecret(this.passphraseFile, { value });
  }

  getPassphrase() {
    return this._readSecret(this.passphraseFile)?.value || null;
  }

  async _oauthPost(url, values) {
    const body = new URLSearchParams(values);
    const response = await this.fetch(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': USER_AGENT },
      body,
      signal: AbortSignal.timeout(20000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error_description || data.message || 'GitHub-Anmeldung fehlgeschlagen.');
    return data;
  }

  async beginDeviceFlow() {
    const data = await this._oauthPost(DEVICE_CODE_URL, { client_id: GITHUB_APP_CLIENT_ID, scope: 'offline_access' });
    if (!data.device_code || !data.user_code) throw new Error(data.error_description || 'GitHub-Geräteanmeldung konnte nicht gestartet werden.');
    this.deviceCode = {
      deviceCode: data.device_code,
      userCode: data.user_code,
      verificationUri: data.verification_uri || 'https://github.com/login/device',
      intervalSeconds: Math.max(5, Number(data.interval) || 5),
      expiresAt: Date.now() + Math.max(60, Number(data.expires_in) || 900) * 1000
    };
    return {
      userCode: this.deviceCode.userCode,
      verificationUri: this.deviceCode.verificationUri,
      intervalSeconds: this.deviceCode.intervalSeconds,
      expiresAt: this.deviceCode.expiresAt
    };
  }

  async pollDeviceFlow() {
    const flow = this.deviceCode;
    if (!flow || Date.now() >= flow.expiresAt) {
      this.deviceCode = null;
      throw new Error('Der GitHub-Gerätecode ist abgelaufen. Bitte starte die Anmeldung erneut.');
    }
    const data = await this._oauthPost(TOKEN_URL, {
      client_id: GITHUB_APP_CLIENT_ID,
      device_code: flow.deviceCode,
      grant_type: DEVICE_GRANT
    });
    if (data.error === 'authorization_pending') return { pending: true, intervalSeconds: flow.intervalSeconds };
    if (data.error === 'slow_down') {
      flow.intervalSeconds += 5;
      return { pending: true, intervalSeconds: flow.intervalSeconds };
    }
    if (data.error) throw new Error(data.error_description || 'GitHub-Anmeldung fehlgeschlagen.');
    if (!data.access_token) throw new Error('GitHub hat kein Zugriffstoken zurückgegeben.');
    const account = await this.completeLogin(data);
    this.deviceCode = null;
    return { pending: false, account };
  }

  async _request(pathname, { method = 'GET', body, accept = 'application/vnd.github+json' } = {}) {
    const session = this._readSecret(this.sessionFile);
    if (!session) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    await this._refreshIfNeeded(session);
    const response = await this.fetch(GITHUB_API + pathname, {
      method,
      headers: {
        Accept: accept,
        Authorization: 'Bearer ' + session.accessToken,
        'X-GitHub-Api-Version': API_VERSION,
        'User-Agent': USER_AGENT,
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(60000)
    });
    if (!response.ok) {
      const message = await response.text().catch(() => '');
      const error = new Error('GitHub API HTTP ' + response.status + ': ' + message.slice(0, 250));
      error.status = response.status;
      throw error;
    }
    return { response, session };
  }

  async _json(pathname, options) {
    const { response, session } = await this._request(pathname, options);
    const data = await response.json().catch(() => ({}));
    return { data, session };
  }

  async _refreshIfNeeded(session) {
    if (!session.expiresAt || session.expiresAt > Date.now() + 60000) return;
    if (!session.refreshToken || session.refreshExpiresAt < Date.now() + 60000) {
      try { fs.rmSync(this.sessionFile, { force: true }); } catch {}
      throw new Error('Die GitHub-Anmeldung ist abgelaufen. Bitte verbinde dein Schleim-Konto erneut.');
    }
    const token = await this._oauthPost(TOKEN_URL, {
      client_id: GITHUB_APP_CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: session.refreshToken
    });
    if (!token.access_token) throw new Error('GitHub-Token konnte nicht erneuert werden.');
    session.accessToken = token.access_token;
    session.refreshToken = token.refresh_token || session.refreshToken;
    session.expiresAt = Date.now() + (Number(token.expires_in) || 28800) * 1000;
    session.refreshExpiresAt = Date.now() + (Number(token.refresh_token_expires_in) || 15897600) * 1000;
    this._writeSecret(this.sessionFile, session);
  }

  async completeLogin(tokenResponse) {
    const accessToken = String(tokenResponse.access_token || '');
    if (!accessToken) throw new Error('GitHub hat kein Zugriffstoken zurückgegeben.');
    const session = {
      accessToken,
      refreshToken: String(tokenResponse.refresh_token || ''),
      expiresAt: Date.now() + (Number(tokenResponse.expires_in) || 28800) * 1000,
      refreshExpiresAt: Date.now() + (Number(tokenResponse.refresh_token_expires_in) || 0) * 1000
    };
    const user = (await this._oauthApi(session, '/user')).data;
    const emails = (await this._oauthApi(session, '/user/emails?per_page=100')).data;
    const verifiedEmail = Array.isArray(emails) ? emails.find(item => item.primary && item.verified)?.email : null;
    if (!user.login || !user.id || !verifiedEmail) {
      throw new Error('Dein GitHub-Konto benötigt eine verifizierte primäre E-Mail-Adresse.');
    }
    const installations = (await this._oauthApi(session, '/user/installations?per_page=100')).data?.installations || [];
    if (!installations.some(item => item.app_slug === GITHUB_APP_SLUG)) {
      throw new Error('Installiere zuerst die GitHub-App „Schleim OS Account“ und starte die Anmeldung erneut.');
    }
    let repo;
    try {
      repo = (await this._oauthApi(session, '/repos/' + encodeURIComponent(user.login) + '/' + REPOSITORY_NAME)).data;
    } catch (error) {
      if (error.status !== 404) throw error;
      repo = (await this._oauthApi(session, '/user/repos', {
        method: 'POST',
        body: {
          name: REPOSITORY_NAME,
          description: 'Private Schleim OS cloud repository for personal settings and encrypted browser profile backups.',
          private: true,
          auto_init: true,
          has_issues: false,
          has_projects: false,
          has_wiki: false
        }
      })).data;
    }
    if (!repo.private || Number(repo.owner?.id) !== Number(user.id)) {
      throw new Error('Das Schleim-Cloud-Repository muss privat sein und deinem angemeldeten GitHub-Konto gehören.');
    }
    Object.assign(session, {
      userId: Number(user.id),
      login: user.login,
      name: user.name || user.login,
      email: verifiedEmail,
      repository: repo.full_name,
      repositoryUrl: repo.html_url,
      defaultBranch: repo.default_branch || 'main',
      lastBackupAt: ''
    });
    this._writeSecret(this.sessionFile, session);
    return this.getAccount();
  }

  async _oauthApi(session, pathname, { method = 'GET', body } = {}) {
    await this._refreshIfNeeded(session);
    const response = await this.fetch(GITHUB_API + pathname, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + session.accessToken,
        'X-GitHub-Api-Version': API_VERSION,
        'User-Agent': USER_AGENT,
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(30000)
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    if (!response.ok) {
      const error = new Error('GitHub API HTTP ' + response.status + ': ' + (data.message || 'Request failed.'));
      error.status = response.status;
      throw error;
    }
    return { data, response };
  }

  async _verifyPrivateRepository(session) {
    if (!String(session.repository || '').startsWith(session.login + '/')) {
      throw new Error('Das Backup-Repository gehört nicht zum angemeldeten GitHub-Konto.');
    }
    const { data } = await this._oauthApi(session, '/repos/' + session.repository);
    if (!data.private || Number(data.owner?.id) !== Number(session.userId)) {
      throw new Error('Das Cloud-Repository ist nicht privat oder gehört nicht mehr zum angemeldeten Konto. Die Synchronisierung wurde gestoppt.');
    }
  }

  async _contentsSha(session, filePath) {
    try {
      const { data } = await this._oauthApi(session, '/repos/' + session.repository + '/contents/' + filePath + '?ref=' + encodeURIComponent(session.defaultBranch));
      return data.sha || null;
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }

  async uploadEnvelope(envelope, backupPath = this.backupPath) {
    const targetPath = String(backupPath || '');
    if (!targetPath.startsWith('schleim-browser/') || targetPath.includes('..')) {
      throw new Error('Ungültiger Schleim-Cloud-Backup-Pfad.');
    }
    const session = this._readSecret(this.sessionFile);
    if (!session) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    await this._refreshIfNeeded(session);
    await this._verifyPrivateRepository(session);
    const existingSha = await this._contentsSha(session, targetPath);
    const body = {
      message: targetPath === this.firefoxBackupPath
        ? 'Update encrypted Schleim Firefox profile backup'
        : 'Update encrypted Schleim Browser profile backup',
      content: Buffer.from(JSON.stringify(envelope, null, 2) + '\n', 'utf8').toString('base64'),
      branch: session.defaultBranch || 'main',
      ...(existingSha ? { sha: existingSha } : {})
    };
    await this._oauthApi(session, '/repos/' + session.repository + '/contents/' + targetPath, { method: 'PUT', body });
    session.lastBackupAt = new Date().toISOString();
    this._writeSecret(this.sessionFile, session);
    return session.lastBackupAt;
  }

  async downloadEnvelope(backupPath = this.backupPath, legacyBackupPath = this.legacyBackupPath) {
    const session = this._readSecret(this.sessionFile);
    if (!session) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    await this._refreshIfNeeded(session);
    await this._verifyPrivateRepository(session);
    const targetPath = String(backupPath || '');
    if (!targetPath.startsWith('schleim-browser/') || targetPath.includes('..')) {
      throw new Error('Ungültiger Schleim-Cloud-Backup-Pfad.');
    }
    const candidates = [...new Set([targetPath, legacyBackupPath].filter(Boolean))];
    for (const candidate of candidates) {
      const pathname = '/repos/' + session.repository + '/contents/' + candidate + '?ref=' + encodeURIComponent(session.defaultBranch);
      try {
        const { response } = await this._request(pathname, { accept: 'application/vnd.github.raw+json' });
        const raw = await response.text();
        let parsed;
        try { parsed = JSON.parse(raw); }
        catch { throw new Error('Die Cloud-Sicherung ist keine gültige JSON-Verschlüsselungshülle.'); }
        // GitHub may return either the raw file (Android's preferred path) or
        // a Contents API JSON wrapper depending on the negotiated media type.
        // Normalize both representations to the exact Android envelope.
        if (parsed?.format === BACKUP_FORMAT) return parsed;
        if (parsed?.encoding === 'base64' && typeof parsed.content === 'string') {
          try {
            const envelope = JSON.parse(Buffer.from(parsed.content.replace(/\\s/g, ''), 'base64').toString('utf8'));
            if (envelope?.format === BACKUP_FORMAT) return envelope;
          } catch {}
        }
        throw new Error('Die Cloud-Datei wurde gefunden, enthält aber keine Android-kompatible AES-256-GCM-Verschlüsselungshülle.');
      } catch (error) {
        if (error.status === 404) continue;
        throw error;
      }
    }
    throw new Error(
      'Keine verschlüsselte Browsersicherung unter "' + targetPath + '" gefunden. ' +
      'Die Schleim-OS-Startseiten-Sicherung "schleim-os-backup.json" ist eine separate Datei.'
    );
  }

  _vpnProfileFileName(profileName) {
    const name = String(profileName || '');
    if (!name || name.length > 80 || /[\/\\\x00-\x1f]/.test(name)) {
      throw new Error('Der VPN-Profilname ist ungültig.');
    }
    return Buffer.from(name, 'utf8').toString('base64url') + '.conf.enc';
  }

  async listEncryptedVpnProfiles() {
    const session = this._readSecret(this.sessionFile);
    if (!session) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    await this._refreshIfNeeded(session);
    await this._verifyPrivateRepository(session);
    const names = new Set();
    for (const directory of [...new Set([this.vpnServerDirectory, this.legacyVpnServerDirectory])]) {
      let entries;
      try {
        ({ data: entries } = await this._oauthApi(
          session,
          '/repos/' + session.repository + '/contents/' + directory + '?ref=' + encodeURIComponent(session.defaultBranch)
        ));
      } catch (error) {
        if (error.status === 404) continue;
        throw error;
      }
      for (const item of Array.isArray(entries) ? entries : []) {
        if (item.type !== 'file' || !String(item.name || '').endsWith('.conf.enc')) continue;
        const encoded = String(item.name).slice(0, -'.conf.enc'.length);
        try {
          const name = Buffer.from(encoded, 'base64url').toString('utf8');
          if (name && name.length <= 80 && !/[\/\\\x00-\x1f]/.test(name)) names.add(name);
        } catch {}
      }
    }
    return [...names].sort((a, b) => a.localeCompare(b, 'de'));
  }

  async uploadEncryptedVpnProfile(profileName, configText) {
    const config = String(configText || '');
    if (!config || Buffer.byteLength(config, 'utf8') > 256 * 1024) {
      throw new Error('WireGuard-Konfiguration ist leer oder überschreitet 256 KB.');
    }
    const passphrase = this.getPassphrase();
    if (!passphrase) throw new Error('Lege zuerst dein Schleim-Cloud-Passwort fest.');
    const session = this._readSecret(this.sessionFile);
    if (!session) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    await this._refreshIfNeeded(session);
    await this._verifyPrivateRepository(session);
    const pathName = this.vpnServerDirectory + '/' + this._vpnProfileFileName(profileName);
    const existingSha = await this._contentsSha(session, pathName);
    const envelope = encryptBackup(Buffer.from(config, 'utf8'), passphrase);
    const body = {
      message: 'Update encrypted Schleim VPN profile',
      content: Buffer.from(JSON.stringify(envelope, null, 2) + '\n', 'utf8').toString('base64'),
      branch: session.defaultBranch || 'main',
      ...(existingSha ? { sha: existingSha } : {})
    };
    await this._oauthApi(session, '/repos/' + session.repository + '/contents/' + pathName, { method: 'PUT', body });
  }

  async downloadEncryptedVpnProfile(profileName) {
    const passphrase = this.getPassphrase();
    if (!passphrase) throw new Error('Lege zuerst dein Schleim-Cloud-Passwort fest.');
    const session = this._readSecret(this.sessionFile);
    if (!session) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    await this._refreshIfNeeded(session);
    await this._verifyPrivateRepository(session);
    const filename = this._vpnProfileFileName(profileName);
    let responseData = null;
    for (const directory of [...new Set([this.vpnServerDirectory, this.legacyVpnServerDirectory])]) {
      try {
        ({ data: responseData } = await this._oauthApi(
          session,
          '/repos/' + session.repository + '/contents/' + directory + '/' + filename + '?ref=' + encodeURIComponent(session.defaultBranch)
        ));
        if (responseData) break;
      } catch (error) {
        if (error.status === 404) continue;
        throw error;
      }
    }
    const encoded = String(responseData?.content || '').replace(/\s/g, '');
    if (!encoded) throw new Error('Die verschlüsselte VPN-Datei enthält keine Daten.');
    let envelope;
    try { envelope = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8')); }
    catch { throw new Error('Die VPN-Datei enthält keine gültige Verschlüsselungshülle.'); }
    let plain;
    try { plain = decryptBackup(envelope, passphrase); }
    catch (error) { throw new Error('Schleim-Cloud-Passwort falsch oder VPN-Profil beschädigt.'); }
    if (!plain.length || plain.length > 256 * 1024) throw new Error('Das VPN-Profil ist leer oder zu groß.');
    return plain.toString('utf8');
  }

  async syncVpnProfiles(vpnManager) {
    if (!vpnManager || typeof vpnManager.profileNames !== 'function' ||
        typeof vpnManager.exportProfile !== 'function' || typeof vpnManager.importProfile !== 'function') {
      throw new Error('Der lokale WireGuard-Profilmanager ist nicht verfügbar.');
    }
    const localNames = vpnManager.profileNames();
    const remoteNames = await this.listEncryptedVpnProfiles();
    const remoteSet = new Set(remoteNames);
    let downloaded = 0;
    let uploaded = 0;
    let conflicts = 0;
    for (const name of remoteNames) {
      const remoteConfig = await this.downloadEncryptedVpnProfile(name);
      if (localNames.includes(name)) {
        const localConfig = vpnManager.exportProfile(name);
        if (localConfig.trimEnd() !== remoteConfig.trimEnd()) conflicts += 1;
      } else {
        vpnManager.importProfile(name, remoteConfig);
        downloaded += 1;
      }
    }
    for (const name of localNames) {
      if (!remoteSet.has(name)) {
        vpnManager.exportProfile(name);
        await this.uploadEncryptedVpnProfile(name, vpnManager.exportProfile(name));
        uploaded += 1;
      }
    }
    return { downloaded, uploaded, conflicts };
  }

  async backupVpnProfiles(vpnManager) {
    if (!vpnManager || typeof vpnManager.profileNames !== 'function' ||
        typeof vpnManager.exportProfile !== 'function') {
      throw new Error('Der lokale WireGuard-Profilmanager ist nicht verfügbar.');
    }
    const names = vpnManager.profileNames();
    let uploaded = 0;
    for (const name of names) {
      await this.uploadEncryptedVpnProfile(name, vpnManager.exportProfile(name));
      uploaded += 1;
    }
    return { uploaded };
  }

  async restoreVpnProfiles(vpnManager) {
    if (!vpnManager || typeof vpnManager.profileNames !== 'function' ||
        typeof vpnManager.importProfile !== 'function' || typeof vpnManager.replaceProfile !== 'function') {
      throw new Error('Der lokale WireGuard-Profilmanager ist nicht verfügbar.');
    }
    const existing = new Set(vpnManager.profileNames().map(name => name.toLowerCase()));
    const names = await this.listEncryptedVpnProfiles();
    let imported = 0;
    let replaced = 0;
    for (const name of names) {
      const config = await this.downloadEncryptedVpnProfile(name);
      if (existing.has(name.toLowerCase())) {
        await vpnManager.replaceProfile(name, config);
        replaced += 1;
      } else {
        vpnManager.importProfile(name, config);
        imported += 1;
      }
    }
    return { imported, replaced };
  }

  async createFirefoxBackup(profileFiles) {
    const account = this.getAccount();
    if (!account) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    const passphrase = this.getPassphrase();
    if (!passphrase) throw new Error('Lege zuerst ein Schleim-Cloud-Passwort fest.');
    if (!Array.isArray(profileFiles) || !profileFiles.length || profileFiles.length > 12000) {
      throw new Error('Das Firefox-Profil enthält keine gültigen Sicherungsdateien.');
    }
    const entries = [{
      name: 'profile.json',
      data: Buffer.from(JSON.stringify({
        format: 'schleim-browser-firefox-profile',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        ownerLogin: account.login,
        fileCount: profileFiles.length
      }, null, 2) + '\n', 'utf8')
    }];
    let totalBytes = 0;
    for (const item of profileFiles) {
      const name = String(item?.name || '');
      const data = Buffer.isBuffer(item?.data) ? item.data : Buffer.from(item?.data || []);
      if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').includes('..') ||
          /^[A-Za-z]:/.test(name) || data.length > MAX_BACKUP_BYTES || totalBytes + data.length > MAX_BACKUP_BYTES) {
        throw new Error('Das Firefox-Profil enthält einen ungültigen oder zu großen Eintrag.');
      }
      totalBytes += data.length;
      entries.push({ name: 'firefox-profile/' + name, data });
    }
    const zipped = createZip(entries);
    const envelope = encryptBackup(zipped, passphrase);
    await this.uploadEnvelope(envelope, this.firefoxBackupPath);
    return {
      lastBackupAt: this.getAccount()?.lastBackupAt || new Date().toISOString(),
      bytes: zipped.length,
      files: profileFiles.length
    };
  }

  async restoreFirefoxBackup() {
    const account = this.getAccount();
    if (!account) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    const passphrase = this.getPassphrase();
    if (!passphrase) throw new Error('Lege zuerst ein Schleim-Cloud-Passwort fest.');
    const envelope = await this.downloadEnvelope(this.firefoxBackupPath, this.legacyFirefoxBackupPath);
    const files = readZip(decryptBackup(envelope, passphrase));
    const profileBytes = files.get('profile.json');
    if (!profileBytes) throw new Error('Die Firefox-Cloud-Sicherung enthält keine Profildaten.');
    let profile;
    try { profile = JSON.parse(profileBytes.toString('utf8')); }
    catch { throw new Error('Die Firefox-Profildaten in der Sicherung sind ungültig.'); }
    if (profile.format !== 'schleim-browser-firefox-profile' || profile.schemaVersion !== 1) {
      throw new Error('Das Firefox-Backup hat ein unbekanntes Format.');
    }
    if (!account.login || profile.ownerLogin !== account.login) {
      throw new Error('Die Firefox-Sicherung gehört nicht zum aktuell angemeldeten GitHub-Konto.');
    }
    const profileFiles = [];
    let totalBytes = 0;
    for (const [name, data] of files) {
      if (!name.startsWith('firefox-profile/') || name.endsWith('/')) continue;
      const relative = name.slice('firefox-profile/'.length);
      if (!relative || relative.startsWith('/') || relative.includes('\\') ||
          relative.split('/').includes('..') || /^[A-Za-z]:/.test(relative)) {
        throw new Error('Die Firefox-Sicherung enthält einen unsicheren Dateipfad.');
      }
      totalBytes += data.length;
      if (totalBytes > MAX_BACKUP_BYTES) throw new Error('Die Firefox-Sicherung ist zu groß.');
      profileFiles.push({ name: relative, data });
    }
    if (!profileFiles.some(item => item.name === 'prefs.js')) {
      throw new Error('Die Firefox-Sicherung ist unvollständig (prefs.js fehlt).');
    }
    return { profileFiles, exportedAt: profile.exportedAt || '', files: profileFiles.length, bytes: totalBytes };
  }

  async createBackup({ browserData, passwords, extensionEntries = [] }) {
    const account = this.getAccount();
    if (!account) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    const passphrase = this.getPassphrase();
    if (!passphrase) throw new Error('Lege zuerst ein Schleim-Cloud-Passwort fest.');
    const data = browserData || { bookmarks: [], history: [], tabs: [] };
    const preferences = {
      browser_bookmarks: JSON.stringify(Array.isArray(data.bookmarks) ? data.bookmarks : []),
      browser_history: JSON.stringify(Array.isArray(data.history) ? data.history : []),
      saved_open_tabs: JSON.stringify(Array.isArray(data.tabs) ? data.tabs : []),
      saved_active_tab: Number.isInteger(data.activeTabIndex) ? Math.max(0, data.activeTabIndex) : Math.max(0, (Array.isArray(data.tabs) ? data.tabs.findIndex(item => item?.active) : -1)),
      desktop_mode: data.desktopMode !== false
    };
    const profile = {
      format: 'schleim-browser-profile',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      ownerLogin: account.login,
      preferences,
      passwords: Array.isArray(passwords) ? passwords.map(item => ({ ...item, guid: item.guid || item.id || '', formActionOrigin: item.formActionOrigin || '', httpRealm: item.httpRealm || '' })) : [],
      addons: [],
      windowsExtensions: Array.isArray(extensionEntries) ? extensionEntries.map(({ id, name, version, enabled, folder }) => ({
        id, name, version, enabled: enabled !== false, folder
      })) : []
    };
    const entries = [{ name: 'profile.json', data: Buffer.from(JSON.stringify(profile, null, 2) + '\n', 'utf8') }];
    for (const item of extensionEntries) {
      if (!item || typeof item.archiveName !== 'string' || !Buffer.isBuffer(item.data)) continue;
      entries.push({ name: item.archiveName, data: item.data });
    }
    const zipped = createZip(entries);
    const envelope = encryptBackup(zipped, passphrase);
    await this.uploadEnvelope(envelope);
    return { lastBackupAt: this.getAccount()?.lastBackupAt || new Date().toISOString(), bytes: zipped.length };
  }

  async restoreBackup() {
    const account = this.getAccount();
    if (!account) throw new Error('Bitte verbinde zuerst dein Schleim-Konto.');
    const passphrase = this.getPassphrase();
    if (!passphrase) throw new Error('Lege zuerst dein Schleim-Cloud-Passwort fest.');
    const envelope = await this.downloadEnvelope();
    const zipped = decryptBackup(envelope, passphrase);
    const files = readZip(zipped);
    const profileBytes = files.get('profile.json');
    if (!profileBytes) throw new Error('Die Cloud-Sicherung enthält keine Profildaten.');
    let profile;
    try { profile = JSON.parse(profileBytes.toString('utf8')); } catch { throw new Error('Die Profildaten in der Sicherung sind ungültig.'); }
    if (profile.format !== 'schleim-browser-profile' || profile.schemaVersion !== 1) {
      throw new Error('Das Browser-Backup hat ein unbekanntes Format.');
    }
    if (!account.login || profile.ownerLogin !== account.login) {
      throw new Error('Die Sicherung gehört nicht zum aktuell angemeldeten GitHub-Konto.');
    }
    const preferences = profile.preferences && typeof profile.preferences === 'object' ? profile.preferences : {};
    const parseArray = key => {
      try { const value = JSON.parse(preferences[key] || '[]'); return Array.isArray(value) ? value : []; }
      catch { return []; }
    };
    const extensionFiles = [];
    for (const [name, data] of files) {
      if (name.startsWith('windows/extensions/') && !name.endsWith('/') && name !== 'windows/extensions/registry.json') {
        extensionFiles.push({ name, data });
      }
    }
    return {
      browserData: {
        bookmarks: parseArray('browser_bookmarks'),
        history: parseArray('browser_history'),
        tabs: parseArray('saved_open_tabs')
      },
      activeTabIndex: Number.isInteger(preferences.saved_active_tab) ? preferences.saved_active_tab : Math.max(0, Number(preferences.saved_active_tab) || 0),
      desktopMode: preferences.desktop_mode !== false,
      passwords: Array.isArray(profile.passwords) ? profile.passwords : [],
      hasWindowsExtensions: Array.isArray(profile.windowsExtensions),
      windowsExtensions: Array.isArray(profile.windowsExtensions) ? profile.windowsExtensions : [],
      extensionFiles,
      exportedAt: profile.exportedAt || ''
    };
  }

  signOut() {
    try { fs.rmSync(this.sessionFile, { force: true }); } catch {}
    this.deviceCode = null;
  }
}

async function collectExtensionFiles(directory, relativePrefix, output = []) {
  if (!fs.existsSync(directory)) return output;
  const entries = await fs.promises.readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    const relative = relativePrefix + '/' + entry.name;
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) await collectExtensionFiles(fullPath, relative, output);
    else if (entry.isFile()) {
      const stat = await fs.promises.stat(fullPath);
      if (stat.size > MAX_BACKUP_BYTES || output.reduce((sum, item) => sum + item.data.length, 0) + stat.size > MAX_BACKUP_BYTES) {
        throw new Error('Die installierten Erweiterungen überschreiten die 45-MB-Grenze der Cloud-Sicherung.');
      }
      output.push({ name: relative, data: await fs.promises.readFile(fullPath) });
    }
  }
  return output;
}

module.exports = {
  SchleimCloudSync,
  encryptBackup,
  decryptBackup,
  createZip,
  readZip,
  crc32,
  collectExtensionFiles,
  BACKUP_PATH,
  BACKUP_FORMAT,
  BACKUP_ITERATIONS,
  MAX_BACKUP_BYTES
};

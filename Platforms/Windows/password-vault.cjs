'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

class PasswordVault {
  constructor(filePath, safeStorage) {
    this.filePath = filePath;
    this.safeStorage = safeStorage;
  }

  _assertEncryption() {
    if (!this.safeStorage || !this.safeStorage.isEncryptionAvailable()) {
      throw new Error('Windows-Datenschutzspeicher ist nicht verfügbar. Passwörter werden nicht unverschlüsselt gespeichert.');
    }
  }

  _read() {
    this._assertEncryption();
    try {
      const encrypted = fs.readFileSync(this.filePath);
      const json = this.safeStorage.decryptString(encrypted);
      const value = JSON.parse(json);
      return Array.isArray(value) ? value : [];
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw new Error('Der verschlüsselte Passwortspeicher kann nicht gelesen werden.');
    }
  }

  _write(entries) {
    this._assertEncryption();
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const encrypted = this.safeStorage.encryptString(JSON.stringify(entries));
    const temp = this.filePath + '.tmp-' + crypto.randomUUID();
    try {
      fs.writeFileSync(temp, encrypted, { mode: 0o600 });
      fs.renameSync(temp, this.filePath);
    } finally {
      try { fs.rmSync(temp, { force: true }); } catch {}
    }
  }

  list() {
    return this._read()
      .map(({ id, origin, username, createdAt, updatedAt }) => ({ id, origin, username, createdAt, updatedAt }))
      .sort((a, b) => a.origin.localeCompare(b.origin));
  }

  get(id) {
    const entry = this._read().find(item => item.id === String(id));
    if (!entry) throw new Error('Gespeicherter Login wurde nicht gefunden.');
    return { id: entry.id, origin: entry.origin, username: entry.username, password: entry.password };
  }

  save({ origin, username, password, id }) {
    const url = new URL(String(origin || ''));
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      throw new Error('Nur gültige HTTP- oder HTTPS-Webseiten können gespeichert werden.');
    }
    const normalizedOrigin = url.origin;
    const cleanUser = String(username || '').trim().slice(0, 512);
    const secret = String(password || '');
    if (!cleanUser) throw new Error('Benutzername darf nicht leer sein.');
    if (!secret || secret.length > 4096) throw new Error('Passwort ist leer oder zu lang.');
    const entries = this._read();
    const now = new Date().toISOString();
    let entry = id ? entries.find(item => item.id === String(id)) : entries.find(item => item.origin === normalizedOrigin && item.username === cleanUser);
    if (entry) {
      entry.origin = normalizedOrigin;
      entry.username = cleanUser;
      entry.password = secret;
      entry.updatedAt = now;
    } else {
      if (entries.length >= 500) throw new Error('Der Passwortspeicher ist voll (maximal 500 Einträge).');
      entry = { id: crypto.randomUUID(), origin: normalizedOrigin, username: cleanUser, password: secret, createdAt: now, updatedAt: now };
      entries.push(entry);
    }
    this._write(entries);
    return { id: entry.id, origin: entry.origin, username: entry.username, createdAt: entry.createdAt, updatedAt: entry.updatedAt };
  }

  exportAll() {
    return this._read().map(item => ({ ...item }));
  }

  replaceAll(entries) {
    if (!Array.isArray(entries) || entries.length > 500) {
      throw new Error('Das Cloud-Backup enthält zu viele Passwort-Einträge.');
    }
    const normalized = [];
    const seen = new Set();
    for (const item of entries) {
      if (!item || typeof item !== 'object') continue;
      const originValue = item.origin || item.url || '';
      let url;
      try { url = new URL(String(originValue)); } catch { continue; }
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) continue;
      const username = String(item.username || item.user || '').trim().slice(0, 512);
      const password = String(item.password || '');
      if (!username || !password || password.length > 4096) continue;
      const origin = url.origin;
      const id = String(item.id || item.guid || crypto.randomUUID()).slice(0, 128);
      const key = origin + '|' + username;
      if (seen.has(key)) continue;
      seen.add(key);
      normalized.push({
        id,
        origin,
        username,
        password,
        formActionOrigin: String(item.formActionOrigin || item.form_action_origin || ''),
        httpRealm: String(item.httpRealm || item.http_realm || ''),
        createdAt: String(item.createdAt || item.created_at || new Date().toISOString()),
        updatedAt: String(item.updatedAt || item.updated_at || new Date().toISOString())
      });
    }
    this._write(normalized);
    return this.list();
  }

  remove(id) {
    const entries = this._read();
    const next = entries.filter(item => item.id !== String(id));
    if (next.length === entries.length) return false;
    this._write(next);
    return true;
  }
}

module.exports = { PasswordVault };

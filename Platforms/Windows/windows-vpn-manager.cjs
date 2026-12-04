'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

const ALLOWED_KEYS = {
  Interface: new Set(['PrivateKey', 'Address', 'DNS', 'MTU', 'ListenPort', 'Table']),
  Peer: new Set(['PublicKey', 'PresharedKey', 'AllowedIPs', 'Endpoint', 'PersistentKeepalive'])
};

function validateWireGuardConfig(text) {
  const config = String(text || '');
  if (!config || config.length > 256 * 1024) throw new Error('WireGuard-Konfiguration ist leer oder zu groß.');
  const lines = config.split(/\r?\n/);
  let section = '';
  let hasInterface = false;
  let hasPrivateKey = false;
  let hasPeer = false;
  const output = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    const match = line.match(/^\[([A-Za-z]+)\]$/);
    if (match) {
      section = match[1];
      if (!Object.hasOwn(ALLOWED_KEYS, section)) throw new Error('Nicht unterstützter WireGuard-Abschnitt: ' + section);
      if (section === 'Interface') {
        if (hasInterface) throw new Error('Die Konfiguration enthält mehrere Interface-Abschnitte.');
        hasInterface = true;
      } else {
        hasPeer = true;
      }
      output.push('[' + section + ']');
      continue;
    }
    const pair = line.match(/^([A-Za-z]+)\s*=\s*(.*?)\s*$/);
    if (!pair || !section || !ALLOWED_KEYS[section].has(pair[1])) {
      throw new Error('Nicht erlaubte oder ungültige WireGuard-Einstellung: ' + line.split('=')[0].trim());
    }
    if (pair[1] === 'PrivateKey' && section === 'Interface') hasPrivateKey = !!pair[2];
    output.push(pair[1] + ' = ' + pair[2]);
  }
  if (!hasInterface || !hasPrivateKey || !hasPeer) throw new Error('Konfiguration benötigt [Interface], PrivateKey und mindestens einen [Peer].');
  return output.join('\n') + '\n';
}

class WindowsVpnManager {
  constructor(filePath, safeStorage, options = {}) {
    this.filePath = filePath;
    this.safeStorage = safeStorage;
    this.execFile = options.execFile || execFileAsync;
    this.tempRoot = options.tempRoot || os.tmpdir();
    this.resolveExe = options.resolveExe || (() => {
      const candidates = [
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'WireGuard', 'wireguard.exe'),
        path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'WireGuard', 'wireguard.exe')
      ];
      return candidates.find(candidate => fs.existsSync(candidate)) || null;
    });
  }

  _assertEncryption() {
    if (!this.safeStorage || !this.safeStorage.isEncryptionAvailable()) {
      throw new Error('Windows-sichere Verschlüsselung ist nicht verfügbar; VPN-Profile werden nicht gespeichert.');
    }
  }

  _read() {
    this._assertEncryption();
    try {
      return JSON.parse(this.safeStorage.decryptString(fs.readFileSync(this.filePath)));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw new Error('Der verschlüsselte VPN-Profilbestand kann nicht gelesen werden.');
    }
  }

  _write(items) {
    this._assertEncryption();
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const temp = this.filePath + '.tmp-' + crypto.randomUUID();
    try {
      fs.writeFileSync(temp, this.safeStorage.encryptString(JSON.stringify(items)), { mode: 0o600 });
      fs.renameSync(temp, this.filePath);
    } finally {
      try { fs.rmSync(temp, { force: true }); } catch {}
    }
  }

  list() {
    return this._read().map(({ id, name, tunnelName, connected }) => ({ id, name, tunnelName, connected: connected === true }));
  }

  profileNames() {
    return this._read().map(item => item.name);
  }

  exportProfile(name) {
    const item = this._read().find(entry => entry.name === String(name));
    if (!item) throw new Error('VPN-Profil wurde nicht gefunden.');
    return item.config;
  }

  importProfile(name, configText) {
    const cleanName = String(name || '').trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '-').slice(0, 64);
    if (!cleanName) throw new Error('Bitte gib dem VPN-Profil einen Namen.');
    const config = validateWireGuardConfig(configText);
    const items = this._read();
    if (items.some(item => item.name.toLowerCase() === cleanName.toLowerCase())) {
      throw new Error('Ein VPN-Profil mit diesem Namen existiert bereits.');
    }
    const id = crypto.randomUUID();
    const item = { id, name: cleanName, tunnelName: 'Schleim-' + id.replace(/-/g, '').slice(0, 18), config, createdAt: new Date().toISOString() };
    items.push(item);
    this._write(items);
    return { id: item.id, name: item.name, tunnelName: item.tunnelName };
  }

  async replaceProfile(name, configText) {
    const cleanName = String(name || '').trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '-').slice(0, 64);
    if (!cleanName) throw new Error('VPN-Profilname ist ungültig.');
    const config = validateWireGuardConfig(configText);
    let items = this._read();
    let item = items.find(entry => entry.name.toLowerCase() === cleanName.toLowerCase());
    if (!item) return this.importProfile(cleanName, config);
    if (item.connected) {
      await this.disconnect(item.id);
      items = this._read();
      item = items.find(entry => entry.name.toLowerCase() === cleanName.toLowerCase());
      if (!item) throw new Error('VPN-Profil konnte nach dem Trennen nicht gefunden werden.');
    }
    item.config = config;
    item.connected = false;
    item.updatedAt = new Date().toISOString();
    this._write(items);
    return { id: item.id, name: item.name, tunnelName: item.tunnelName };
  }

  async removeProfile(id) {
    let items = this._read();
    const item = items.find(entry => entry.id === String(id));
    if (!item) return false;
    if (item.connected) await this.disconnect(id);
    items = this._read();
    const index = items.findIndex(entry => entry.id === String(id));
    if (index < 0) return false;
    items.splice(index, 1);
    this._write(items);
    return true;
  }

  async connect(id) {
    const item = this._read().find(entry => entry.id === String(id));
    if (!item) throw new Error('VPN-Profil wurde nicht gefunden.');
    const exe = this.resolveExe();
    if (!exe) throw new Error('WireGuard für Windows ist nicht installiert. Installiere WireGuard von wireguard.com und starte Schleim Browser erneut.');
    const temp = path.join(this.tempRoot, item.tunnelName + '.conf');
    try {
      fs.writeFileSync(temp, item.config, { mode: 0o600, flag: 'wx' });
      if (item.connected) return { connected: true, name: item.name, note: 'WireGuard-Tunnel ist bereits als aktiv markiert.' };
      await this.execFile(exe, ['/installtunnelservice', temp], { windowsHide: true, timeout: 30000 });
      const items = this._read();
      const stored = items.find(entry => entry.id === item.id);
      if (stored) stored.connected = true;
      this._write(items);
      return { connected: true, name: item.name, note: 'WireGuard-Dienst installiert. Windows kann eine Administratorbestätigung verlangen; der Tunnel gilt systemweit entsprechend AllowedIPs.' };
    } catch (error) {
      throw new Error('WireGuard konnte den Tunnel nicht aktivieren. Prüfe, ob Schleim Browser mit Administratorrechten gestartet wurde. ' + (error.message || ''));
    } finally {
      try { fs.rmSync(temp, { force: true }); } catch {}
    }
  }

  async disconnect(id) {
    const item = this._read().find(entry => entry.id === String(id));
    if (!item) throw new Error('VPN-Profil wurde nicht gefunden.');
    const exe = this.resolveExe();
    if (!exe) throw new Error('WireGuard für Windows ist nicht installiert.');
    try {
      await this.execFile(exe, ['/uninstalltunnelservice', item.tunnelName], { windowsHide: true, timeout: 30000 });
      const items = this._read();
      const stored = items.find(entry => entry.id === item.id);
      if (stored) stored.connected = false;
      this._write(items);
      return true;
    } catch (error) {
      throw new Error('WireGuard konnte den Tunnel nicht beenden. Prüfe die Administratorrechte. ' + (error.message || ''));
    }
  }
}

module.exports = { WindowsVpnManager, validateWireGuardConfig };

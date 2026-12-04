'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { readZip } = require('./cloud-sync.cjs');

const MAX_MANIFEST_BYTES = 2 * 1024 * 1024;
const MAX_EXTENSION_FILES = 4000;

function safeExtensionFolder(value) {
  const clean = String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!clean) throw new Error('Ungültiger Erweiterungsordner.');
  return clean;
}

function readExtensionManifest(directory) {
  const root = path.resolve(directory);
  if (!fs.statSync(root).isDirectory()) throw new Error('Der ausgewählte Erweiterungsordner ist kein Verzeichnis.');
  const manifestPath = path.join(root, 'manifest.json');
  const stat = fs.statSync(manifestPath);
  if (!stat.isFile() || stat.size > MAX_MANIFEST_BYTES) throw new Error('Die manifest.json fehlt oder ist zu groß.');
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
  catch { throw new Error('Die manifest.json ist ungültig.'); }
  if (![2, 3].includes(Number(manifest.manifest_version))) {
    throw new Error('Nur Chromium-Erweiterungen mit Manifest-Version 2 oder 3 sind zulässig.');
  }
  if (typeof manifest.name !== 'string' || !manifest.name.trim() ||
      typeof manifest.version !== 'string' || !manifest.version.trim()) {
    throw new Error('Die Erweiterung benötigt einen Namen und eine Versionsnummer in manifest.json.');
  }
  return {
    name: manifest.name.slice(0, 200),
    version: manifest.version.slice(0, 64),
    manifestVersion: Number(manifest.manifest_version)
  };
}

async function copyExtensionDirectory(sourceDirectory, destinationDirectory) {
  const source = path.resolve(sourceDirectory);
  const target = path.resolve(destinationDirectory);
  const manifest = readExtensionManifest(source);
  const stack = [{ from: source, to: target }];
  let fileCount = 0;
  let totalBytes = 0;
  fs.mkdirSync(target, { recursive: false });
  try {
    while (stack.length) {
      const current = stack.pop();
      const entries = await fs.promises.readdir(current.from, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isSymbolicLink()) continue;
        const from = path.join(current.from, entry.name);
        const to = path.join(current.to, entry.name);
        if (entry.isDirectory()) {
          await fs.promises.mkdir(to, { recursive: false });
          stack.push({ from, to });
        } else if (entry.isFile()) {
          fileCount += 1;
          const stat = await fs.promises.stat(from);
          totalBytes += stat.size;
          if (fileCount > MAX_EXTENSION_FILES || totalBytes > 45 * 1024 * 1024) {
            throw new Error('Die Erweiterung enthält zu viele oder zu große Dateien (Grenze: 45 MB).');
          }
          await fs.promises.copyFile(from, to);
        }
      }
    }
    readExtensionManifest(target);
    return manifest;
  } catch (error) {
    await fs.promises.rm(target, { recursive: true, force: true });
    throw error;
  }
}

class ExtensionManager {
  constructor(profileDirectory) {
    this.profileDirectory = profileDirectory;
    this.baseDirectory = path.join(profileDirectory, 'extensions');
    this.registryFile = path.join(this.baseDirectory, 'registry.json');
  }

  _read() {
    try {
      const value = JSON.parse(fs.readFileSync(this.registryFile, 'utf8'));
      return Array.isArray(value.extensions) ? value.extensions.filter(item =>
        item && /^[a-zA-Z0-9_-]{1,64}$/.test(String(item.folder || '')) &&
        typeof item.name === 'string'
      ) : [];
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw new Error('Die Erweiterungsliste konnte nicht gelesen werden.');
    }
  }

  _write(extensions) {
    fs.mkdirSync(this.baseDirectory, { recursive: true });
    const temporary = this.registryFile + '.tmp-' + crypto.randomUUID();
    try {
      fs.writeFileSync(temporary, JSON.stringify({ schemaVersion: 1, extensions }, null, 2), { mode: 0o600 });
      fs.renameSync(temporary, this.registryFile);
    } finally {
      try { fs.rmSync(temporary, { force: true }); } catch {}
    }
  }

  async loadEnabled(extensionsApi) {
    const registry = this._read();
    for (const item of registry) {
      if (item.enabled === false) continue;
      const folder = safeExtensionFolder(item.folder);
      const fullPath = path.join(this.baseDirectory, folder);
      try {
        const manifest = readExtensionManifest(fullPath);
        const existing = extensionsApi.getAllExtensions().find(extension => extension.id === item.id);
        const loaded = existing || await extensionsApi.loadExtension(fullPath, { allowFileAccess: false });
        item.id = loaded.id;
        item.name = manifest.name;
        item.version = manifest.version;
        item.enabled = true;
      } catch (error) {
        item.enabled = false;
        item.lastError = String(error.message || error).slice(0, 500);
      }
    }
    this._write(registry);
    return registry;
  }

  async installFromXpiFile(xpiPath, extensionsApi) {
    const source = path.resolve(String(xpiPath || ''));
    const stat = await fs.promises.stat(source);
    if (!stat.isFile() || stat.size < 1 || stat.size > 45 * 1024 * 1024) {
      throw new Error('Die XPI-Datei ist leer oder überschreitet 45 MB.');
    }
    const files = readZip(await fs.promises.readFile(source));
    if (!files.has('manifest.json')) {
      throw new Error('Die XPI-Datei enthält keine manifest.json im Stammverzeichnis.');
    }
    if (files.size > MAX_EXTENSION_FILES) throw new Error('Die XPI-Datei enthält zu viele Dateien.');
    const staging = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'schleim-xpi-'));
    try {
      let totalBytes = 0;
      for (const [name, data] of files) {
        if (!name || name.startsWith('/') || name.includes('\\\\') || /^[A-Za-z]:/.test(name) || name.split('/').includes('..')) {
          throw new Error('Die XPI-Datei enthält einen unsicheren Dateipfad.');
        }
        totalBytes += data.length;
        if (totalBytes > 45 * 1024 * 1024) throw new Error('Die entpackte XPI-Datei überschreitet 45 MB.');
        const target = path.resolve(staging, name);
        if (!target.startsWith(staging + path.sep)) throw new Error('Ungültiger XPI-Dateipfad.');
        await fs.promises.mkdir(path.dirname(target), { recursive: true });
        await fs.promises.writeFile(target, data, { mode: 0o600 });
      }
      // Electron/Chromium can load only the subset of Firefox WebExtensions
      // whose manifest and APIs are compatible with Chromium.
      return await this.installFromDirectory(staging, extensionsApi);
    } finally {
      await fs.promises.rm(staging, { recursive: true, force: true });
    }
  }

  async installFromDirectory(sourceDirectory, extensionsApi) {
    const source = path.resolve(sourceDirectory);
    const manifest = readExtensionManifest(source);
    fs.mkdirSync(this.baseDirectory, { recursive: true });
    const folder = 'ext-' + crypto.randomUUID();
    const destination = path.join(this.baseDirectory, folder);
    const copied = await copyExtensionDirectory(source, destination);
    try {
      const loaded = await extensionsApi.loadExtension(destination, { allowFileAccess: false });
      const registry = this._read();
      registry.push({
        id: loaded.id,
        name: copied.name || manifest.name,
        version: copied.version || manifest.version,
        manifestVersion: copied.manifestVersion,
        folder,
        enabled: true,
        installedAt: new Date().toISOString()
      });
      this._write(registry);
      return this.list(extensionsApi);
    } catch (error) {
      await fs.promises.rm(destination, { recursive: true, force: true });
      throw new Error('Die Erweiterung konnte von Electron nicht geladen werden: ' + String(error.message || error).slice(0, 350));
    }
  }

  list(extensionsApi) {
    const active = extensionsApi.getAllExtensions();
    return this._read().map(item => {
      const loaded = active.find(extension => extension.id === item.id);
      return {
        id: item.id,
        name: item.name,
        version: item.version,
        manifestVersion: item.manifestVersion,
        folder: item.folder,
        enabled: Boolean(loaded),
        lastError: item.lastError || ''
      };
    });
  }

  async setEnabled(id, enabled, extensionsApi) {
    const registry = this._read();
    const item = registry.find(entry => entry.id === String(id));
    if (!item) throw new Error('Erweiterung wurde nicht gefunden.');
    if (enabled) {
      const folder = safeExtensionFolder(item.folder);
      const fullPath = path.join(this.baseDirectory, folder);
      const manifest = readExtensionManifest(fullPath);
      const loaded = extensionsApi.getExtension(item.id) || await extensionsApi.loadExtension(fullPath, { allowFileAccess: false });
      item.id = loaded.id;
      item.name = manifest.name;
      item.version = manifest.version;
      item.enabled = true;
      delete item.lastError;
    } else {
      if (extensionsApi.getExtension(item.id)) extensionsApi.removeExtension(item.id);
      item.enabled = false;
    }
    this._write(registry);
    return this.list(extensionsApi);
  }

  async remove(id, extensionsApi) {
    const registry = this._read();
    const index = registry.findIndex(item => item.id === String(id));
    if (index < 0) throw new Error('Erweiterung wurde nicht gefunden.');
    const [item] = registry.splice(index, 1);
    if (extensionsApi.getExtension(item.id)) extensionsApi.removeExtension(item.id);
    await fs.promises.rm(path.join(this.baseDirectory, safeExtensionFolder(item.folder)), { recursive: true, force: true });
    this._write(registry);
    return this.list(extensionsApi);
  }

  async restoreFromBackup(registryItems, fileEntries, extensionsApi) {
    const registry = [];
    await fs.promises.rm(this.baseDirectory, { recursive: true, force: true });
    await fs.promises.mkdir(this.baseDirectory, { recursive: true });
    for (const item of Array.isArray(registryItems) ? registryItems : []) {
      const folder = safeExtensionFolder(item.folder);
      const destination = path.join(this.baseDirectory, folder);
      await fs.promises.mkdir(destination, { recursive: true });
      const prefix = 'windows/extensions/' + folder + '/';
      for (const file of fileEntries || []) {
        if (!file.name.startsWith(prefix)) continue;
        const relative = file.name.slice(prefix.length);
        if (!relative || relative.startsWith('/') || relative.includes('\\') || relative.split('/').includes('..')) {
          throw new Error('Die Erweiterungsdatei enthält einen ungültigen Pfad.');
        }
        const target = path.resolve(destination, relative);
        if (!target.startsWith(destination + path.sep)) throw new Error('Ungültiger Erweiterungspfad.');
        await fs.promises.mkdir(path.dirname(target), { recursive: true });
        await fs.promises.writeFile(target, file.data, { mode: 0o600 });
      }
      const manifest = readExtensionManifest(destination);
      const saved = { ...item, folder, name: manifest.name, version: manifest.version, enabled: item.enabled !== false };
      if (saved.enabled) {
        const loaded = await extensionsApi.loadExtension(destination, { allowFileAccess: false });
        saved.id = loaded.id;
      }
      registry.push(saved);
    }
    this._write(registry);
    return this.list(extensionsApi);
  }
}

module.exports = {
  ExtensionManager,
  readExtensionManifest,
  copyExtensionDirectory,
  safeExtensionFolder,
  MAX_EXTENSION_FILES,
  MAX_MANIFEST_BYTES
};

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const MAX_PROFILE_BACKUP_BYTES = 44 * 1024 * 1024;
const MAX_PROFILE_FILES = 4500;
// Same encrypted resolver endpoint used by the Android GeckoView runtime.
const SECURE_DNS_URL = 'https://dns.nextdns.io/36e7f3/Schleim-Browser';
const SKIP_DIRECTORIES = new Set([
  'cache', 'cache2', 'startupCache', 'crashes', 'datareporting',
  'saved-telemetry-pings', 'pending-pings', 'minidumps',
  'shader-cache', 'thumbnails', 'webrtc_logs', 'gmp-gmpopenh264'
]);
const SKIP_FILES = new Set([
  'parent.lock', '.parentlock', 'lock', 'times.json',
  'compatibility.ini', 'extensions.ini', 'extensions.json.tmp'
]);

function candidateFirefoxPaths(env = process.env) {
  const roots = [
    env.ProgramFiles,
    env['ProgramFiles(x86)'],
    env.LOCALAPPDATA,
    env.APPDATA
  ].filter(Boolean);
  const candidates = [];
  for (const root of roots) {
    candidates.push(
      path.join(root, 'Mozilla Firefox', 'firefox.exe'),
      path.join(root, 'Mozilla Firefox ESR', 'firefox.exe'),
      path.join(root, 'Firefox Developer Edition', 'firefox.exe'),
      path.join(root, 'Programs', 'Mozilla Firefox', 'firefox.exe')
    );
  }
  return [...new Set(candidates)];
}

function registryFirefoxPaths() {
  if (process.platform !== 'win32') return [];
  const keys = [
    'HKLM\\SOFTWARE\\Mozilla\\Mozilla Firefox',
    'HKLM\\SOFTWARE\\WOW6432Node\\Mozilla\\Mozilla Firefox',
    'HKCU\\SOFTWARE\\Mozilla\\Mozilla Firefox',
    'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\firefox.exe',
    'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\firefox.exe'
  ];
  const paths = [];
  for (const key of keys) {
    try {
      const output = execFileSync('reg.exe', ['query', key, '/s'], {
        encoding: 'utf8',
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: 5000
      });
      for (const line of output.split(/\r?\n/)) {
        const match = line.match(/(?:PathToExe|Install Directory|\(Default\))\s+REG_(?:SZ|EXPAND_SZ)\s+(.+)$/i);
        if (!match) continue;
        const value = match[1].trim().replace(/^"|"$/g, '');
        paths.push(value.toLowerCase().endsWith('firefox.exe') ? value : path.join(value, 'firefox.exe'));
      }
    } catch {}
  }
  return paths;
}

function findFirefoxExecutable(options = {}) {
  const existsSync = options.existsSync || fs.existsSync;
  const candidates = [
    ...(options.candidates || candidateFirefoxPaths(options.env || process.env)),
    ...(options.registryPaths || registryFirefoxPaths())
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.toLowerCase().endsWith('firefox.exe') && existsSync(candidate)) {
      return path.resolve(candidate);
    }
  }
  return null;
}

function createFirefoxUserJs(homepage = 'https://schnecke2007.github.io/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/') {
  let url;
  try {
    url = new URL(String(homepage));
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol');
  } catch {
    url = new URL('https://schnecke2007.github.io/');
  }
  const quote = value => JSON.stringify(value);
  return [
    '// Managed by Schleim Browser. Edit preferences in Firefox if needed.',
    'user_pref("browser.startup.homepage", ' + quote(url.href) + ');',
    'user_pref("browser.startup.page", 1);',
    'user_pref("browser.shell.checkDefaultBrowser", false);',
    'user_pref("network.trr.mode", 3);',
    'user_pref("network.trr.uri", ' + quote(SECURE_DNS_URL) + ');',
    'user_pref("browser.aboutwelcome.enabled", false);',
    'user_pref("browser.newtabpage.activity-stream.showSponsored", false);',
    'user_pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);',
    'user_pref("browser.download.useDownloadDir", true);',
    'user_pref("browser.tabs.warnOnClose", false);',
    ''
  ].join('\n');
}

function upsertUserPreference(source, key, value) {
  const escapedKey = key.replace(/\./g, '\\.') ;
  const matcher = new RegExp("^\\s*user_pref\\(\\s*[\"']" + escapedKey + "[\"']\\s*,.*?\\);\\s*$");
  const line = 'user_pref(' + JSON.stringify(key) + ', ' + JSON.stringify(value) + ');';
  const lines = String(source || '').split(/\r?\n/);
  const index = lines.findIndex(existing => matcher.test(existing));
  if (index >= 0) lines[index] = line;
  else lines.push(line);
  return lines.join('\n').replace(/\n*$/, '') + '\n';
}

function ensureFirefoxProfile(profileDirectory, homepage) {
  const directory = path.resolve(profileDirectory);
  fs.mkdirSync(directory, { recursive: true });
  const userJs = path.join(directory, 'user.js');
  const generated = createFirefoxUserJs(homepage);
  const existing = fs.existsSync(userJs) ? fs.readFileSync(userJs, 'utf8') : null;
  let current = existing;
  if (!current) {
    current = generated;
  } else if (!current.includes('// Managed by Schleim Browser.')) {
    current = current.trimEnd() + '\n' + generated;
  }
  // Existing managed profiles also receive the encrypted-DNS settings. These
  // preferences are upserted so a stale user.js cannot override them.
  current = upsertUserPreference(current, 'network.trr.mode', 3);
  current = upsertUserPreference(current, 'network.trr.uri', SECURE_DNS_URL);
  if (current !== existing) {
    const temporary = userJs + '.tmp-' + process.pid;
    fs.writeFileSync(temporary, current, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(temporary, userJs);
  }
  return directory;
}

function isFirefoxProfileLocked(profileDirectory) {
  const directory = path.resolve(profileDirectory);
  return ['parent.lock', '.parentlock', 'lock'].some(name => {
    try {
      return fs.existsSync(path.join(directory, name));
    } catch {
      return false;
    }
  });
}

function isSafeRelativeName(name) {
  if (typeof name !== 'string' || !name || name.length > 1024) return false;
  if (name.startsWith('/') || name.startsWith('\\') || /^[A-Za-z]:/.test(name)) return false;
  if (name.includes('\\') || name.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (name.split('/').some(part => part.length > 255 || /[\x00-\x1f]/.test(part))) return false;
  return true;
}

async function collectFirefoxProfileFiles(profileDirectory) {
  const root = path.resolve(profileDirectory);
  if (!fs.existsSync(root)) throw new Error('Das Firefox-Profilverzeichnis wurde noch nicht angelegt.');
  if (isFirefoxProfileLocked(root)) {
    throw new Error('Firefox läuft noch. Schließe alle Firefox-Fenster vollständig, bevor du das Profil sicherst.');
  }
  const output = [];
  let totalBytes = 0;
  async function walk(directory, relative = '') {
    const entries = await fs.promises.readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (SKIP_DIRECTORIES.has(entry.name) || SKIP_FILES.has(entry.name)) continue;
      if (/^(?:\.parentlock|parent\.lock|lock|.*\.tmp|.*\.log)$/i.test(entry.name)) continue;
      const fullPath = path.join(directory, entry.name);
      const relativeName = relative ? relative + '/' + entry.name : entry.name;
      if (!isSafeRelativeName(relativeName)) continue;
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        await walk(fullPath, relativeName);
        continue;
      }
      if (!entry.isFile()) continue;
      const stat = await fs.promises.stat(fullPath);
      if (stat.size > MAX_PROFILE_BACKUP_BYTES || totalBytes + stat.size > MAX_PROFILE_BACKUP_BYTES) {
        throw new Error('Das Firefox-Profil ist größer als das Cloud-Limit von 44 MiB. Lösche nicht benötigte Website-Daten oder große Dateien und versuche es erneut.');
      }
      if (output.length >= MAX_PROFILE_FILES) {
        throw new Error('Das Firefox-Profil enthält zu viele Dateien für eine Cloud-Sicherung.');
      }
      const data = await fs.promises.readFile(fullPath);
      output.push({ name: relativeName, data });
      totalBytes += data.length;
    }
  }
  await walk(root);
  if (!output.some(item => item.name === 'prefs.js')) {
    throw new Error('Das Firefox-Profil ist unvollständig (prefs.js fehlt). Starte Firefox einmal und schließe ihn anschließend vollständig.');
  }
  return output;
}

async function restoreFirefoxProfileFiles(profileDirectory, entries) {
  if (!Array.isArray(entries) || !entries.length || entries.length > MAX_PROFILE_FILES) {
    throw new Error('Die Cloud-Sicherung enthält kein gültiges Firefox-Profil.');
  }
  const target = path.resolve(profileDirectory);
  if (isFirefoxProfileLocked(target)) {
    throw new Error('Firefox läuft noch. Schließe alle Firefox-Fenster, bevor du das Profil wiederherstellst.');
  }
  const parent = path.dirname(target);
  await fs.promises.mkdir(parent, { recursive: true });
  const stage = await fs.promises.mkdtemp(path.join(parent, '.firefox-restore-'));
  const previous = target + '.before-restore-' + Date.now();
  let totalBytes = 0;
  try {
    for (const item of entries) {
      const name = String(item?.name || '');
      const data = Buffer.isBuffer(item?.data) ? item.data : Buffer.from(item?.data || []);
      if (!isSafeRelativeName(name)) throw new Error('Die Firefox-Sicherung enthält einen ungültigen Dateipfad.');
      if (data.length > MAX_PROFILE_BACKUP_BYTES || totalBytes + data.length > MAX_PROFILE_BACKUP_BYTES) {
        throw new Error('Die Firefox-Sicherung überschreitet das maximale Profil-Limit.');
      }
      totalBytes += data.length;
      const destination = path.resolve(stage, name);
      if (!destination.startsWith(stage + path.sep)) throw new Error('Unsicherer Firefox-Profilpfad.');
      await fs.promises.mkdir(path.dirname(destination), { recursive: true });
      await fs.promises.writeFile(destination, data, { mode: 0o600, flag: 'wx' });
    }
    if (!fs.existsSync(path.join(stage, 'prefs.js'))) {
      throw new Error('Die Cloud-Sicherung enthält kein vollständiges Firefox-Profil (prefs.js fehlt).');
    }
    if (fs.existsSync(target)) await fs.promises.rename(target, previous);
    try {
      await fs.promises.rename(stage, target);
    } catch (error) {
      if (fs.existsSync(previous) && !fs.existsSync(target)) await fs.promises.rename(previous, target);
      throw error;
    }
    await fs.promises.rm(previous, { recursive: true, force: true });
    return { files: entries.length, bytes: totalBytes };
  } catch (error) {
    await fs.promises.rm(stage, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

module.exports = {
  MAX_PROFILE_BACKUP_BYTES,
  MAX_PROFILE_FILES,
  candidateFirefoxPaths,
  findFirefoxExecutable,
  createFirefoxUserJs,
  ensureFirefoxProfile,
  isFirefoxProfileLocked,
  isSafeRelativeName,
  collectFirefoxProfileFiles,
  restoreFirefoxProfileFiles
};

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const MAX_PROFILE_BACKUP_BYTES = 44 * 1024 * 1024;
const MAX_PROFILE_FILES = 4500;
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
    ...(options.preferredPath ? [options.preferredPath] : []),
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

const NEXTDNS_RESOLVER_URL = 'https://dns.nextdns.io/36e7f3/Schleim-Browser';
const SCHLEIM_HOME_URL = 'https://schnecke2007.github.io/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/';

function getFirefoxPreferences(homepage = SCHLEIM_HOME_URL) {
  let url;
  try {
    url = new URL(String(homepage));
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol');
  } catch {
    url = new URL(SCHLEIM_HOME_URL);
  }
  return {
    'browser.startup.homepage': url.href,
    'browser.startup.page': 1,
    'browser.shell.checkDefaultBrowser': false,
    'browser.aboutwelcome.enabled': false,
    'browser.newtabpage.activity-stream.showSponsored': false,
    'browser.newtabpage.activity-stream.showSponsoredTopSites': false,
    'browser.download.useDownloadDir': true,
    'browser.tabs.warnOnClose': false,
    'toolkit.legacyUserProfileCustomizations.stylesheets': true,
    'network.trr.mode': 3,
    'network.trr.uri': NEXTDNS_RESOLVER_URL
  };
}

function createFirefoxUserJs(homepage = SCHLEIM_HOME_URL) {
  const lines = [
    '// Managed by Schleim Browser. These preferences are refreshed at launch.',
    ...Object.entries(getFirefoxPreferences(homepage)).map(([key, value]) =>
      'user_pref(' + JSON.stringify(key) + ', ' + JSON.stringify(value) + ');'
    ),
    ''
  ];
  return lines.join('\n');
}

function upsertUserPreference(source, key, value) {
  const escapedKey = key.replace(/\./g, '\\.');
  const matcher = new RegExp("^\\s*user_pref\\(\\s*[\"']" + escapedKey + "[\"']\\s*,.*?\\);\\s*$");
  const line = 'user_pref(' + JSON.stringify(key) + ', ' + JSON.stringify(value) + ');';
  const output = [];
  let inserted = false;
  for (const existing of String(source || '').split(/\r?\n/)) {
    if (matcher.test(existing)) {
      if (!inserted) {
        output.push(line);
        inserted = true;
      }
    } else {
      output.push(existing);
    }
  }
  if (!inserted) output.push(line);
  return output.join('\n').replace(/\n*$/, '') + '\n';
}

function createFirefoxUserChromeCss() {
  return [
    '/* Managed by Schleim Browser. UI colors and branding. */',
    ':root {',
    '  --toolbar-bgcolor: #251205 !important;',
    '  --toolbar-color: #faf2e8 !important;',
    '  --tab-selected-bgcolor: #59351d !important;',
    '  --chrome-content-separator-color: #694c34 !important;',
    '}',
    '#navigator-toolbox, #titlebar, #TabsToolbar, #nav-bar, #PersonalToolbar {',
    '  background-color: #251205 !important;',
    '  color: #faf2e8 !important;',
    '}',
    '#nav-bar::before {',
    '  content: "🐌 Schleim Browser";',
    '  display: block;',
    '  align-self: center;',
    '  flex: 0 0 auto;',
    '  margin: 0 10px 0 6px;',
    '  padding: 6px 10px;',
    '  border: 1px solid #694c34;',
    '  border-radius: 8px;',
    '  background: #59351d;',
    '  color: #faf2e8;',
    '  font-weight: 700;',
    '  white-space: nowrap;',
    '}',
    '#urlbar-background, #searchbar {',
    '  background: #1d120b !important;',
    '  border: 1px solid #694c34 !important;',
    '}',
    '.tabbrowser-tab[selected] .tab-background {',
    '  background: #59351d !important;',
    '}',
    ''
  ].join('\n');
}

function ensureFirefoxProfile(profileDirectory, homepage) {
  const directory = path.resolve(profileDirectory);
  fs.mkdirSync(directory, { recursive: true });

  const preferences = getFirefoxPreferences(homepage);
  let userJsContent = '';
  const userJs = path.join(directory, 'user.js');
  if (fs.existsSync(userJs)) userJsContent = fs.readFileSync(userJs, 'utf8');
  if (!userJsContent.includes('// Managed by Schleim Browser.')) {
    userJsContent = '// Managed by Schleim Browser. These preferences are refreshed at launch.\n' + userJsContent;
  }
  for (const [key, value] of Object.entries(preferences)) {
    userJsContent = upsertUserPreference(userJsContent, key, value);
  }
  const temporary = userJs + '.tmp';
  fs.writeFileSync(temporary, userJsContent, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(temporary, userJs);

  const chromeDirectory = path.join(directory, 'chrome');
  fs.mkdirSync(chromeDirectory, { recursive: true });
  const userChrome = path.join(chromeDirectory, 'userChrome.css');
  let currentCss = fs.existsSync(userChrome) ? fs.readFileSync(userChrome, 'utf8') : '';
  if (!currentCss.includes('/* Managed by Schleim Browser. UI colors and branding. */')) {
    currentCss = (currentCss.trim() ? currentCss.trimEnd() + '\n\n' : '') + createFirefoxUserChromeCss();
    fs.writeFileSync(userChrome, currentCss, { encoding: 'utf8', mode: 0o600 });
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
  getFirefoxPreferences,
  createFirefoxUserJs,
  createFirefoxUserChromeCss,
  ensureFirefoxProfile,
  isFirefoxProfileLocked,
  isSafeRelativeName,
  collectFirefoxProfileFiles,
  restoreFirefoxProfileFiles
};

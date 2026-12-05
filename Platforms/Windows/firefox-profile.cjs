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
    'browser.toolbars.bookmarks.visibility': 'always',
    'browser.tabs.inTitlebar': 1,
    'browser.uidensity': 0,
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

const SCHLEIM_CHROME_ICONS = Object.freeze({
  'back.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M15 18 9 12l6-6" fill="none" stroke="#faf2e8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'forward.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" fill="none" stroke="#faf2e8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'reload.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5m-4-1a7 7 0 0 1 12-4l3 5M4 12l3 5a7 7 0 0 0 12-4" fill="none" stroke="#faf2e8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'stop.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="#faf2e8" stroke-width="2" stroke-linecap="round"/></svg>',
  'home.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" fill="none" stroke="#faf2e8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'download.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 19h16" fill="none" stroke="#faf2e8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'bookmark.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z" fill="none" stroke="#faf2e8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'extensions.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M9 4a2.5 2.5 0 1 1 5 0v2h4a2 2 0 0 1 2 2v4h-2a2.5 2.5 0 1 0 0 5h2v3a1 1 0 0 1-1 1h-5v-2a2.5 2.5 0 1 0-5 0v2H5a1 1 0 0 1-1-1v-5h2a2.5 2.5 0 1 0 0-5H4V8a2 2 0 0 1 2-2h3z" fill="none" stroke="#faf2e8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'menu.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="#faf2e8" stroke-width="2" stroke-linecap="round"/></svg>',
  'new-tab.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="#faf2e8" stroke-width="2" stroke-linecap="round"/></svg>'
});

function createFirefoxUserChromeCss() {
  return [
    '/* BEGIN SCHLEIM BROWSER MANAGED THEME */',
    '/* Automatically generated for the Schleim Browser profile. */',
    ':root {',
    '  color-scheme: dark !important;',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif !important;',
    '  --toolbar-bgcolor: #251205 !important;',
    '  --toolbar-color: #faf2e8 !important;',
    '  --tab-selected-bgcolor: #59351d !important;',
    '  --chrome-content-separator-color: #694c34 !important;',
    '  --toolbarbutton-icon-fill: #faf2e8 !important;',
    '  --toolbarbutton-icon-fill-attention: #d5a66d !important;',
    '  --arrowpanel-background: #352217 !important;',
    '  --arrowpanel-color: #faf2e8 !important;',
    '  --arrowpanel-border-color: #694c34 !important;',
    '  --panel-background: #352217 !important;',
    '  --panel-color: #faf2e8 !important;',
    '}',
    '/* Main window frame and toolbar surfaces */',
    '#navigator-toolbox, #titlebar, #toolbar-menubar, #TabsToolbar, #nav-bar, #PersonalToolbar {',
    '  background-color: #251205 !important;',
    '  color: #faf2e8 !important;',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif !important;',
    '}',
    '#navigator-toolbox {',
    '  border-bottom: 1px solid #694c34 !important;',
    '  box-shadow: 0 3px 14px #0005 !important;',
    '}',
    '/* Schleim identity and logo in the tab strip */',
    '#TabsToolbar {',
    '  min-height: 42px !important;',
    '  padding: 4px 8px 0 !important;',
    '  border: 0 !important;',
    '}',
    '#TabsToolbar::before {',
    '  content: "Schleim Browser";',
    '  display: flex;',
    '  flex: 0 0 auto;',
    '  align-items: center;',
    '  min-height: 34px;',
    '  margin: 0 12px 0 4px;',
    '  padding: 0 2px 0 31px;',
    '  background-image: url("icons/schleim-browser.png");',
    '  background-repeat: no-repeat;',
    '  background-position: left center;',
    '  background-size: 24px 24px;',
    '  color: #faf2e8;',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif;',
    '  font-size: 12px;',
    '  font-weight: 700;',
    '  white-space: nowrap;',
    '}',
    '/* Rounded tabs using the Schleim brown palette */',
    '#tabbrowser-tabs, .tabbrowser-tab {',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif !important;',
    '}',
    '.tabbrowser-tab { padding-inline: 3px !important; }',
    '.tabbrowser-tab .tab-background {',
    '  margin-block: 2px 0 !important;',
    '  border: 1px solid transparent !important;',
    '  border-radius: 10px 10px 0 0 !important;',
    '  background: #352217 !important;',
    '  transition: background-color 120ms ease, border-color 120ms ease !important;',
    '}',
    '.tabbrowser-tab:not([selected]):hover .tab-background {',
    '  background: #54361f !important;',
    '  border-color: #694c34 !important;',
    '}',
    '.tabbrowser-tab[selected] .tab-background {',
    '  background: #59351d !important;',
    '  border-color: #8a6746 !important;',
    '  box-shadow: inset 0 2px 0 #d5a66d !important;',
    '}',
    '.tabbrowser-tab .tab-label {',
    '  color: #c6ad94 !important;',
    '  font-size: 12px !important;',
    '  font-weight: 500 !important;',
    '}',
    '.tabbrowser-tab[selected] .tab-label {',
    '  color: #faf2e8 !important;',
    '  font-weight: 650 !important;',
    '}',
    '.tabbrowser-tab .tab-icon-image { border-radius: 4px !important; }',
    '.tab-close-button { border-radius: 50% !important; }',
    '/* Chrome-like navigation toolbar and rounded address field */',
    '#nav-bar {',
    '  min-height: 48px !important;',
    '  padding: 4px 10px !important;',
    '  border: 0 !important;',
    '  background: #251205 !important;',
    '}',
    '#nav-bar toolbarbutton, #TabsToolbar toolbarbutton, #PersonalToolbar toolbarbutton {',
    '  border-radius: 9px !important;',
    '  transition: background-color 120ms ease !important;',
    '}',
    '#nav-bar toolbarbutton:hover, #TabsToolbar toolbarbutton:hover, #PersonalToolbar toolbarbutton:hover {',
    '  background: #54361f !important;',
    '}',
    '#nav-bar toolbarbutton:active, #nav-bar toolbarbutton[open="true"], #nav-bar toolbarbutton[checked="true"] {',
    '  background: #59351d !important;',
    '}',
    '#nav-bar .toolbarbutton-icon {',
    '  color: #faf2e8 !important;',
    '  fill: #faf2e8 !important;',
    '}',
    '#urlbar, #searchbar {',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif !important;',
    '  font-size: 13px !important;',
    '}',
    '#urlbar-background, #searchbar .searchbar-textbox {',
    '  background: #1d120b !important;',
    '  border: 1px solid #694c34 !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '}',
    '#urlbar[focused="true"] > #urlbar-background {',
    '  background: #302014 !important;',
    '  border-color: #d5a66d !important;',
    '  box-shadow: 0 0 0 2px #d5a66d33 !important;',
    '}',
    '#urlbar-input, #searchbar .searchbar-textbox { color: #faf2e8 !important; }',
    '#identity-box, #tracking-protection-icon-container { border-radius: 8px !important; }',
    '/* Bookmarks bar */',
    '#PersonalToolbar {',
    '  min-height: 34px !important;',
    '  padding: 2px 8px !important;',
    '  border-top: 1px solid #694c34 !important;',
    '}',
    '#PersonalToolbar .toolbarbutton-text {',
    '  color: #e4c8a9 !important;',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif !important;',
    '  font-size: 12px !important;',
    '}',
    '/* Menus, panels and sidebar */',
    'menupopup, panel, #sidebar-box, #sidebar, #sidebar-header {',
    '  color: #faf2e8 !important;',
    '  font-family: "Segoe UI Variable", "Segoe UI", Arial, sans-serif !important;',
    '}',
    'menupopup > menu, menupopup > menuitem {',
    '  min-height: 30px !important;',
    '  margin: 2px 4px !important;',
    '  border-radius: 7px !important;',
    '}',
    'menupopup > menu:hover, menupopup > menuitem:hover, menupopup > menu[_moz-menuactive="true"], menupopup > menuitem[_moz-menuactive="true"] {',
    '  background: #59351d !important;',
    '  color: #ffffff !important;',
    '}',
    '#sidebar-box, #sidebar, #sidebar-header {',
    '  background: #251205 !important;',
    '  color: #faf2e8 !important;',
    '  border-color: #694c34 !important;',
    '}',
    '#statuspanel-label {',
    '  background: #352217 !important;',
    '  border: 1px solid #694c34 !important;',
    '  border-radius: 8px !important;',
    '  color: #faf2e8 !important;',
    '}',
    '/* Schleim SVG toolbar icons: installed automatically into each profile. */',
    '#back-button, #back-button .toolbarbutton-icon { list-style-image: url("icons/back.svg") !important; }',
    '#forward-button, #forward-button .toolbarbutton-icon { list-style-image: url("icons/forward.svg") !important; }',
    '#reload-button, #reload-button .toolbarbutton-icon { list-style-image: url("icons/reload.svg") !important; }',
    '#stop-button, #stop-button .toolbarbutton-icon { list-style-image: url("icons/stop.svg") !important; }',
    '#home-button, #home-button .toolbarbutton-icon { list-style-image: url("icons/home.svg") !important; }',
    '#downloads-button, #downloads-button .toolbarbutton-icon { list-style-image: url("icons/download.svg") !important; }',
    '#bookmarks-menu-button, #bookmarks-menu-button .toolbarbutton-icon { list-style-image: url("icons/bookmark.svg") !important; }',
    '#unified-extensions-button, #unified-extensions-button .toolbarbutton-icon { list-style-image: url("icons/extensions.svg") !important; }',
    '#PanelUI-menu-button, #PanelUI-menu-button .toolbarbutton-icon { list-style-image: url("icons/menu.svg") !important; }',
    '#tabs-newtab-button, #tabs-newtab-button .toolbarbutton-icon { list-style-image: url("icons/new-tab.svg") !important; }',
    '/* Remove Firefox-specific toolbar shortcuts from the visible browser chrome. */',
    '#firefox-view-button, #fxa-toolbar-menu-button, #pocket-button { display: none !important; }',
    '/* END SCHLEIM BROWSER MANAGED THEME */',
    ''
  ].join('\n');
}

function mergeManagedFirefoxUserChromeCss(currentCss) {
  const startMarker = '/* BEGIN SCHLEIM BROWSER MANAGED THEME */';
  const endMarker = '/* END SCHLEIM BROWSER MANAGED THEME */';
  const managedCss = createFirefoxUserChromeCss();
  const source = String(currentCss || '');
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (start >= 0 && end >= start) {
    return source.slice(0, start) + managedCss + source.slice(end + endMarker.length);
  }

  // Upgrade the previous one-piece theme generated by version 0.2.3.
  const legacyMarker = '/* Managed by Schleim Browser. UI colors and branding. */';
  const legacyStart = source.indexOf(legacyMarker);
  const preserved = legacyStart >= 0 ? source.slice(0, legacyStart) : source;
  return [preserved.trimEnd(), managedCss].filter(Boolean).join('\n\n') + '\n';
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
  const iconsDirectory = path.join(chromeDirectory, 'icons');
  fs.mkdirSync(iconsDirectory, { recursive: true });

  // Use the existing Schleim Browser application icon inside the Firefox chrome.
  // This changes only profile theme assets, never the signed Firefox binaries.
  const brandIconSource = path.join(__dirname, 'assets', 'icon.png');
  if (fs.existsSync(brandIconSource)) {
    fs.copyFileSync(brandIconSource, path.join(iconsDirectory, 'schleim-browser.png'));
  }
  for (const [fileName, svg] of Object.entries(SCHLEIM_CHROME_ICONS)) {
    fs.writeFileSync(path.join(iconsDirectory, fileName), svg, { encoding: 'utf8', mode: 0o600 });
  }

  const userChrome = path.join(chromeDirectory, 'userChrome.css');
  const currentCss = fs.existsSync(userChrome) ? fs.readFileSync(userChrome, 'utf8') : '';
  const nextCss = mergeManagedFirefoxUserChromeCss(currentCss);
  if (nextCss !== currentCss) {
    const temporaryCss = userChrome + '.tmp';
    fs.writeFileSync(temporaryCss, nextCss, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(temporaryCss, userChrome);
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

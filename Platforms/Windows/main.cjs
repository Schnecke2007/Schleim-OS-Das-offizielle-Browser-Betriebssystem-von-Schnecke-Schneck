'use strict';

const {
  app, BrowserWindow, WebContentsView, ipcMain, session, Menu, dialog,
  clipboard, shell, safeStorage, Notification
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { safeHttpUrl, normalizeAddressInput, cleanProfileName, findHttpUrlInArgs } = require('./browser-utils.cjs');
const { BrowserDataStore } = require('./browser-data.cjs');
const { PasswordVault } = require('./password-vault.cjs');
const { WindowsVpnManager } = require('./windows-vpn-manager.cjs');
const { SchleimCloudSync, collectExtensionFiles } = require('./cloud-sync.cjs');
const { ExtensionManager } = require('./extension-manager.cjs');
const {
  findFirefoxExecutable,
  ensureFirefoxProfile,
  isFirefoxProfileLocked,
  collectFirefoxProfileFiles,
  restoreFirefoxProfileFiles
} = require('./firefox-profile.cjs');

const APP_ID = 'de.schneckeschneck.schleimbrowser';
const UPDATE_MANIFEST_URL = 'https://raw.githubusercontent.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/main/Updates/manifest.json';
const PROFILE_FILE = path.join(app.getPath('userData'), 'profiles.json');
const PROFILE_DATA_DIR = path.join(app.getPath('userData'), 'profile-data');
const EXTENSION_DIR = app.isPackaged
  ? path.join(process.resourcesPath, 'extension')
  : path.resolve(__dirname, '../../extension');

app.setAppUserModelId(APP_ID);

// A protocol launch must reach the running instance so the requested URL
// opens in the selected Schleim profile instead of starting another manager.
const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', async (_event, commandLine) => {
    const requestedUrl = findHttpUrlInArgs(commandLine);
    if (requestedUrl) {
      try { await openDefaultBrowserUrl(requestedUrl); }
      catch (error) { console.error('[Schleim Browser URL handler]', error); }
      return;
    }
    const target = [...profileWindows.values()].find(window => window && !window.isDestroyed()) || pickerWindow;
    if (target && !target.isDestroyed()) target.focus();
  });
}

let pickerWindow = null;
const profileSessions = new Map();
const profileWindows = new Map();
const dataStores = new Map();
const commandHandlers = new Map();
const accountWindows = new Map();
const accountWindowByWebContents = new Map();
let defaultAppRegisteredCache = null;

function compareVersions(left, right) {
  const a = String(left).split('.').map(Number);
  const b = String(right).split('.').map(Number);
  if ([...a, ...b].some(part => !Number.isInteger(part) || part < 0)) return 0;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (a[index] || 0) - (b[index] || 0);
    if (difference) return Math.sign(difference);
  }
  return 0;
}

function getBundledFirefoxVersion() {
  const runtimeDirectory = app.isPackaged
    ? path.join(process.resourcesPath, 'firefox')
    : path.join(__dirname, 'vendor', 'firefox');
  const metadataPath = path.join(runtimeDirectory, 'firefox-runtime.json');
  try {
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    const version = String(metadata.version || '').trim();
    if (/^\\d+(?:\\.\\d+){1,3}$/.test(version)) return version;
  } catch (error) {
    console.warn('[Schleim Browser Firefox runtime metadata]', error);
  }
  return '0.0.0';
}

let updateCheckRunning = false;
async function checkForUpdates({ manual = false, repair = false } = {}) {
  if (!app.isPackaged || updateCheckRunning) return false;
  updateCheckRunning = true;
  try {
    const response = await fetch(UPDATE_MANIFEST_URL, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const manifest = await response.json();
    const update = manifest?.windows;
    const latest = update?.version;
    const versionParts = String(latest || '').split('.');
    if (versionParts.length < 2 || versionParts.length > 4 ||
        versionParts.some(part => !part || [...part].some(character => character < '0' || character > '9'))) {
      throw new Error('Das Windows-Update-Manifest enthält keine gültige Versionsnummer.');
    }
    const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
    const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_DIR);
    const downloadUrl = isPortable ? update?.[arch]?.portableUrl : update?.[arch]?.installerUrl;
    let parsedDownloadUrl;
    try { parsedDownloadUrl = new URL(String(downloadUrl || '')); } catch {}
    if (parsedDownloadUrl?.protocol !== 'https:' || parsedDownloadUrl.hostname !== 'github.com' ||
        !parsedDownloadUrl.pathname.startsWith('/Schnecke2007/')) {
      throw new Error('Im Update-Manifest fehlt ein vertrauenswürdiger Windows-Installer für ' + arch + '.');
    }
    const installedFirefox = getBundledFirefoxVersion();
    const latestFirefox = String(update?.firefoxVersion || '');
    const validFirefoxVersion = /^\\d+(?:\\.\\d+){1,3}$/.test(latestFirefox);
    const hasFirefoxUpdate = validFirefoxVersion && compareVersions(latestFirefox, installedFirefox) > 0;
    const hasBrowserUpdate = compareVersions(latest, app.getVersion()) > 0;
    if (!repair && !hasBrowserUpdate && !hasFirefoxUpdate) {
      if (manual) {
        await dialog.showMessageBox({
          type: 'info',
          title: 'Schleim Browser – Keine Updates',
          message: 'Schleim Browser und Mozilla Firefox sind aktuell.',
          detail: 'Schleim Browser: ' + app.getVersion() + ' · Firefox: ' + installedFirefox + ' · Windows ' + arch + '.'
        });
      }
      return false;
    }
    const title = repair ? 'Schleim Browser reparieren' : hasFirefoxUpdate && !hasBrowserUpdate
      ? 'Mozilla Firefox – Engine-Update verfügbar'
      : 'Schleim Browser – Update verfügbar';
    const message = repair
      ? 'Die aktuelle Installationsdatei wird geöffnet.'
      : hasFirefoxUpdate && !hasBrowserUpdate
        ? 'Mozilla Firefox ' + latestFirefox + ' ist verfügbar. Die Schleim-Browser-Version bleibt unverändert.'
        : 'Schleim Browser ' + latest + (hasFirefoxUpdate ? ' mit Mozilla Firefox ' + latestFirefox : '') + ' ist verfügbar.';
    const detail = 'Schleim Browser: ' + app.getVersion() + ' → ' + latest +
      ' · Firefox: ' + installedFirefox + (validFirefoxVersion ? ' → ' + latestFirefox : ' · keine Mozilla-Version im Update-Katalog') +
      ' · Windows ' + arch + '. Die lokalen Browserprofile bleiben bei einer normalen Installation erhalten.';
    const result = await dialog.showMessageBox({
      type: 'info',
      title,
      message,
      detail,
      buttons: ['Abbrechen', repair ? 'Installation starten' : 'Update herunterladen'],
      defaultId: 1,
      cancelId: 0
    });
    if (result.response === 1) await shell.openExternal(downloadUrl);
    return result.response === 1;
  } catch (error) {
    console.warn('[Schleim Browser updater]', error);
    if (manual || repair) {
      await dialog.showMessageBox({
        type: 'error',
        title: 'Schleim Browser – Updateprüfung fehlgeschlagen',
        message: 'Die Update-Informationen konnten nicht geladen werden.',
        detail: String(error.message || error)
      });
    }
    return false;
  } finally {
    updateCheckRunning = false;
  }
}

function readProfiles() {
  try {
    const data = JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8'));
    if (!Array.isArray(data.profiles)) return [];
    return data.profiles.filter(profile =>
      profile &&
      /^[a-f0-9-]{36}$/i.test(profile.id) &&
      typeof profile.name === 'string' &&
      profile.name.trim().length > 0
    );
  } catch {
    return [];
  }
}

function writeProfiles(profiles) {
  fs.mkdirSync(path.dirname(PROFILE_FILE), { recursive: true });
  const temporary = PROFILE_FILE + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify({ schemaVersion: 1, profiles }, null, 2), { mode: 0o600 });
  fs.renameSync(temporary, PROFILE_FILE);
}

function getProfileSession(id, guest = false) {
  if (guest) {
    // No persist: prefix: guest storage exists only in memory and disappears when the session is destroyed.
    return session.fromPartition('schleim-guest-' + crypto.randomUUID());
  }
  if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error('Ungültiges Profil.');
  if (!profileSessions.has(id)) {
    profileSessions.set(id, session.fromPartition('persist:schleim-profile-' + id));
  }
  return profileSessions.get(id);
}

function getDataStore(profile, guest) {
  const key = guest ? 'guest:' + profile.id : profile.id;
  if (!dataStores.has(key)) {
    dataStores.set(key, new BrowserDataStore(PROFILE_DATA_DIR, profile.id, guest));
  }
  return dataStores.get(key);
}

function readBrowserSettings(profileDirectory, guest = false) {
  if (guest) return { desktopMode: true };
  try {
    const value = JSON.parse(fs.readFileSync(path.join(profileDirectory, 'browser-settings-v1.json'), 'utf8'));
    return { desktopMode: value.desktopMode !== false };
  } catch {
    return { desktopMode: true };
  }
}

function persistBrowserSettings(state) {
  if (!state || state.guest || !state.profileDirectory) return;
  const filePath = path.join(state.profileDirectory, 'browser-settings-v1.json');
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const temporary = filePath + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify({ schemaVersion: 1, desktopMode: state.desktopMode !== false }, null, 2), { mode: 0o600 });
  fs.renameSync(temporary, filePath);
}

function applyTabUserAgent(tab, desktopMode) {
  if (!tab || tab.view.webContents.isDestroyed()) return;
  const webContents = tab.view.webContents;
  if (desktopMode) {
    webContents.setUserAgent(tab.desktopUserAgent || app.userAgentFallback);
    return;
  }
  const chromeVersion = process.versions.chrome || '120.0.0.0';
  webContents.setUserAgent(
    'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/' +
    chromeVersion + ' Mobile Safari/537.36'
  );
}

function sendToChrome(win, channel, value) {
  if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) {
    win.webContents.send(channel, value);
  }
}

function safeDisplayName(value) {
  return String(value || '').replace(/[\u0000-\u001f]/g, '').slice(0, 300);
}

function createPicker() {
  if (pickerWindow && !pickerWindow.isDestroyed()) {
    pickerWindow.focus();
    return pickerWindow;
  }
  pickerWindow = new BrowserWindow({
    width: 560,
    height: 720,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    minWidth: 460,
    minHeight: 560,
    title: 'Schleim Browser – Profilauswahl',
    backgroundColor: '#251205',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  pickerWindow.loadFile(path.join(__dirname, 'profile-picker.html'));
  pickerWindow.on('closed', () => { pickerWindow = null; });
  return pickerWindow;
}

async function loadExtension(profileSession) {
  const manifestPath = path.join(EXTENSION_DIR, 'manifest.json');
  if (!fs.existsSync(manifestPath)) throw new Error('Gemeinsame Schleim-OS-Extension fehlt.');
  const existing = profileSession.extensions.getAllExtensions().find(extension =>
    extension.name?.includes('Schleim OS')
  );
  return existing || profileSession.extensions.loadExtension(EXTENSION_DIR, { allowFileAccess: false });
}

function installSessionHandlers(profileSession, controller) {
  if (profileSession.__schleimHandlersInstalled) {
    profileSession.__schleimController = controller;
    return;
  }
  profileSession.__schleimHandlersInstalled = true;
  profileSession.__schleimController = controller;

  profileSession.on('will-download', async (event, item) => {
    const current = profileSession.__schleimController;
    const owner = current?.window;
    if (!owner || owner.isDestroyed()) {
      item.cancel();
      return;
    }
    const suggestedName = path.basename(item.getFilename() || 'download');
    const result = await dialog.showSaveDialog(owner, {
      title: 'Download speichern',
      defaultPath: path.join(app.getPath('downloads'), suggestedName),
      buttonLabel: 'Speichern'
    });
    if (result.canceled || !result.filePath) {
      item.cancel();
      return;
    }

    item.setSavePath(result.filePath);
    const downloadId = crypto.randomUUID();
    const snapshot = () => ({
      id: downloadId,
      filename: path.basename(result.filePath),
      path: result.filePath,
      receivedBytes: item.getReceivedBytes(),
      totalBytes: item.getTotalBytes(),
      percent: item.getTotalBytes() > 0
        ? Math.min(100, Math.round(item.getReceivedBytes() / item.getTotalBytes() * 100))
        : null,
      state: item.isPaused() ? 'paused' : 'downloading'
    });
    const publish = record => {
      const ownerWindow = profileSession.__schleimController?.window;
      if (ownerWindow && !ownerWindow.isDestroyed()) {
        const downloads = ownerWindow.__schleimState.downloads;
        const index = downloads.findIndex(existing => existing.id === record.id);
        if (index >= 0) downloads[index] = record;
        else downloads.push(record);
        sendToChrome(ownerWindow, 'download:changed', record);
      }
    };
    publish(snapshot());
    item.on('updated', () => publish(snapshot()));
    item.once('done', (_doneEvent, state) => {
      const completed = {
        ...snapshot(),
        state,
        percent: state === 'completed' ? 100 : snapshot().percent
      };
      publish(completed);
      if (state === 'completed') {
        sendToChrome(profileSession.__schleimController?.window, 'browser:toast', 'Download gespeichert: ' + completed.filename);
      }
    });
  });
}

function buildPageMenu(win, tab, dataStore, params) {
  const items = [];
  if (params.linkURL && safeHttpUrl(params.linkURL)) {
    items.push(
      { label: 'Link in neuem Tab öffnen', click: () => createTab(win, tab, params.linkURL) },
      { label: 'Linkadresse kopieren', click: () => clipboard.writeText(params.linkURL) }
    );
  }
  if (params.srcURL && safeHttpUrl(params.srcURL)) {
    items.push(
      { label: 'Medienadresse kopieren', click: () => clipboard.writeText(params.srcURL) },
      { label: 'Medium herunterladen …', click: () => tab.view.webContents.downloadURL(params.srcURL) }
    );
  }
  if (items.length) items.push({ type: 'separator' });
  if (params.selectionText) {
    items.push({ label: 'Auswahl kopieren', role: 'copy' });
    items.push({
      label: 'Auswahl im Web suchen',
      click: () => createTab(win, tab, 'https://www.google.com/search?q=' + encodeURIComponent(params.selectionText))
    });
  }
  items.push(
    { label: 'Diese Seite als Lesezeichen speichern', click: () => addBookmark(win, dataStore, tab.url, tab.title) },
    { label: 'Seitenadresse kopieren', click: () => clipboard.writeText(tab.url || '') },
    { label: 'Drucken …', click: () => tab.view.webContents.print({ printBackground: true }) }
  );
  if (items.length) Menu.buildFromTemplate(items).popup({ window: win });
}

function notifyBrowserData(win, store) {
  sendToChrome(win, 'browser:data', {
    bookmarks: store.getBookmarks(),
    history: store.getHistory()
  });
}

function addBookmark(win, store, url, title) {
  try {
    const bookmarks = store.addBookmark(url, title);
    sendToChrome(win, 'browser:bookmarks', bookmarks);
    sendToChrome(win, 'browser:toast', 'Lesezeichen gespeichert.');
  } catch (error) {
    sendToChrome(win, 'browser:error', error.message);
  }
}

function createMenu(win, actions) {
  return Menu.buildFromTemplate([
    {
      label: 'Datei',
      submenu: [
        { label: 'Neuer Tab', accelerator: 'Ctrl+T', click: actions.newTab },
        { label: 'Tab schließen', accelerator: 'Ctrl+W', click: actions.closeTab },
        { type: 'separator' },
        { label: 'Neues Profil / Benutzer wechseln', click: actions.switchProfile },
        { label: 'Schleim-Konto öffnen', click: actions.openAccount },
        { type: 'separator' },
        { label: 'Downloads', accelerator: 'Ctrl+J', click: actions.downloads },
        { label: 'Beenden', role: 'quit' }
      ]
    },
    {
      label: 'Bearbeiten',
      submenu: [
        { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
        { type: 'separator' },
        { label: 'Auf Seite suchen', accelerator: 'Ctrl+F', click: actions.find },
        { label: 'Lesezeichen speichern', accelerator: 'Ctrl+D', click: actions.bookmark },
        { label: 'Drucken …', accelerator: 'Ctrl+P', click: actions.print }
      ]
    },
    {
      label: 'Ansicht',
      submenu: [
        { label: 'Neu laden', accelerator: 'F5', click: actions.reload },
        { label: 'Startseite', accelerator: 'Alt+Home', click: actions.home },
        { type: 'separator' },
        { label: 'Vergrößern', accelerator: 'Ctrl+=', click: () => actions.zoom(1) },
        { label: 'Verkleinern', accelerator: 'Ctrl+-', click: () => actions.zoom(-1) },
        { label: 'Zurücksetzen', accelerator: 'Ctrl+0', click: () => actions.zoom(0) },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Lesezeichen',
      submenu: [
        { label: 'Diese Seite speichern', accelerator: 'Ctrl+D', click: actions.bookmark },
        { label: 'Lesezeichen anzeigen', click: actions.showBookmarks },
        { label: 'Verlauf anzeigen', click: actions.showHistory }
      ]
    },
    {
      label: 'Hilfe',
      submenu: [
        { label: 'Über Schleim Browser', click: () => dialog.showMessageBox(win, {
          type: 'info',
          title: 'Über Schleim Browser',
          message: 'Schleim Browser für Windows',
          detail: 'Die Windows-Desktop-Ausgabe der gemeinsamen Schleim-OS-Oberfläche.'
        }) },
        { label: 'Projekt auf GitHub öffnen', click: () => shell.openExternal('https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck') }
      ]
    }
  ]);
}

async function createTab(win, sourceTab, initialUrl) {
  const state = win.__schleimState;
  const id = String(state.nextTabId++);
  const startUrl = safeHttpUrl(initialUrl) || (String(initialUrl || '').startsWith('chrome-extension://') ? initialUrl : state.home);
  const view = new WebContentsView({
    webPreferences: {
      session: state.profileSession,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  const tab = {
    id,
    view,
    desktopUserAgent: view.webContents.getUserAgent(),
    title: 'Neuer Tab',
    url: startUrl,
    attached: false
  };
  if (state.desktopMode === false) applyTabUserAgent(tab, false);
  state.tabs.push(tab);
  switchTab(win, id);

  view.webContents.on('page-title-updated', (event, title) => {
    event.preventDefault();
    tab.title = safeDisplayName(title) || 'Schleim Browser';
    sendTabSnapshot(win);
  });
  const updateUrl = () => {
    tab.url = view.webContents.getURL() || startUrl;
    sendTabSnapshot(win);
  };
  view.webContents.on('did-navigate', updateUrl);
  view.webContents.on('did-navigate-in-page', updateUrl);
  view.webContents.on('did-finish-load', () => {
    updateUrl();
    if (!state.guest) {
      const store = state.dataStore;
      if (safeHttpUrl(tab.url)) store.addHistory(tab.url, tab.title);
      notifyBrowserData(win, store);
    }
  });
  view.webContents.setWindowOpenHandler(({ url: targetUrl }) => {
    if (safeHttpUrl(targetUrl)) {
      createTab(win, tab, targetUrl).catch(error => sendToChrome(win, 'browser:error', error.message));
    } else if (String(targetUrl).startsWith('mailto:')) {
      shell.openExternal(targetUrl);
    }
    return { action: 'deny' };
  });
  view.webContents.on('will-navigate', (event, targetUrl) => {
    if (String(targetUrl).startsWith('chrome-extension://') || safeHttpUrl(targetUrl)) return;
    event.preventDefault();
  });
  view.webContents.on('context-menu', (_event, params) => buildPageMenu(win, tab, state.dataStore, params));
  await view.webContents.loadURL(startUrl);
  updateUrl();
  return tab;
}

function sendTabSnapshot(win) {
  const state = win.__schleimState;
  if (!state || win.isDestroyed()) return;
  const tabs = state.tabs.map(tab => ({
    id: tab.id,
    title: tab.title,
    url: tab.url,
    active: tab.id === state.activeTabId
  }));
  sendToChrome(win, 'tabs:changed', tabs);
}

function setViewportBounds(win) {
  const state = win.__schleimState;
  if (!state) return;
  const [width, height] = win.getContentSize();
  const toolbarHeight = 134;
  const panelHeight = state.panel ? 250 : 0;
  // The native child BrowserView is painted above the chrome WebContents.
  // Reserve enough room for the open HTML menu so it remains fully clickable and scrollable.
  const menuBottom = state.menuOpen ? Math.min(Math.max(toolbarHeight, height - 8), 528) : 0;
  const viewportTop = Math.max(toolbarHeight + panelHeight, menuBottom);
  for (const tab of state.tabs) {
    if (tab.id === state.activeTabId) {
      tab.view.setBounds({
        x: 0,
        y: viewportTop,
        width,
        height: Math.max(0, height - viewportTop)
      });
    }
  }
}

function switchTab(win, id) {
  const state = win.__schleimState;
  const target = state.tabs.find(tab => tab.id === String(id));
  if (!target) return;
  const previous = state.tabs.find(tab => tab.id === state.activeTabId);
  if (previous && previous.id !== target.id && previous.attached) {
    win.contentView.removeChildView(previous.view);
    previous.attached = false;
  }
  if (!target.attached) {
    win.contentView.addChildView(target.view);
    target.attached = true;
  }
  state.activeTabId = target.id;
  persistOpenTabs(win);
  setViewportBounds(win);
  sendTabSnapshot(win);
  sendToChrome(win, 'browser:active-url', target.url);
}

function persistOpenTabs(win) {
  const state = win.__schleimState;
  if (!state || state.guest) return;
  const saved = state.tabs
    .map(tab => ({ url: safeHttpUrl(tab.url) ? tab.url : null, title: tab.title || '', active: tab.id === state.activeTabId }))
    .filter(tab => tab.url)
    .slice(-20);
  state.dataStore.saveTabs(saved);
}

function closeTab(win, id) {
  const state = win.__schleimState;
  const index = state.tabs.findIndex(tab => tab.id === String(id));
  if (index < 0) return;
  const [tab] = state.tabs.splice(index, 1);
  if (tab.attached) win.contentView.removeChildView(tab.view);
  if (!tab.view.webContents.isDestroyed()) tab.view.webContents.close();
  if (state.activeTabId === tab.id) {
    state.activeTabId = null;
    const next = state.tabs[Math.min(index, state.tabs.length - 1)] || state.tabs[0];
    if (next) switchTab(win, next.id);
    else createTab(win, null, state.home).catch(error => sendToChrome(win, 'browser:error', error.message));
  }
  persistOpenTabs(win);
  sendTabSnapshot(win);
}

function openToolPanel(win, panel) {
  const state = win.__schleimState;
  state.panel = state.panel === panel ? null : panel;
  sendToChrome(win, 'browser:panel', state.panel);
  if (state.panel === 'bookmarks') sendToChrome(win, 'browser:bookmarks', state.dataStore.getBookmarks());
  if (state.panel === 'history') sendToChrome(win, 'browser:history', state.dataStore.getHistory());
  if (state.panel === 'downloads') sendToChrome(win, 'browser:downloads', state.downloads);
  if (state.panel === 'passwords') sendToChrome(win, 'browser:passwords', state.passwordVault ? state.passwordVault.list() : []);
  if (state.panel === 'vpn') sendToChrome(win, 'browser:vpn-profiles', state.vpnManager ? state.vpnManager.list() : []);
  setViewportBounds(win);
}

async function savePdf(win, webContents) {
  const result = await dialog.showSaveDialog(win, {
    title: 'Webseite als PDF speichern',
    defaultPath: path.join(app.getPath('downloads'), 'Schleim-Browser-Seite.pdf'),
    filters: [{ name: 'PDF-Datei', extensions: ['pdf'] }]
  });
  if (result.canceled || !result.filePath) return;
  const pdf = await webContents.printToPDF({ printBackground: true, pageSize: 'A4' });
  fs.writeFileSync(result.filePath, pdf);
  sendToChrome(win, 'browser:toast', 'PDF gespeichert.');
}

function firefoxProfileDirectory(profileId, guest = false) {
  const base = guest
    ? path.join(app.getPath('temp'), 'Schleim-Browser-Guest-' + String(profileId))
    : path.join(PROFILE_DATA_DIR, String(profileId));
  return path.join(base, 'firefox-profile');
}

function getFirefoxExecutable() {
  const bundledPath = app.isPackaged
    ? path.join(process.resourcesPath, 'firefox', 'firefox.exe')
    : path.join(__dirname, 'vendor', 'firefox', 'firefox.exe');
  if (fs.existsSync(bundledPath)) return bundledPath;
  // Development fallback only. Packaged builds must never depend on a system Firefox install.
  return app.isPackaged ? null : findFirefoxExecutable();
}

function cleanupGuestProfile(state) {
  if (!state?.guest || !state.firefoxProfileDirectory || !state.profileDirectory || state.guestCleanupInterval) return;
  const removeIfUnlocked = () => {
    if (isFirefoxProfileLocked(state.firefoxProfileDirectory)) return;
    clearInterval(state.guestCleanupInterval);
    state.guestCleanupInterval = null;
    fs.rmSync(state.profileDirectory, { recursive: true, force: true });
  };
  removeIfUnlocked();
  if (!state.guestCleanupInterval && fs.existsSync(state.profileDirectory)) {
    state.guestCleanupInterval = setInterval(removeIfUnlocked, 1500);
    state.guestCleanupInterval.unref?.();
  }
}

function cleanupStaleGuestProfiles() {
  const tempDirectory = app.getPath('temp');
  let entries = [];
  try { entries = fs.readdirSync(tempDirectory, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    if (!entry.isDirectory() || !/^Schleim-Browser-Guest-[a-f0-9-]{36}$/i.test(entry.name)) continue;
    const directory = path.join(tempDirectory, entry.name);
    const firefoxProfile = path.join(directory, 'firefox-profile');
    if (!isFirefoxProfileLocked(firefoxProfile)) {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  }
}

function writeUserRegistryValue(key, name, value) {
  const args = ['add', key];
  if (name === '') args.push('/ve');
  else args.push('/v', name);
  args.push('/t', 'REG_SZ', '/d', String(value), '/f');
  execFileSync('reg.exe', args, {
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'pipe'],
    timeout: 10000
  });
}

function isWindowsDefaultAppRegistered() {
  if (process.platform !== 'win32') return false;
  if (defaultAppRegisteredCache !== null) return defaultAppRegisteredCache;
  try {
    execFileSync('reg.exe', [
      'query', 'HKCU\\Software\\RegisteredApplications', '/v', 'Schleim Browser'
    ], { windowsHide: true, stdio: 'ignore', timeout: 5000 });
    defaultAppRegisteredCache = true;
    return true;
  } catch {
    defaultAppRegisteredCache = false;
    return false;
  }
}

function registerWindowsDefaultBrowser() {
  if (process.platform !== 'win32') {
    throw new Error('Die Standardbrowser-Registrierung ist nur unter Windows verfügbar.');
  }
  const executable = process.execPath;
  const commandArguments = app.isPackaged
    ? ['"%1"']
    : ['"' + path.resolve(process.argv[1] || __filename) + '"', '"%1"'];
  const command = '"' + executable + '" ' + commandArguments.join(' ');
  const icon = '"' + executable + '",0';
  const classes = 'HKCU\\Software\\Classes\\';
  const capabilities = 'HKCU\\Software\\SchneckeSchneck\\SchleimBrowser\\Capabilities';

  for (const [scheme, progId] of [['http', 'SchleimBrowserHTTP'], ['https', 'SchleimBrowserHTTPS']]) {
    const prog = classes + progId;
    writeUserRegistryValue(prog, '', 'Schleim Browser ' + scheme.toUpperCase());
    writeUserRegistryValue(prog, 'URL Protocol', '');
    writeUserRegistryValue(prog + '\\DefaultIcon', '', icon);
    writeUserRegistryValue(prog + '\\shell\\open\\command', '', command);
    writeUserRegistryValue(capabilities + '\\URLAssociations', scheme, progId);
  }
  writeUserRegistryValue(capabilities, 'ApplicationName', 'Schleim Browser');
  writeUserRegistryValue(capabilities, 'ApplicationDescription', 'Schleim Browser öffnet Webseiten über das ausgewählte Schleim-Profil in Mozilla Firefox.');
  writeUserRegistryValue('HKCU\\Software\\RegisteredApplications', 'Schleim Browser',
    'Software\\SchneckeSchneck\\SchleimBrowser\\Capabilities');
  defaultAppRegisteredCache = true;

  // Notify the Windows shell that this user now has a browser capable of handling HTTP(S).
  try {
    execFileSync('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command',
      'Add-Type -Namespace Win32 -Name ShellNotify -MemberDefinition \'[System.Runtime.InteropServices.DllImport("shell32.dll")] public static extern void SHChangeNotify(int eventId, uint flags, System.IntPtr item1, System.IntPtr item2);\'; [Win32.ShellNotify]::SHChangeNotify(0x08000000, 0, [System.IntPtr]::Zero, [System.IntPtr]::Zero)'
    ], { windowsHide: true, stdio: 'ignore', timeout: 10000 });
  } catch (error) {
    console.warn('[Schleim Browser] Windows shell refresh notification failed:', error.message || error);
  }
  return true;
}

function getManagerStatus(state) {
  const firefoxExe = getFirefoxExecutable();
  const running = Boolean(
    (state.firefoxProcess && state.firefoxProcess.exitCode === null && !state.firefoxProcess.killed) ||
    isFirefoxProfileLocked(state.firefoxProfileDirectory)
  );
  return {
    profileId: state.profile.id,
    profileName: state.profile.name,
    guest: state.guest,
    windows: process.platform === 'win32',
    defaultAppRegistered: isWindowsDefaultAppRegistered(),
    firefoxInstalled: Boolean(firefoxExe),
    firefoxRunning: running,
    firefoxExecutable: firefoxExe || '',
    account: state.cloudSync?.getAccount() || null,
    hasPassphrase: Boolean(state.cloudSync?.hasPassphrase()),
    vpnProfileCount: state.vpnManager ? state.vpnManager.profileNames().length : 0,
    notificationsSupported: Notification.isSupported(),
    defaultHttpHandler: process.platform === 'win32' && app.isDefaultProtocolClient('http'),
    defaultHttpsHandler: process.platform === 'win32' && app.isDefaultProtocolClient('https')
  };
}

function notifyProfileWindows(state) {
  const status = getManagerStatus(state);
  const manager = state.managerWindow;
  if (manager && !manager.isDestroyed() && !manager.webContents.isDestroyed()) {
    manager.webContents.send('manager:status-changed', status);
  }
  const account = accountWindows.get(state.profile.id);
  if (account && !account.window.isDestroyed() && !account.window.webContents.isDestroyed()) {
    account.window.webContents.send('account:status-changed', getAccountStatus(state));
  }
}

function getAccountStatus(state) {
  return {
    profileId: state.profile.id,
    profileName: state.profile.name,
    account: state.cloudSync?.getAccount() || null,
    hasPassphrase: Boolean(state.cloudSync?.hasPassphrase()),
    firefoxRunning: isFirefoxProfileLocked(state.firefoxProfileDirectory) ||
      Boolean(state.firefoxProcess && state.firefoxProcess.exitCode === null && !state.firefoxProcess.killed),
    vpnProfileCount: state.vpnManager ? state.vpnManager.profileNames().length : 0
  };
}

function getManagerState(event) {
  const win = BrowserWindow.fromWebContents(event.sender);
  const state = win && win.__schleimState;
  if (!state || win !== state.managerWindow) throw new Error('Das Schleim-Browser-Profil ist nicht verfügbar.');
  return { win, state };
}

function openAccountWindow(parentWindow) {
  const state = parentWindow?.__schleimState;
  if (!state || state.guest || !state.cloudSync) {
    throw new Error('Das Schleim-Konto ist im Gastmodus nicht verfügbar.');
  }
  const existing = accountWindows.get(state.profile.id);
  if (existing && !existing.window.isDestroyed()) {
    existing.window.focus();
    return existing.window;
  }
  const window = new BrowserWindow({
    parent: parentWindow,
    width: 820,
    height: 860,
    minWidth: 680,
    minHeight: 700,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Schleim-Konto – ' + state.profile.name,
    backgroundColor: '#251205',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'account-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  const record = { window, state };
  accountWindows.set(state.profile.id, record);
  accountWindowByWebContents.set(window.webContents.id, record);
  window.on('closed', () => {
    accountWindows.delete(state.profile.id);
    accountWindowByWebContents.delete(window.webContents.id);
  });
  window.loadFile(path.join(__dirname, 'account.html'));
  return window;
}

function accountStateForSender(event) {
  const record = accountWindowByWebContents.get(event.sender.id);
  if (!record || record.window.isDestroyed() || record.state.guest) {
    throw new Error('Das Schleim-Konto-Fenster ist nicht mehr verfügbar.');
  }
  return record;
}

async function startFirefoxForState(state, url = 'about:home') {
  if (state.guest === true && !state.firefoxProfileDirectory) {
    throw new Error('Das temporäre Firefox-Profil ist nicht verfügbar.');
  }
  const executable = getFirefoxExecutable();
  if (!executable) {
    throw new Error(app.isPackaged ? 'Die mitgelieferte Gecko-Laufzeit fehlt. Installiere Schleim Browser erneut.' : 'Firefox wurde nicht gefunden. Für die Entwicklung kannst du Firefox installieren oder die Runtime unter Platforms/Windows/vendor/firefox ablegen.');
  }
  const targetUrl = String(url || 'about:home');
  if (targetUrl !== 'about:home') {
    let parsed;
    try { parsed = new URL(targetUrl); } catch { throw new Error('Die Firefox-Adresse ist ungültig.'); }
    if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Nur HTTP- und HTTPS-Adressen können in Firefox geöffnet werden.');
  }
  ensureFirefoxProfile(state.firefoxProfileDirectory);
  const running = isFirefoxProfileLocked(state.firefoxProfileDirectory);
  const windowMode = state.guest ? '-private-window' : '-new-window';
  const args = running
    ? ['-profile', state.firefoxProfileDirectory, windowMode, targetUrl]
    : ['-no-remote', '-profile', state.firefoxProfileDirectory, windowMode, targetUrl];
  const child = spawn(executable, args, { stdio: 'ignore', windowsHide: false });
  if (!running) state.firefoxProcess = child;
  child.once('error', error => {
    state.firefoxProcess = null;
    const message = 'Die Gecko-Engine konnte nicht gestartet werden: ' + (error.message || error);
    const manager = state.managerWindow;
    if (manager && !manager.isDestroyed() && !manager.webContents.isDestroyed()) {
      manager.webContents.send('manager:error', message);
    }
    notifyProfileWindows(state);
  });
  child.once('exit', () => {
    if (state.firefoxProcess === child) state.firefoxProcess = null;
    cleanupGuestProfile(state);
    notifyProfileWindows(state);
  });
  notifyProfileWindows(state);
  return { opened: true, attached: running };
}

async function openDefaultBrowserUrl(value) {
  const url = safeHttpUrl(value);
  if (!url || process.platform !== 'win32') return false;
  let profiles = readProfiles();
  if (!profiles.length) {
    profiles = [{ id: crypto.randomUUID(), name: 'Standard', createdAt: new Date().toISOString() }];
    writeProfiles(profiles);
  }
  const profile = profiles[0];
  const existing = profileWindows.get(profile.id);
  if (existing && !existing.isDestroyed()) {
    existing.focus();
    await startFirefoxForState(existing.__schleimState, url);
    return true;
  }
  const window = await openProfile(profile, false, false, url);
  if (pickerWindow && !pickerWindow.isDestroyed()) pickerWindow.close();
  return Boolean(window);
}

async function openProfile(profile, guest = false, openAccount = false, initialUrl = null) {
  const profileDirectory = guest
    ? path.join(app.getPath('temp'), 'Schleim-Browser-Guest-' + String(profile.id))
    : path.join(PROFILE_DATA_DIR, profile.id);
  const firefoxProfileDir = firefoxProfileDirectory(profile.id, guest);
  fs.mkdirSync(profileDirectory, { recursive: true });
  const dataStore = getDataStore(profile, guest);
  const cloudSync = guest ? null : new SchleimCloudSync({
    profileDirectory,
    profileId: profile.id,
    profileName: profile.name,
    safeStorage
  });
  const state = {
    profile,
    guest,
    profileDirectory,
    firefoxProfileDirectory: firefoxProfileDir,
    dataStore,
    cloudSync,
    passwordVault: guest ? null : new PasswordVault(path.join(profileDirectory, 'password-vault.enc'), safeStorage),
    vpnManager: guest ? null : new WindowsVpnManager(path.join(profileDirectory, 'vpn-profiles.enc'), safeStorage),
    firefoxProcess: null,
    managerWindow: null
  };
  const win = new BrowserWindow({
    width: 820,
    height: 680,
    minWidth: 680,
    minHeight: 560,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Schleim Browser – ' + (guest ? 'Gast' : profile.name),
    backgroundColor: '#251205',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'manager-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  state.managerWindow = win;
  win.__schleimState = state;
  profileWindows.set(guest ? 'guest:' + profile.id : profile.id, win);
  win.once('ready-to-show', () => { if (!win.isDestroyed()) win.show(); });
  win.on('closed', () => {
    profileWindows.delete(guest ? 'guest:' + profile.id : profile.id);
    if (guest) cleanupGuestProfile(state);
  });
  await win.loadFile(path.join(__dirname, 'manager.html'));
  if (!guest && openAccount) {
    openAccountWindow(win);
  } else if (getManagerStatus(state).firefoxInstalled) {
    await startFirefoxForState(state, initialUrl || 'https://schnecke2007.github.io/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/');
  }
  notifyProfileWindows(state);
  return win;
}

ipcMain.handle('manager:status', event => getManagerStatus(getManagerState(event).state));
ipcMain.handle('manager:test-notification', event => {
  const { state } = getManagerState(event);
  if (!Notification.isSupported()) {
    throw new Error('Windows-Benachrichtigungen werden auf diesem System nicht unterstützt.');
  }
  new Notification({
    title: 'Schleim Browser – Testbenachrichtigung',
    body: 'Die Testbenachrichtigung für das Profil „' + state.profile.name + '“ wurde ausgelöst.',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    silent: false
  }).show();
  return true;
});
ipcMain.handle('manager:set-default-browser', async event => {
  getManagerState(event);
  if (process.platform !== 'win32') {
    throw new Error('Die Standardbrowser-Einstellung ist nur unter Windows verfügbar.');
  }
  registerWindowsDefaultBrowser();
  const executable = process.execPath;
  const args = app.isPackaged ? [] : [path.resolve(process.argv[1] || __filename)];
  app.setAsDefaultProtocolClient('http', executable, args);
  app.setAsDefaultProtocolClient('https', executable, args);
  await shell.openExternal('ms-settings:defaultapps?registeredAppUser=Schleim%20Browser');
  return {
    registered: isWindowsDefaultAppRegistered(),
    http: app.isDefaultProtocolClient('http'),
    https: app.isDefaultProtocolClient('https')
  };
});
ipcMain.handle('manager:open-firefox', async event => {
  const { state } = getManagerState(event);
  return startFirefoxForState(state, 'https://schnecke2007.github.io/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/');
});
ipcMain.handle('manager:open-addons', async event => {
  const { state } = getManagerState(event);
  return startFirefoxForState(state, 'https://addons.mozilla.org/firefox/');
});
ipcMain.handle('manager:open-account', event => {
  const { win } = getManagerState(event);
  return Boolean(openAccountWindow(win));
});
ipcMain.handle('manager:open-profile-folder', async event => {
  const { state } = getManagerState(event);
  ensureFirefoxProfile(state.firefoxProfileDirectory);
  const error = await shell.openPath(state.firefoxProfileDirectory);
  if (error) throw new Error(error);
  return true;
});
ipcMain.handle('manager:profile-picker', () => { createPicker(); return true; });
ipcMain.handle('manager:download-firefox', async () => {
  if (app.isPackaged) return checkForUpdates({ manual: true, repair: true });
  return shell.openExternal('https://www.mozilla.org/firefox/new/');
});

ipcMain.handle('account:status', event => getAccountStatus(accountStateForSender(event).state));
ipcMain.handle('account:begin-login', event => accountStateForSender(event).state.cloudSync.beginDeviceFlow());
ipcMain.handle('account:poll-login', event => accountStateForSender(event).state.cloudSync.pollDeviceFlow());
ipcMain.handle('account:set-passphrase', (event, value) => {
  const { state } = accountStateForSender(event);
  state.cloudSync.setPassphrase(String(value || ''));
  notifyProfileWindows(state);
  return true;
});
ipcMain.handle('account:backup', async event => {
  const { state } = accountStateForSender(event);
  const browserData = {
    bookmarks: state.dataStore.getBookmarks(),
    history: state.dataStore.getHistory(),
    tabs: state.dataStore.getTabs(),
    activeTabIndex: Math.max(0, state.dataStore.getTabs().findIndex(item => item.active)),
    desktopMode: readBrowserSettings(state.profileDirectory).desktopMode !== false
  };
  // Use the exact Android profile.json + ZIP + AES-256-GCM/PBKDF2 envelope
  // and the same profile-v1.enc repository path. Do not upload a Firefox-only archive.
  const passwords = state.passwordVault.exportAll();
  const result = await state.cloudSync.createBackup({
    browserData,
    passwords,
    extensionEntries: []
  });
  const vpn = await state.cloudSync.backupVpnProfiles(state.vpnManager);
  notifyProfileWindows(state);
  return {
    ...result,
    files: browserData.bookmarks.length + browserData.history.length + browserData.tabs.length + passwords.length,
    vpnUploaded: vpn.uploaded
  };
});
ipcMain.handle('account:restore', async event => {
  const { state } = accountStateForSender(event);
  // Android-compatible profile-v1.enc is parsed by the same restoreBackup path
  // used by the Windows browser cloud panel.
  const restored = await state.cloudSync.restoreBackup();
  state.dataStore.replaceData(restored.browserData);
  state.passwordVault.replaceAll(restored.passwords);
  const vpn = await state.cloudSync.restoreVpnProfiles(state.vpnManager);
  notifyProfileWindows(state);
  return {
    bookmarks: restored.browserData.bookmarks.length,
    history: restored.browserData.history.length,
    tabs: restored.browserData.tabs.length,
    passwords: restored.passwords.length,
    vpnImported: vpn.imported,
    vpnReplaced: vpn.replaced
  };
});
ipcMain.handle('account:backup-vpn', async event => {
  const { state } = accountStateForSender(event);
  const result = await state.cloudSync.backupVpnProfiles(state.vpnManager);
  notifyProfileWindows(state);
  return result;
});
ipcMain.handle('account:restore-vpn', async event => {
  const { state } = accountStateForSender(event);
  const result = await state.cloudSync.restoreVpnProfiles(state.vpnManager);
  notifyProfileWindows(state);
  return result;
});
ipcMain.handle('account:sign-out', event => {
  const { state } = accountStateForSender(event);
  state.cloudSync.signOut();
  notifyProfileWindows(state);
  return true;
});
ipcMain.handle('account:open-external', async (event, value) => {
  accountStateForSender(event);
  const url = new URL(String(value || ''));
  if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.pathname !== '/login/device') {
    throw new Error('Nur die offizielle GitHub-Gerätefreigabe kann aus diesem Fenster geöffnet werden.');
  }
  await shell.openExternal(url.href);
  return true;
});

function getWindowStateForSender(event) {
  const win = BrowserWindow.fromWebContents(event.sender);
  const state = win && win.__schleimState;
  if (!state || state.guest || !state.passwordVault) {
    throw new Error('Der Passwortmanager ist im Gastmodus nicht verfügbar.');
  }
  return { win, state };
}
function getCloudWindowState(event) {
  const { win, state } = getWindowStateForSender(event);
  if (!state.cloudSync) throw new Error('Schleim Cloud ist im Gastmodus nicht verfügbar.');
  return { win, state };
}

ipcMain.handle('extensions:list', event => {
  const { state } = getCloudWindowState(event);
  return state.extensionManager.list(state.profileSession.extensions);
});
ipcMain.handle('extensions:install', async event => {
  const { win, state } = getCloudWindowState(event);
  const picked = await dialog.showOpenDialog(win, {
    title: 'Entpackten Erweiterungsordner auswählen',
    properties: ['openDirectory']
  });
  if (picked.canceled || !picked.filePaths[0]) return state.extensionManager.list(state.profileSession.extensions);
  const list = await state.extensionManager.installFromDirectory(picked.filePaths[0], state.profileSession.extensions);
  sendToChrome(win, 'browser:extensions', list);
  return list;
});
ipcMain.handle('extensions:install-xpi', async event => {
  const { win, state } = getCloudWindowState(event);
  const picked = await dialog.showOpenDialog(win, {
    title: 'Mozilla-XPI-Datei auswählen',
    properties: ['openFile'],
    filters: [{ name: 'Firefox Add-on', extensions: ['xpi'] }]
  });
  if (picked.canceled || !picked.filePaths[0]) return state.extensionManager.list(state.profileSession.extensions);
  const confirm = await dialog.showMessageBox(win, {
    type: 'warning',
    title: 'XPI-Erweiterung installieren',
    message: 'Diese Erweiterung wird mit der Chromium-Engine geladen.',
    detail: 'Nur XPI-Dateien mit einer zu Chromium/Electron kompatiblen WebExtension-Manifestdatei funktionieren. Firefox-exklusive APIs sind nicht verfügbar. Installiere nur Add-ons, denen du vertraust.',
    buttons: ['Abbrechen', 'Installieren'],
    defaultId: 0,
    cancelId: 0
  });
  if (confirm.response !== 1) return state.extensionManager.list(state.profileSession.extensions);
  const list = await state.extensionManager.installFromXpiFile(picked.filePaths[0], state.profileSession.extensions);
  sendToChrome(win, 'browser:extensions', list);
  sendToChrome(win, 'browser:toast', 'Kompatible XPI-Erweiterung installiert.');
  return list;
});
ipcMain.handle('extensions:toggle', async (event, id, enabled) => {
  const { win, state } = getCloudWindowState(event);
  const list = await state.extensionManager.setEnabled(String(id || ''), Boolean(enabled), state.profileSession.extensions);
  sendToChrome(win, 'browser:extensions', list);
  return list;
});
ipcMain.handle('extensions:remove', async (event, id) => {
  const { win, state } = getCloudWindowState(event);
  const list = await state.extensionManager.remove(String(id || ''), state.profileSession.extensions);
  sendToChrome(win, 'browser:extensions', list);
  return list;
});

ipcMain.handle('cloud:status', event => {
  const { state } = getCloudWindowState(event);
  return { account: state.cloudSync.getAccount(), hasPassphrase: state.cloudSync.hasPassphrase() };
});
ipcMain.handle('cloud:begin-login', event => getCloudWindowState(event).state.cloudSync.beginDeviceFlow());
ipcMain.handle('cloud:poll-login', event => getCloudWindowState(event).state.cloudSync.pollDeviceFlow());
ipcMain.handle('cloud:set-passphrase', (event, value) => {
  const { state } = getCloudWindowState(event);
  state.cloudSync.setPassphrase(String(value || ''));
  return true;
});
ipcMain.handle('cloud:sign-out', event => {
  const { state } = getCloudWindowState(event);
  state.cloudSync.signOut();
  return true;
});
ipcMain.handle('cloud:sync-vpn', async event => {
  const { win, state } = getCloudWindowState(event);
  if (!state.vpnManager) throw new Error('WireGuard-Profile sind nicht verfügbar.');
  const result = await state.cloudSync.syncVpnProfiles(state.vpnManager);
  sendToChrome(win, 'browser:vpn-profiles', state.vpnManager.list());
  sendToChrome(win, 'browser:toast',
    'VPN-Cloud: ' + result.downloaded + ' geladen · ' + result.uploaded + ' hochgeladen' +
    (result.conflicts ? ' · ' + result.conflicts + ' Konflikte unverändert gelassen' : '')
  );
  return result;
});
ipcMain.handle('cloud:backup', async event => {
  const { win, state } = getCloudWindowState(event);
  persistOpenTabs(win);
  const extensionList = state.extensionManager.list(state.profileSession.extensions);
  const extensionEntries = [];
  for (const item of extensionList) {
    const directory = path.join(state.extensionManager.baseDirectory, item.folder);
    const files = await collectExtensionFiles(directory, 'windows/extensions/' + item.folder);
    extensionEntries.push(...files.map(file => ({ ...file, archiveName: file.name })));
  }
  const result = await state.cloudSync.createBackup({
    browserData: {
      bookmarks: state.dataStore.getBookmarks(),
      history: state.dataStore.getHistory(),
      tabs: state.dataStore.getTabs(),
      activeTabIndex: state.dataStore.getTabs().findIndex(item => item.active),
      desktopMode: state.desktopMode !== false
    },
    passwords: state.passwordVault.exportAll(),
    extensionEntries
  });
  sendToChrome(win, 'browser:toast', 'Verschlüsselte Browser-Sicherung mit der Schleim Cloud synchronisiert.');
  return result;
});
ipcMain.handle('cloud:restore', async event => {
  const { win, state } = getCloudWindowState(event);
  const restored = await state.cloudSync.restoreBackup();

  // Close the live views before replacing their backing profile data.
  for (const tab of [...state.tabs]) {
    if (tab.attached && !win.isDestroyed()) {
      try { win.contentView.removeChildView(tab.view); } catch {}
    }
    if (!tab.view.webContents.isDestroyed()) tab.view.webContents.close();
  }
  state.tabs = [];
  state.activeTabId = null;

  state.dataStore.replaceData(restored.browserData);
  state.desktopMode = restored.desktopMode !== false;
  persistBrowserSettings(state);
  state.passwordVault.replaceAll(restored.passwords);
  if (restored.hasWindowsExtensions) {
    for (const item of state.extensionManager.list(state.profileSession.extensions)) {
      if (state.profileSession.extensions.getExtension(item.id)) state.profileSession.extensions.removeExtension(item.id);
    }
    await state.extensionManager.restoreFromBackup(
      restored.windowsExtensions,
      restored.extensionFiles,
      state.profileSession.extensions
    );
  }

  const restoredTabs = restored.browserData.tabs
    .map(item => ({ url: safeHttpUrl(item?.url), title: safeDisplayName(item?.title) }))
    .filter(item => item.url)
    .slice(0, 20);
  for (const item of restoredTabs) {
    const created = await createTab(win, null, item.url);
    if (item.title) created.title = item.title;
  }
  if (!state.tabs.length) await createTab(win, null, state.home);
  const activeIndex = Math.max(0, Math.min(Number(restored.activeTabIndex) || 0, state.tabs.length - 1));
  switchTab(win, state.tabs[activeIndex].id);
  persistOpenTabs(win);
  notifyBrowserData(win, state.dataStore);
  sendTabSnapshot(win);
  sendToChrome(win, 'browser:extensions', state.extensionManager.list(state.profileSession.extensions));
  sendToChrome(win, 'browser:toast', 'Cloud-Backup wurde wiederhergestellt.');
  return {
    bookmarks: restored.browserData.bookmarks.length,
    history: restored.browserData.history.length,
    tabs: restored.browserData.tabs.length,
    passwords: restored.passwords.length,
    extensions: state.extensionManager.list(state.profileSession.extensions).length,
    hasWindowsExtensions: restored.hasWindowsExtensions
  };
});
ipcMain.handle('passwords:list', event => getWindowStateForSender(event).state.passwordVault.list());
ipcMain.handle('passwords:save', (event, item) => {
  const { win, state } = getWindowStateForSender(event);
  const saved = state.passwordVault.save(item || {});
  sendToChrome(win, 'browser:passwords', state.passwordVault.list());
  sendToChrome(win, 'browser:toast', 'Login sicher gespeichert.');
  return saved;
});
ipcMain.handle('passwords:get', (event, id) => getWindowStateForSender(event).state.passwordVault.get(String(id || '')));
ipcMain.handle('passwords:copy', (event, id) => {
  const entry = getWindowStateForSender(event).state.passwordVault.get(String(id || ''));
  clipboard.writeText(entry.password);
  return true;
});
ipcMain.handle('passwords:remove', (event, id) => {
  const { win, state } = getWindowStateForSender(event);
  const removed = state.passwordVault.remove(String(id || ''));
  sendToChrome(win, 'browser:passwords', state.passwordVault.list());
  return removed;
});

ipcMain.handle('vpn:list', event => getWindowStateForSender(event).state.vpnManager.list());
ipcMain.handle('vpn:import', async event => {
  const { win, state } = getWindowStateForSender(event);
  const picked = await dialog.showOpenDialog(win, {
    title: 'WireGuard-Konfiguration importieren',
    properties: ['openFile'],
    filters: [{ name: 'WireGuard-Konfiguration', extensions: ['conf'] }]
  });
  if (picked.canceled || !picked.filePaths[0]) return state.vpnManager.list();
  const configText = fs.readFileSync(picked.filePaths[0], 'utf8');
  const name = path.basename(picked.filePaths[0], path.extname(picked.filePaths[0]));
  state.vpnManager.importProfile(name, configText);
  const profiles = state.vpnManager.list();
  sendToChrome(win, 'browser:vpn-profiles', profiles);
  sendToChrome(win, 'browser:toast', 'VPN-Profil verschlüsselt importiert.');
  return profiles;
});
ipcMain.handle('vpn:connect', async (event, id) => {
  const { win, state } = getWindowStateForSender(event);
  const result = await state.vpnManager.connect(String(id || ''));
  sendToChrome(win, 'browser:toast', result.note || 'WireGuard-Tunnel aktiviert.');
  return result;
});
ipcMain.handle('vpn:disconnect', async (event, id) => {
  const { win, state } = getWindowStateForSender(event);
  await state.vpnManager.disconnect(String(id || ''));
  sendToChrome(win, 'browser:toast', 'WireGuard-Tunnel beendet.');
  return true;
});
ipcMain.handle('vpn:remove', async (event, id) => {
  const { win, state } = getWindowStateForSender(event);
  const removed = await state.vpnManager.removeProfile(String(id || ''));
  sendToChrome(win, 'browser:vpn-profiles', state.vpnManager.list());
  return removed;
});

ipcMain.handle('profiles:list', () => readProfiles());
ipcMain.handle('profiles:create', (_event, name) => {
  const clean = cleanProfileName(name);
  const profiles = readProfiles();
  if (profiles.length >= 12) throw new Error('Maximal 12 lokale Profile sind möglich.');
  if (profiles.some(profile => profile.name.toLocaleLowerCase() === clean.toLocaleLowerCase())) {
    throw new Error('Dieser Profilname ist bereits vergeben.');
  }
  const created = {
    id: crypto.randomUUID(),
    name: clean,
    createdAt: new Date().toISOString()
  };
  profiles.push(created);
  writeProfiles(profiles);
  return profiles;
});
ipcMain.handle('profiles:open', async (_event, id) => {
  const profile = readProfiles().find(item => item.id === id);
  if (!profile) throw new Error('Profil wurde nicht gefunden.');
  const key = profile.id;
  const existing = profileWindows.get(key);
  if (existing && !existing.isDestroyed()) {
    existing.focus();
    if (pickerWindow && !pickerWindow.isDestroyed()) pickerWindow.close();
    return true;
  }
  // Keep the picker alive while the extension loads. Closing the last window
  // before openProfile creates the browser window triggers window-all-closed
  // and quits Electron (portable and installed builds alike).
  await openProfile(profile, false);
  if (pickerWindow && !pickerWindow.isDestroyed()) pickerWindow.close();
  return true;
});
ipcMain.handle('profiles:account', async () => {
  let profiles = readProfiles();
  if (!profiles.length) {
    profiles = [{ id: crypto.randomUUID(), name: 'Standard', createdAt: new Date().toISOString() }];
    writeProfiles(profiles);
  }
  await openProfile(profiles[0], false, true);
  if (pickerWindow && !pickerWindow.isDestroyed()) pickerWindow.close();
  return true;
});
ipcMain.handle('profiles:guest', async () => {
  const guestProfile = { id: crypto.randomUUID(), name: 'Gast' };
  try {
    await openProfile(guestProfile, true);
    if (pickerWindow && !pickerWindow.isDestroyed()) pickerWindow.close();
    return true;
  } catch (error) {
    const guestWindow = profileWindows.get('guest:' + guestProfile.id);
    if (guestWindow && !guestWindow.isDestroyed()) guestWindow.close();
    const guestDirectory = path.join(app.getPath('temp'), 'Schleim-Browser-Guest-' + guestProfile.id);
    if (!isFirefoxProfileLocked(path.join(guestDirectory, 'firefox-profile'))) {
      fs.rmSync(guestDirectory, { recursive: true, force: true });
    }
    throw error;
  }
});
ipcMain.handle('profiles:delete', async (_event, id) => {
  const profiles = readProfiles();
  const target = profiles.find(profile => profile.id === id);
  if (!target) throw new Error('Profil wurde nicht gefunden.');
  const targetFirefoxProfile = firefoxProfileDirectory(id);
  if (isFirefoxProfileLocked(targetFirefoxProfile)) {
    throw new Error('Das Profil kann nicht gelöscht werden, solange Firefox noch mit diesem Profil läuft. Schließe Firefox vollständig und versuche es erneut.');
  }
  const result = await dialog.showMessageBox(pickerWindow || undefined, {
    type: 'warning',
    buttons: ['Abbrechen', 'Profil und lokale Daten löschen'],
    defaultId: 0,
    cancelId: 0,
    title: 'Profil löschen',
    message: 'Profil „' + target.name + '“ wirklich löschen?',
    detail: 'Das Firefox-Profil einschließlich Cookies, Website-Daten, Lesezeichen, Verlauf, gespeicherten Anmeldungen, Add-ons und lokalen Schleim-Browser-Daten wird entfernt.'
  });
  if (result.response !== 1) return profiles;
  writeProfiles(profiles.filter(profile => profile.id !== id));
  const existing = profileWindows.get(id);
  if (existing && !existing.isDestroyed()) {
    await new Promise(resolve => {
      existing.once('closed', resolve);
      existing.close();
    });
  }
  const dataPath = path.join(PROFILE_DATA_DIR, id);
  fs.rmSync(dataPath, { recursive: true, force: true });
  const profileSession = profileSessions.get(id);
  if (profileSession) {
    await profileSession.clearStorageData();
    await profileSession.clearCache();
  }
  profileSessions.delete(id);
  dataStores.delete(id);
  return readProfiles();
});

ipcMain.on('browser:menu-visibility', (event, open) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const state = win && win.__schleimState;
  if (!win || win.isDestroyed() || !state) return;
  state.menuOpen = Boolean(open);
  setViewportBounds(win);
});

ipcMain.on('browser:command', (event, command) => {
  commandHandlers.get(event.sender.id)?.(command);
});

app.whenReady().then(async () => {
  if (!hasSingleInstanceLock) return;
  cleanupStaleGuestProfiles();
  const startupAction = process.argv.includes('--repair')
    ? 'repair'
    : process.argv.includes('--check-for-updates')
      ? 'updates'
      : '';
  if (startupAction) {
    try {
      await checkForUpdates({ manual: true, repair: startupAction === 'repair' });
    } finally {
      app.quit();
    }
    return;
  }
  const requestedUrl = findHttpUrlInArgs(process.argv);
  if (requestedUrl) await openDefaultBrowserUrl(requestedUrl);
  else createPicker();
  checkForUpdates();
  setInterval(checkForUpdates, 6 * 60 * 60 * 1000).unref();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createPicker();
  checkForUpdates();
});

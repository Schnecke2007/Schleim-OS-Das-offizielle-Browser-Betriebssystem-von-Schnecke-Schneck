'use strict';

const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  if (typeof callback !== 'function') return () => {};
  const listener = (_event, value) => callback(value);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('schleimDesktop', Object.freeze({
  listProfiles: () => ipcRenderer.invoke('profiles:list'),
  createProfile: name => ipcRenderer.invoke('profiles:create', String(name || '')),
  deleteProfile: id => ipcRenderer.invoke('profiles:delete', String(id || '')),
  openProfile: id => ipcRenderer.invoke('profiles:open', String(id || '')),
  openAccount: () => ipcRenderer.invoke('profiles:account'),
  listPasswords: () => ipcRenderer.invoke('passwords:list'),
  savePassword: item => ipcRenderer.invoke('passwords:save', item),
  getPassword: id => ipcRenderer.invoke('passwords:get', String(id || '')),
  copyPassword: id => ipcRenderer.invoke('passwords:copy', String(id || '')),
  removePassword: id => ipcRenderer.invoke('passwords:remove', String(id || '')),
  listVpnProfiles: () => ipcRenderer.invoke('vpn:list'),
  importVpnProfile: () => ipcRenderer.invoke('vpn:import'),
  connectVpnProfile: id => ipcRenderer.invoke('vpn:connect', String(id || '')),
  disconnectVpnProfile: id => ipcRenderer.invoke('vpn:disconnect', String(id || '')),
  removeVpnProfile: id => ipcRenderer.invoke('vpn:remove', String(id || '')),
  listExtensions: () => ipcRenderer.invoke('extensions:list'),
  getExtensionStoreCatalog: () => ipcRenderer.invoke('extensions:store-catalog'),
  searchExtensionStore: query => ipcRenderer.invoke('extensions:store-search', String(query || '')),
  installExtension: () => ipcRenderer.invoke('extensions:install'),
  installExtensionZip: () => ipcRenderer.invoke('extensions:install-zip'),
  toggleExtension: (id, enabled) => ipcRenderer.invoke('extensions:toggle', String(id || ''), Boolean(enabled)),
  removeExtension: id => ipcRenderer.invoke('extensions:remove', String(id || '')),
  getCloudStatus: () => ipcRenderer.invoke('cloud:status'),
  beginCloudLogin: () => ipcRenderer.invoke('cloud:begin-login'),
  pollCloudLogin: () => ipcRenderer.invoke('cloud:poll-login'),
  setCloudPassphrase: value => ipcRenderer.invoke('cloud:set-passphrase', String(value || '')),
  backupCloud: () => ipcRenderer.invoke('cloud:backup'),
  syncCloudVpn: () => ipcRenderer.invoke('cloud:sync-vpn'),
  restoreCloud: () => ipcRenderer.invoke('cloud:restore'),
  signOutCloud: () => ipcRenderer.invoke('cloud:sign-out'),
  startGuest: () => ipcRenderer.invoke('profiles:guest'),
  sendBrowserCommand: command => ipcRenderer.send('browser:command', command),
  setMenuOpen: open => ipcRenderer.send('browser:menu-visibility', Boolean(open)),
  onProfileActive: callback => subscribe('profile:active', callback),
  onBrowserError: callback => subscribe('browser:error', callback),
  onBrowserToast: callback => subscribe('browser:toast', callback),
  onTabsChanged: callback => subscribe('tabs:changed', callback),
  onActiveUrl: callback => subscribe('browser:active-url', callback),
  onFocusAddress: callback => subscribe('browser:focus-address', callback),
  onBrowserData: callback => subscribe('browser:data', callback),
  onBookmarks: callback => subscribe('browser:bookmarks', callback),
  onHistory: callback => subscribe('browser:history', callback),
  onDownloads: callback => subscribe('browser:downloads', callback),
  onDownloadChanged: callback => subscribe('download:changed', callback),
  onPanel: callback => subscribe('browser:panel', callback),
  onPasswords: callback => subscribe('browser:passwords', callback),
  onVpnProfiles: callback => subscribe('browser:vpn-profiles', callback),
  onExtensions: callback => subscribe('browser:extensions', callback)
}));

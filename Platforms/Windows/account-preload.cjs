'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('schleimAccount', Object.freeze({
  getStatus: () => ipcRenderer.invoke('account:status'),
  beginLogin: () => ipcRenderer.invoke('account:begin-login'),
  pollLogin: () => ipcRenderer.invoke('account:poll-login'),
  setPassphrase: value => ipcRenderer.invoke('account:set-passphrase', String(value || '')),
  backup: () => ipcRenderer.invoke('account:backup'),
  restore: () => ipcRenderer.invoke('account:restore'),
  backupVpn: () => ipcRenderer.invoke('account:backup-vpn'),
  restoreVpn: () => ipcRenderer.invoke('account:restore-vpn'),
  signOut: () => ipcRenderer.invoke('account:sign-out'),
  openExternal: url => ipcRenderer.invoke('account:open-external', String(url || '')),
  onStatus: callback => {
    if (typeof callback !== 'function') return () => {};
    const listener = (_event, value) => callback(value);
    ipcRenderer.on('account:status-changed', listener);
    return () => ipcRenderer.removeListener('account:status-changed', listener);
  }
}));

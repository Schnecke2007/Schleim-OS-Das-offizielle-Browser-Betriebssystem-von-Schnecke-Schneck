'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('schleimManager', Object.freeze({
  getStatus: () => ipcRenderer.invoke('manager:status'),
  testNotification: () => ipcRenderer.invoke('manager:test-notification'),
  setDefaultBrowser: () => ipcRenderer.invoke('manager:set-default-browser'),
  openFirefox: () => ipcRenderer.invoke('manager:open-firefox'),
  openAddons: () => ipcRenderer.invoke('manager:open-addons'),
  openAccount: () => ipcRenderer.invoke('manager:open-account'),
  openProfileFolder: () => ipcRenderer.invoke('manager:open-profile-folder'),
  openProfilePicker: () => ipcRenderer.invoke('manager:profile-picker'),
  downloadFirefox: () => ipcRenderer.invoke('manager:download-firefox'),
  onStatus: callback => {
    if (typeof callback !== 'function') return () => {};
    const listener = (_event, value) => callback(value);
    ipcRenderer.on('manager:status-changed', listener);
    return () => ipcRenderer.removeListener('manager:status-changed', listener);
  }
}));

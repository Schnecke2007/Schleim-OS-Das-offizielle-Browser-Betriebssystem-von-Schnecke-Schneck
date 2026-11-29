const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('schleimDesktop',Object.freeze({
  listProfiles:()=>ipcRenderer.invoke('profiles:list'),
  createProfile:name=>ipcRenderer.invoke('profiles:create',name),
  openProfile:id=>ipcRenderer.invoke('profiles:open',id),
  openAccount:()=>ipcRenderer.invoke('profiles:account'),
  startGuest:()=>ipcRenderer.invoke('profiles:guest'),
  sendBrowserCommand:command=>ipcRenderer.send('browser:command',command),
  onProfileActive:callback=>ipcRenderer.on('profile:active',(_event,profile)=>callback(profile)),
  onBrowserError:callback=>ipcRenderer.on('browser:error',(_event,message)=>callback(message)),
  onTabsChanged:callback=>ipcRenderer.on('tabs:changed',(_event,tabs)=>callback(tabs))
}));

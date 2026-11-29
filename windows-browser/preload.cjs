const { contextBridge, ipcRenderer } = require('electron');
const windowId = Number(process.argv.find(arg => arg.startsWith('--schleim-window-id='))?.split('=')[1] || 0);
contextBridge.exposeInMainWorld('schleimDesktop',Object.freeze({
  listProfiles:()=>ipcRenderer.invoke('profiles:list'),
  createProfile:name=>ipcRenderer.invoke('profiles:create',name),
  openProfile:id=>ipcRenderer.invoke('profiles:open',id),
  startGuest:()=>ipcRenderer.invoke('profiles:guest'),
  sendBrowserCommand:command=>ipcRenderer.send('browser:command:'+windowId,command),
  onProfileActive:callback=>ipcRenderer.on('profile:active',(_event,profile)=>callback(profile)),
  onBrowserError:callback=>ipcRenderer.on('browser:error',(_event,message)=>callback(message))
}));

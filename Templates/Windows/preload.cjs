const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("browserApi", {
  navigate: (url) => ipcRenderer.invoke("browser:navigate", url),
  home: () => ipcRenderer.invoke("browser:home")
});

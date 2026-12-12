const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ezNative', {
  platform: 'windows',
  saveFile: (name, bytes) => ipcRenderer.invoke('ez:saveFile', name, bytes),
  printToPDF: (size) => ipcRenderer.invoke('ez:printToPDF', size),
  openExternal: (url) => ipcRenderer.invoke('ez:openExternal', url),
});

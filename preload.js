const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // future: expose ipc methods if needed
  send: (channel, data) => ipcRenderer.send(channel, data),
  receive: (channel, fn) => ipcRenderer.on(channel, (e, ...args) => fn(...args))
})

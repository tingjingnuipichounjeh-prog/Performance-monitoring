
// preload.js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  onSystemStats: (callback) => ipcRenderer.on("system-stats", (event, data) => callback(data))
});

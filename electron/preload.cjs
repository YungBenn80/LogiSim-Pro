const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('logisimDesktop', {
  isDesktop: true,
  platform: process.platform,
  getVersion: () => ipcRenderer.invoke('logisim-get-version'),
  checkForUpdates: () => ipcRenderer.invoke('logisim-check-updates'),
  installUpdate: () => ipcRenderer.invoke('logisim-install-update'),
  onUpdateStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('logisim-update-status', listener);
    return () => ipcRenderer.removeListener('logisim-update-status', listener);
  },
});

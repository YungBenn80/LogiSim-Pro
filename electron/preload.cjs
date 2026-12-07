const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('logisimDesktop', {
  isDesktop: true,
  platform: process.platform,
  getVersion: () => ipcRenderer.invoke('logisim-get-version'),
  getUpdateConfig: () => ipcRenderer.invoke('logisim-get-update-config'),
  setUpdateRepo: (repoInput, tokenInput) =>
    ipcRenderer.invoke('logisim-set-update-repo', repoInput, tokenInput),
  checkForUpdates: () => ipcRenderer.invoke('logisim-check-updates'),
  installUpdate: () => ipcRenderer.invoke('logisim-install-update'),
  openExternal: (url) => ipcRenderer.invoke('logisim-open-external', url),
  onUpdateStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('logisim-update-status', listener);
    return () => ipcRenderer.removeListener('logisim-update-status', listener);
  },
});

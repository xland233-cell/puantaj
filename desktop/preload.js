// Sayfaya yalnızca veri okuma/yazma için küçük bir köprü açar.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  dataDir: ipcRenderer.sendSync('data:dir'),
  load: () => ipcRenderer.sendSync('data:load'),
  save: json => {
    const r = ipcRenderer.sendSync('data:save', json);
    if (!r || !r.ok) throw new Error(r && r.error || 'Kaydedilemedi');
  },
  openDataDir: () => ipcRenderer.send('data:open'),
});

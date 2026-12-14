// Puantaj ve Maaş Takip — masaüstü (Electron) kabuğu.
// Uygulamanın kendisi ../index.html; bu dosya pencereyi açar ve verileri diskte tutar.
const { app, BrowserWindow, ipcMain, shell, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

const DATA_DIR = path.join(app.getPath('documents'), 'Puantaj Verileri');
const DATA_FILE = path.join(DATA_DIR, 'veriler.json');
const BACKUP_DIR = path.join(DATA_DIR, 'Yedekler');
const KEEP_BACKUPS = 60;

function ensureDirs() {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Her gün ilk açılışta mevcut verinin bir kopyasını Yedekler klasörüne koyar.
function dailyBackup() {
  if (!fs.existsSync(DATA_FILE)) return;
  const target = path.join(BACKUP_DIR, `veriler_${today()}.json`);
  if (!fs.existsSync(target)) fs.copyFileSync(DATA_FILE, target);
  const old = fs.readdirSync(BACKUP_DIR).filter(f => /^veriler_\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  for (const f of old.slice(0, Math.max(0, old.length - KEEP_BACKUPS))) fs.unlinkSync(path.join(BACKUP_DIR, f));
}

function readData() {
  try { return fs.readFileSync(DATA_FILE, 'utf8'); } catch (e) { return null; }
}

// Önce geçici dosyaya yazıp sonra yerine koyar; elektrik kesilse bile dosya bozulmaz.
function writeData(json) {
  JSON.parse(json); // geçerli değilse yazma
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, json, 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

ipcMain.on('data:load', e => { e.returnValue = readData(); });
ipcMain.on('data:save', (e, json) => {
  try { writeData(json); e.returnValue = { ok: true }; }
  catch (err) { e.returnValue = { ok: false, error: String(err && err.message || err) }; }
});
ipcMain.on('data:dir', e => { e.returnValue = DATA_DIR; });
ipcMain.on('data:open', () => { shell.openPath(DATA_DIR); });

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: 'Puantaj ve Maaş Takip',
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#f5f6f8',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, '..', 'index.html'));

  // Dış bağlantılar uygulama içinde değil, varsayılan tarayıcıda açılsın.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (ev, url) => {
    if (!url.startsWith('file:')) { ev.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
}

// Otomatik güncelleme: açılışta ve her 4 saatte bir yeni sürüm var mı bakar, arka planda indirir.
// İndirilince kullanıcıya sorar; "Sonra" derse program kapanırken kurulur. Taşınabilir sürümde çalışmaz.
let updateReady = false;
function setupAutoUpdate() {
  if (!app.isPackaged || process.env.PORTABLE_EXECUTABLE_DIR) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', err => console.error('Güncelleme hatası', err));
  autoUpdater.on('update-downloaded', info => {
    if (updateReady) return;
    updateReady = true;
    dialog.showMessageBox(win, {
      type: 'info', title: 'Güncelleme hazır',
      message: `Yeni sürüm (${info.version}) indirildi.`,
      detail: 'Şimdi yeniden başlatıp güncelleyebilirsiniz. "Sonra" derseniz program kapanırken otomatik kurulur. Verileriniz korunur.',
      buttons: ['Şimdi yeniden başlat', 'Sonra'], defaultId: 0, cancelId: 1,
    }).then(r => { if (r.response === 0) autoUpdater.quitAndInstall(true, true); });
  });
  const check = () => autoUpdater.checkForUpdates().catch(err => console.error('Güncelleme denetlenemedi', err));
  check();
  setInterval(check, 4 * 60 * 60 * 1000);
}

function manualUpdateCheck() {
  if (!app.isPackaged || process.env.PORTABLE_EXECUTABLE_DIR) {
    return dialog.showMessageBox(win, { type: 'info', title: 'Güncelleme', message: 'Taşınabilir sürüm otomatik güncellenmez. Kurulum sürümünü kullanın.' });
  }
  autoUpdater.checkForUpdates().then(r => {
    const v = r && r.updateInfo && r.updateInfo.version;
    if (!v || v === app.getVersion()) dialog.showMessageBox(win, { type: 'info', title: 'Güncelleme', message: `En güncel sürümü kullanıyorsunuz (${app.getVersion()}).` });
    else dialog.showMessageBox(win, { type: 'info', title: 'Güncelleme', message: `Yeni sürüm (${v}) indiriliyor. Hazır olunca haber verilecek.` });
  }).catch(err => dialog.showMessageBox(win, { type: 'warning', title: 'Güncelleme', message: 'Güncelleme denetlenemedi.', detail: String(err && err.message || err) }));
}

function buildMenu() {
  const template = [
    { label: 'Dosya', submenu: [
      { label: 'Veri klasörünü aç', click: () => shell.openPath(DATA_DIR) },
      { type: 'separator' },
      { label: 'Yazdır…', accelerator: 'CmdOrCtrl+P', click: () => win && win.webContents.print() },
      { type: 'separator' },
      { label: 'Çıkış', role: 'quit' },
    ] },
    { label: 'Görünüm', submenu: [
      { label: 'Yakınlaştır', role: 'zoomIn', accelerator: 'CmdOrCtrl+=' },
      { label: 'Uzaklaştır', role: 'zoomOut' },
      { label: 'Normal boyut', role: 'resetZoom' },
      { type: 'separator' },
      { label: 'Tam ekran', role: 'togglefullscreen' },
    ] },
    { label: 'Yardım', submenu: [
      { label: 'Güncellemeleri denetle', click: manualUpdateCheck },
      { type: 'separator' },
      { label: 'Hakkında', click: () => dialog.showMessageBox(win, {
        type: 'info', title: 'Hakkında',
        message: 'Puantaj ve Maaş Takip',
        detail: `Sürüm ${app.getVersion()}\n\nVeriler: ${DATA_FILE}\nOtomatik yedekler: ${BACKUP_DIR}`,
      }) },
    ] },
  ];
  if (process.platform === 'darwin') template.unshift({ role: 'appMenu' }, { role: 'editMenu' });
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// Aynı anda iki pencere açılıp verileri birbirinin üstüne yazmasın.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    ensureDirs();
    try { dailyBackup(); } catch (e) { console.error('Yedek alınamadı', e); }
    buildMenu();
    createWindow();
    setupAutoUpdate();
  });
  app.on('window-all-closed', () => app.quit());
}

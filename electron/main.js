// EZWOXELF — proses utama Electron (Windows EXE)
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) { app.quit(); }
let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 900, minHeight: 600,
    title: 'EZWOXELF', backgroundColor: '#f3f6f8', show: false, autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'www', 'img', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:|^mailto:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.type === 'keyDown' && input.key === 'F12' && input.control && input.shift) win.webContents.toggleDevTools();
  });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

const FILTERS = {
  pdf: [{ name: 'PDF', extensions: ['pdf'] }], docx: [{ name: 'Dokumen Word', extensions: ['docx'] }],
  xlsx: [{ name: 'Excel', extensions: ['xlsx'] }], csv: [{ name: 'CSV', extensions: ['csv'] }],
  pptx: [{ name: 'PowerPoint', extensions: ['pptx'] }], png: [{ name: 'Gambar PNG', extensions: ['png'] }],
  jpg: [{ name: 'Gambar JPG', extensions: ['jpg', 'jpeg'] }], ezw: [{ name: 'File EZWOXELF', extensions: ['ezw'] }],
};

ipcMain.handle('ez:saveFile', async (e, name, bytes) => {
  const ext = String(name).split('.').pop().toLowerCase();
  const r = await dialog.showSaveDialog(win, {
    title: 'Simpan File', defaultPath: path.join(app.getPath('documents'), name),
    filters: [...(FILTERS[ext] || []), { name: 'Semua File', extensions: ['*'] }],
  });
  if (r.canceled || !r.filePath) return { ok: false };
  await fs.promises.writeFile(r.filePath, Buffer.from(bytes));
  return { ok: true, path: r.filePath };
});

ipcMain.handle('ez:printToPDF', async (e, size) => {
  const wc = e.sender;
  const data = await wc.printToPDF({
    printBackground: true, preferCSSPageSize: true,
    pageSize: { width: size.width / 2.54, height: size.height / 2.54 },
    margins: { marginType: 'none' },
  });
  return new Uint8Array(data);
});

ipcMain.handle('ez:openExternal', (e, url) => { if (/^(https?:|mailto:|whatsapp:)/.test(url)) shell.openExternal(url); return true; });

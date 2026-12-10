/* Mu-sixk desktop shell: opens the same single-file app in its own window. */
'use strict';
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1180, height: 860, minWidth: 420, minHeight: 500,
    title: 'Mu-sixk', backgroundColor: '#13131b', autoHideMenuBar: true, icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  /* The key finder can listen through the microphone; nothing else is ever allowed. */
  win.webContents.session.setPermissionRequestHandler((_wc, permission, callback, details) => {
    callback((permission === 'media' && (!details.mediaTypes || details.mediaTypes.every((t) => t === 'audio'))) || permission === 'clipboard-sanitized-write');
  });
  win.webContents.session.setPermissionCheckHandler((_wc, permission) => permission === 'media' || permission === 'clipboard-sanitized-write');
  win.loadFile(path.join(__dirname, '..', 'index.html'));
  /* Nothing in the app navigates away; anything that tries opens in the normal browser instead. */
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (event) => event.preventDefault());
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => app.quit());

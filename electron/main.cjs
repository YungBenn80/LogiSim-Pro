const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const fs = require('fs');
const https = require('https');
const path = require('path');
const {
  compareSemver,
  pickMacInstallerAsset,
  isSafeGithubHttpsUrl,
} = require('./updater-helpers.cjs');

let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
} catch {
  // electron-updater loads inside packaged builds and local Electron dev
}

let mainWindow = null;

function readUpdateConfig() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'update-config.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return {
      githubOwner: typeof parsed.githubOwner === 'string' ? parsed.githubOwner.trim() : '',
      githubRepo: typeof parsed.githubRepo === 'string' ? parsed.githubRepo.trim() : '',
    };
  } catch {
    return { githubOwner: '', githubRepo: '' };
  }
}

function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('logisim-update-status', payload);
  }
}

function fetchLatestGithubRelease(owner, repo) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.github.com',
        path: `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases/latest`,
        method: 'GET',
        headers: {
          'User-Agent': `LogiSim-Pro/${app.getVersion()}`,
          Accept: 'application/vnd.github+json',
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(body));
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error(`GitHub Releases returned HTTP ${res.statusCode || 'error'}`));
          }
        });
      }
    );
    req.setTimeout(8000, () => {
      req.destroy(new Error('Update check timed out.'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function checkGithubFallback(manual) {
  const { githubOwner, githubRepo } = readUpdateConfig();
  if (!githubOwner || !githubRepo) {
    if (manual) {
      sendUpdateStatus({
        status: 'up-to-date',
        version: app.getVersion(),
        message: 'Connect your GitHub repository via Push-Update.command to enable live cloud updates.',
      });
    }
    return false;
  }

  try {
    const release = await fetchLatestGithubRelease(githubOwner, githubRepo);
    const latestTag = String(release.tag_name || '').replace(/^v/i, '');
    if (!latestTag) return false;

    if (compareSemver(latestTag, app.getVersion()) > 0) {
      const dmgAsset = pickMacInstallerAsset(release.assets, process.arch);
      const downloadUrl =
        dmgAsset?.browser_download_url ||
        (typeof release.html_url === 'string'
          ? release.html_url
          : `https://github.com/${githubOwner}/${githubRepo}/releases/latest`);

      sendUpdateStatus({
        status: 'manual-download',
        version: latestTag,
        downloadUrl,
        releaseNotes: typeof release.name === 'string' ? release.name : `LogiSim Pro v${latestTag}`,
      });
      return true;
    }

    if (manual) {
      sendUpdateStatus({
        status: 'up-to-date',
        version: app.getVersion(),
        message: `You are running the latest version (v${app.getVersion()}).`,
      });
    }
    return true;
  } catch (err) {
    if (manual) {
      sendUpdateStatus({
        status: 'error',
        message: err instanceof Error ? err.message : 'Unable to reach GitHub Releases.',
      });
    }
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    title: 'LogiSim Pro — Supply Chain & SAP S/4HANA Simulator',
    backgroundColor: '#0b1416',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const devUrl = process.env.ELECTRON_DEV_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function buildMacMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              {
                label: 'Check for Updates...',
                click: () => checkForUpdatesManual(),
              },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [{ role: 'minimize' }, { role: 'zoom' }, ...(isMac ? [{ role: 'front' }] : [{ role: 'close' }])],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

let manualCheckInFlight = false;

function setupAutoUpdater() {
  if (!app.isPackaged) return;

  if (autoUpdater) {
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;

    autoUpdater.on('checking-for-update', () => {
      if (manualCheckInFlight) {
        sendUpdateStatus({ status: 'checking' });
      }
    });

    autoUpdater.on('update-available', (info) => {
      sendUpdateStatus({ status: 'available', version: info?.version });
    });

    autoUpdater.on('update-not-available', () => {
      if (manualCheckInFlight) {
        manualCheckInFlight = false;
        sendUpdateStatus({
          status: 'up-to-date',
          version: app.getVersion(),
          message: `You are up to date (v${app.getVersion()}).`,
        });
      }
    });

    autoUpdater.on('download-progress', (progressObj) => {
      sendUpdateStatus({
        status: 'downloading',
        percent: Math.round(progressObj?.percent ?? 0),
      });
    });

    autoUpdater.on('update-downloaded', (info) => {
      manualCheckInFlight = false;
      sendUpdateStatus({ status: 'downloaded', version: info?.version });
    });

    autoUpdater.on('error', async () => {
      // On unsigned macOS builds ($0 without Apple Developer ID), Squirrel.Mac cannot verify code signatures.
      // Gracefully fall back to the free GitHub Releases check so 1-click DMG updates still work reliably.
      const wasManual = manualCheckInFlight;
      manualCheckInFlight = false;
      await checkGithubFallback(wasManual);
    });
  }

  // Silent update check 4 seconds after app launch
  setTimeout(() => {
    if (autoUpdater) {
      autoUpdater.checkForUpdatesAndNotify().catch(() => {
        checkGithubFallback(false);
      });
    } else {
      checkGithubFallback(false);
    }
  }, 4000);
}

function checkForUpdatesManual() {
  if (!app.isPackaged) {
    sendUpdateStatus({
      status: 'up-to-date',
      version: app.getVersion(),
      message: 'Auto-updates run automatically once packaged into the macOS .dmg app.',
    });
    return;
  }

  manualCheckInFlight = true;
  sendUpdateStatus({ status: 'checking' });

  if (autoUpdater) {
    autoUpdater.checkForUpdates().catch(() => {
      manualCheckInFlight = false;
      checkGithubFallback(true);
    });
  } else {
    manualCheckInFlight = false;
    checkGithubFallback(true);
  }
}

ipcMain.handle('logisim-get-version', () => app.getVersion());
ipcMain.handle('logisim-check-updates', () => {
  checkForUpdatesManual();
  return true;
});
ipcMain.handle('logisim-install-update', () => {
  if (autoUpdater && app.isPackaged) {
    autoUpdater.quitAndInstall(false, true);
  }
  return true;
});
ipcMain.handle('logisim-open-external', (_event, url) => {
  if (isSafeGithubHttpsUrl(url)) {
    shell.openExternal(url);
    return true;
  }
  return false;
});

app.whenReady().then(() => {
  buildMacMenu();
  createWindow();
  setupAutoUpdater();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

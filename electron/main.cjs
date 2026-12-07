const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const { execFile, spawn } = require('child_process');
const fs = require('fs');
const https = require('https');
const os = require('os');
const path = require('path');
const {
  compareSemver,
  parseGithubRepoUrl,
  pickMacInstallerAsset,
  pickMacZipAsset,
  resolveMacAppBundlePath,
  isReadOnlyVolumePath,
  isSafeGithubHttpsUrl,
  parseReleaseTagFromRedirectLocation,
  parseExpandedAssetsHtml,
  buildFallbackReleaseAssets,
} = require('./updater-helpers.cjs');

let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
} catch {
  // Optional when running via native GitHub Releases self-updater
}

let mainWindow = null;
let pendingSelfUpdate = null;
let updateCheckInProgress = false;

function getUserUpdaterSettingsPath() {
  return path.join(app.getPath('userData'), 'updater-settings.json');
}

function readUpdateConfig() {
  let bundledOwner = '';
  let bundledRepo = '';
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'update-config.json'), 'utf8');
    const parsed = JSON.parse(raw);
    bundledOwner = typeof parsed.githubOwner === 'string' ? parsed.githubOwner.trim() : '';
    bundledRepo = typeof parsed.githubRepo === 'string' ? parsed.githubRepo.trim() : '';
  } catch {
    // Ignore missing bundled config
  }

  // Prefer persistent user settings stored in macOS Application Support (survives app updates)
  try {
    const userPath = getUserUpdaterSettingsPath();
    if (fs.existsSync(userPath)) {
      const parsed = JSON.parse(fs.readFileSync(userPath, 'utf8'));
      return {
        githubOwner: typeof parsed.githubOwner === 'string' && parsed.githubOwner.trim()
          ? parsed.githubOwner.trim()
          : bundledOwner,
        githubRepo: typeof parsed.githubRepo === 'string' && parsed.githubRepo.trim()
          ? parsed.githubRepo.trim()
          : bundledRepo,
        githubToken: typeof parsed.githubToken === 'string' ? parsed.githubToken.trim() : '',
      };
    }
  } catch {
    // Fall through to bundled config
  }

  return { githubOwner: bundledOwner, githubRepo: bundledRepo, githubToken: '' };
}

function saveUserUpdateConfig(owner, repo, token = '') {
  const userPath = getUserUpdaterSettingsPath();
  fs.mkdirSync(path.dirname(userPath), { recursive: true });
  fs.writeFileSync(
    userPath,
    `${JSON.stringify({ githubOwner: owner, githubRepo: repo, githubToken: String(token || '').trim() }, null, 2)}\n`,
    'utf8'
  );
}

function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('logisim-update-status', payload);
  }
}

function fetchTextFromGithubWeb(pathname) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'github.com',
        path: pathname,
        method: 'GET',
        headers: {
          'User-Agent': `LogiSim-Pro/${app.getVersion()}`,
          Accept: 'text/html,application/xhtml+xml',
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          resolve({ status, location: res.headers.location, body: '' });
          return;
        }
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({ status, location: '', body });
        });
      }
    );
    req.setTimeout(10000, () => {
      req.destroy(new Error('Update check timed out. Check your internet connection.'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function fetchLatestGithubReleaseViaWeb(owner, repo) {
  const safeOwner = encodeURIComponent(owner);
  const safeRepo = encodeURIComponent(repo);
  const latestRes = await fetchTextFromGithubWeb(`/${safeOwner}/${safeRepo}/releases/latest`);

  if (latestRes.status === 404) {
    throw new Error(
      `No public release found for ${owner}/${repo}. If your repo is Private, either switch it to Public or add a read-only GitHub token in Configure Update Source.`
    );
  }

  let tag = parseReleaseTagFromRedirectLocation(latestRes.location);
  if (!tag && latestRes.status >= 200 && latestRes.status < 300) {
    const tagMatch = latestRes.body.match(/\/releases\/tag\/([^"/?#]+)/i);
    if (tagMatch && tagMatch[1]) {
      try {
        tag = decodeURIComponent(tagMatch[1]);
      } catch {
        tag = tagMatch[1];
      }
    }
  }

  if (!tag) {
    throw new Error(`Could not resolve latest release tag for ${owner}/${repo}.`);
  }

  let assets = [];
  try {
    const assetsRes = await fetchTextFromGithubWeb(
      `/${safeOwner}/${safeRepo}/releases/expanded_assets/${encodeURIComponent(tag)}`
    );
    if (assetsRes.status >= 200 && assetsRes.status < 300 && assetsRes.body) {
      assets = parseExpandedAssetsHtml(assetsRes.body, owner, repo);
    }
  } catch {
    // Fall back to deterministic asset URLs below
  }

  if (assets.length === 0) {
    assets = buildFallbackReleaseAssets(owner, repo, tag);
  }

  return {
    tag_name: tag,
    name: `LogiSim Pro ${tag}`,
    html_url: `https://github.com/${safeOwner}/${safeRepo}/releases/tag/${encodeURIComponent(tag)}`,
    assets,
  };
}

function fetchLatestGithubReleaseViaApi(owner, repo, token = '') {
  return new Promise((resolve, reject) => {
    const headers = {
      'User-Agent': `LogiSim-Pro/${app.getVersion()}`,
      Accept: 'application/vnd.github+json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const req = https.request(
      {
        hostname: 'api.github.com',
        path: `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases/latest`,
        method: 'GET',
        headers,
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
          } else if (res.statusCode === 404 || res.statusCode === 401) {
            reject(
              new Error(
                token
                  ? `No release found yet for ${owner}/${repo}, or your GitHub token lacks Contents (Read) permission.`
                  : `No public release found for ${owner}/${repo}. If your repo is Private, either switch it to Public or add a read-only GitHub token in Configure Update Source.`
              )
            );
          } else if (res.statusCode === 403) {
            const isRateLimit =
              res.headers['x-ratelimit-remaining'] === '0' || /rate limit/i.test(body);
            reject(
              new Error(
                isRateLimit
                  ? 'GitHub API hourly rate limit reached on this network. Please retry in a few minutes or add a GitHub token.'
                  : 'GitHub denied access (HTTP 403). Check your token permissions or make sure the repo is Public.'
              )
            );
          } else {
            reject(new Error(`GitHub Releases returned HTTP ${res.statusCode || 'error'}.`));
          }
        });
      }
    );
    req.setTimeout(10000, () => {
      req.destroy(new Error('Update check timed out. Check your internet connection.'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function fetchLatestGithubRelease(owner, repo, token = '') {
  // Public repositories: use github.com web releases endpoint first to completely bypass api.github.com's 60 req/hr IP rate limit
  if (!token) {
    try {
      return await fetchLatestGithubReleaseViaWeb(owner, repo);
    } catch {
      return await fetchLatestGithubReleaseViaApi(owner, repo, '');
    }
  }
  return await fetchLatestGithubReleaseViaApi(owner, repo, token);
}

function downloadFileWithProgress(url, destPath, onProgress, token = '', redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 5) {
      reject(new Error('Too many redirects while downloading update.'));
      return;
    }
    if (!isSafeGithubHttpsUrl(url)) {
      reject(new Error('Blocked non-GitHub update download URL.'));
      return;
    }

    const parsedUrl = new URL(url);
    const headers = {
      'User-Agent': `LogiSim-Pro/${app.getVersion()}`,
      Accept: 'application/octet-stream',
    };
    // Only send Authorization to api.github.com; strip it when redirected to signed S3/Azure asset hosts
    if (token && parsedUrl.hostname === 'api.github.com') {
      headers.Authorization = `Bearer ${token}`;
    }

    const req = https.get(url, { headers }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        downloadFileWithProgress(res.headers.location, destPath, onProgress, token, redirectCount + 1)
          .then(resolve)
          .catch(reject);
        return;
      }
      if (status < 200 || status >= 300) {
        res.resume();
        reject(new Error(`Download failed with HTTP ${status}.`));
        return;
      }

      const totalBytes = Number.parseInt(res.headers['content-length'] || '0', 10) || 0;
      let receivedBytes = 0;
      let lastSentPercent = -1;
      const fileStream = fs.createWriteStream(destPath);

      res.on('data', (chunk) => {
        receivedBytes += chunk.length;
        if (totalBytes > 0) {
          const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100));
          if (pct !== lastSentPercent) {
            lastSentPercent = pct;
            onProgress(pct);
          }
        }
      });

      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close(() => {
          onProgress(100);
          resolve(destPath);
        });
      });

      fileStream.on('error', (err) => {
        fs.rmSync(destPath, { force: true });
        reject(err);
      });
    });

    req.setTimeout(120000, () => {
      req.destroy(new Error('Update download timed out.'));
    });
    req.on('error', (err) => {
      fs.rmSync(destPath, { force: true });
      reject(err);
    });
  });
}

function extractMacZip(zipPath, extractDir) {
  return new Promise((resolve, reject) => {
    fs.rmSync(extractDir, { recursive: true, force: true });
    fs.mkdirSync(extractDir, { recursive: true });
    execFile('/usr/bin/ditto', ['-xk', zipPath, extractDir], (err) => {
      if (err) {
        reject(new Error(`Failed to unpack macOS update archive: ${err.message}`));
        return;
      }
      const entries = fs.readdirSync(extractDir);
      const appEntry = entries.find((name) => name.endsWith('.app'));
      if (!appEntry) {
        reject(new Error('Downloaded archive did not contain a valid .app bundle.'));
        return;
      }
      resolve(path.join(extractDir, appEntry));
    });
  });
}

function canSelfReplaceCurrentMacApp() {
  if (process.platform !== 'darwin' || !app.isPackaged) return null;
  const bundlePath = resolveMacAppBundlePath(process.execPath);
  if (!bundlePath || isReadOnlyVolumePath(bundlePath)) return null;
  try {
    fs.accessSync(path.dirname(bundlePath), fs.constants.W_OK);
    return bundlePath;
  } catch {
    return null;
  }
}

function applyNativeMacSelfUpdate() {
  if (!pendingSelfUpdate || !pendingSelfUpdate.extractedAppPath || !pendingSelfUpdate.targetAppPath) {
    return false;
  }

  const { extractedAppPath, targetAppPath, stagingDir } = pendingSelfUpdate;
  // Detached swap helper: waits for current process to exit, atomically swaps .app bundle with rollback safety, clears quarantine, and relaunches.
  const swapScript = [
    'set -e',
    'for i in $(seq 1 40); do kill -0 "$OLD_PID" 2>/dev/null || break; sleep 0.25; done',
    'BACKUP="${TARGET_APP}.backup-old"',
    'rm -rf "$BACKUP"',
    'mv "$TARGET_APP" "$BACKUP"',
    'if mv "$NEW_APP" "$TARGET_APP"; then',
    '  xattr -cr "$TARGET_APP" 2>/dev/null || true',
    '  rm -rf "$BACKUP" "$STAGING_DIR" 2>/dev/null || true',
    '  open -a "$TARGET_APP"',
    'else',
    '  mv "$BACKUP" "$TARGET_APP" 2>/dev/null || true',
    '  open -a "$TARGET_APP"',
    'fi',
  ].join('\n');

  const child = spawn('/bin/bash', ['-c', swapScript], {
    detached: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      OLD_PID: String(process.pid),
      TARGET_APP: targetAppPath,
      NEW_APP: extractedAppPath,
      STAGING_DIR: stagingDir,
    },
  });
  child.unref();
  app.quit();
  return true;
}

async function runGithubSelfUpdater(manual) {
  if (updateCheckInProgress) return;
  const { githubOwner, githubRepo, githubToken } = readUpdateConfig();

  if (!githubOwner || !githubRepo) {
    if (manual) {
      sendUpdateStatus({
        status: 'needs-setup',
        version: app.getVersion(),
        repoSlug: '',
        hasToken: Boolean(githubToken),
      });
    }
    return;
  }

  updateCheckInProgress = true;
  if (manual) {
    sendUpdateStatus({
      status: 'checking',
      version: app.getVersion(),
      repoSlug: `${githubOwner}/${githubRepo}`,
    });
  }

  try {
    const release = await fetchLatestGithubRelease(githubOwner, githubRepo, githubToken);
    const latestTag = String(release.tag_name || '').replace(/^v/i, '');

    if (!latestTag || compareSemver(latestTag, app.getVersion()) <= 0) {
      if (manual) {
        sendUpdateStatus({
          status: 'up-to-date',
          version: app.getVersion(),
          repoSlug: `${githubOwner}/${githubRepo}`,
          message: `You are running the latest version (v${app.getVersion()}).`,
        });
      }
      return;
    }

    const zipAsset = pickMacZipAsset(release.assets, process.arch);
    const dmgAsset = pickMacInstallerAsset(release.assets, process.arch);
    const fallbackUrl =
      dmgAsset?.browser_download_url ||
      (typeof release.html_url === 'string'
        ? release.html_url
        : `https://github.com/${githubOwner}/${githubRepo}/releases/latest`);

    const targetAppPath = canSelfReplaceCurrentMacApp();

    // If packaged in Applications (writable) and release has a macOS .zip asset, download & unpack in-app for 1-click Restart & Install!
    if (targetAppPath && zipAsset) {
      sendUpdateStatus({
        status: 'downloading',
        version: latestTag,
        percent: 1,
        repoSlug: `${githubOwner}/${githubRepo}`,
      });

      const stagingDir = path.join(os.tmpdir(), `logisim-update-${latestTag}-${Date.now()}`);
      fs.mkdirSync(stagingDir, { recursive: true });
      const zipPath = path.join(stagingDir, zipAsset.name);
      const assetDownloadUrl = githubToken && zipAsset.url ? zipAsset.url : zipAsset.browser_download_url;

      await downloadFileWithProgress(
        assetDownloadUrl,
        zipPath,
        (percent) => {
          sendUpdateStatus({
            status: 'downloading',
            version: latestTag,
            percent,
            repoSlug: `${githubOwner}/${githubRepo}`,
          });
        },
        githubToken
      );

      const extractDir = path.join(stagingDir, 'unpacked');
      const extractedAppPath = await extractMacZip(zipPath, extractDir);

      pendingSelfUpdate = {
        version: latestTag,
        extractedAppPath,
        targetAppPath,
        stagingDir,
      };

      sendUpdateStatus({
        status: 'downloaded',
        version: latestTag,
        repoSlug: `${githubOwner}/${githubRepo}`,
        releaseNotes: typeof release.name === 'string' ? release.name : `LogiSim Pro v${latestTag}`,
      });
      return;
    }

    // Fallback when running directly from a mounted read-only DMG or dev mode
    sendUpdateStatus({
      status: 'manual-download',
      version: latestTag,
      downloadUrl: fallbackUrl,
      repoSlug: `${githubOwner}/${githubRepo}`,
      message: !targetAppPath && app.isPackaged
        ? 'Move LogiSim Pro into Applications for 1-click self-updates, or download the new .dmg below.'
        : 'A newer Mac installer is available on GitHub Releases.',
    });
  } catch (err) {
    if (manual) {
      sendUpdateStatus({
        status: 'error',
        version: app.getVersion(),
        repoSlug: `${githubOwner}/${githubRepo}`,
        message: err instanceof Error ? err.message : 'Unable to reach GitHub Releases.',
      });
    }
  } finally {
    updateCheckInProgress = false;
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

function openUpdateSettingsPrompt() {
  const { githubOwner, githubRepo, githubToken } = readUpdateConfig();
  sendUpdateStatus({
    status: 'needs-setup',
    version: app.getVersion(),
    repoSlug: githubOwner && githubRepo ? `${githubOwner}/${githubRepo}` : '',
    hasToken: Boolean(githubToken),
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
                click: () => runGithubSelfUpdater(true),
              },
              {
                label: 'Configure Update Source...',
                click: () => openUpdateSettingsPrompt(),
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

function setupAutoUpdater() {
  if (!app.isPackaged) return;

  // Check silently 4 seconds after launch using the reliable GitHub Releases self-updater
  setTimeout(() => {
    runGithubSelfUpdater(false);
  }, 4000);
}

ipcMain.handle('logisim-get-version', () => app.getVersion());
ipcMain.handle('logisim-get-update-config', () => {
  const { githubOwner, githubRepo, githubToken } = readUpdateConfig();
  return {
    githubOwner,
    githubRepo,
    repoSlug: githubOwner && githubRepo ? `${githubOwner}/${githubRepo}` : '',
    hasToken: Boolean(githubToken),
  };
});
ipcMain.handle('logisim-set-update-repo', async (_event, repoInput, tokenInput = '') => {
  const parsed = parseGithubRepoUrl(repoInput);
  if (!parsed) {
    return {
      ok: false,
      error: 'Enter a valid GitHub repo like https://github.com/YungBenn80/LogiSim-Pro',
    };
  }
  const existing = readUpdateConfig();
  const nextToken =
    typeof tokenInput === 'string' && tokenInput.trim()
      ? tokenInput.trim()
      : existing.githubToken || '';
  saveUserUpdateConfig(parsed.owner, parsed.repo, nextToken);
  runGithubSelfUpdater(true);
  return {
    ok: true,
    repoSlug: `${parsed.owner}/${parsed.repo}`,
  };
});
ipcMain.handle('logisim-check-updates', () => {
  runGithubSelfUpdater(true);
  return true;
});
ipcMain.handle('logisim-install-update', () => {
  if (pendingSelfUpdate) {
    return applyNativeMacSelfUpdate();
  }
  if (autoUpdater && app.isPackaged) {
    autoUpdater.quitAndInstall(false, true);
    return true;
  }
  return false;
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

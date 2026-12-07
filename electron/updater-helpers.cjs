function normalizeVersion(raw) {
  return String(raw || '0.0.0')
    .trim()
    .replace(/^v/i, '')
    .split('-')[0]
    .split('.')
    .map((part) => {
      const n = Number.parseInt(part, 10);
      return Number.isFinite(n) ? n : 0;
    });
}

function compareSemver(a, b) {
  const pa = normalizeVersion(a);
  const pb = normalizeVersion(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

function parseGithubRepoUrl(remoteUrl) {
  const input = String(remoteUrl || '').trim();
  if (!input) return null;
  // Supports "owner/repo", "https://github.com/owner/repo(.git)", and "git@github.com:owner/repo(.git)"
  const shortMatch = input.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }
  const httpsMatch = input.match(/github\.com[/:]([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/i);
  if (!httpsMatch) return null;
  return {
    owner: httpsMatch[1],
    repo: httpsMatch[2],
  };
}

function pickMacInstallerAsset(assets, arch) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const preferredArch = arch === 'arm64' ? 'arm64' : 'x64';
  const dmgs = assets.filter(
    (asset) =>
      asset &&
      typeof asset.name === 'string' &&
      asset.name.toLowerCase().endsWith('.dmg') &&
      typeof asset.browser_download_url === 'string'
  );
  if (dmgs.length === 0) return null;

  if (preferredArch === 'arm64') {
    const armAsset = dmgs.find((asset) => asset.name.toLowerCase().includes('arm64'));
    if (armAsset) return armAsset;
  } else {
    const x64Asset = dmgs.find(
      (asset) =>
        asset.name.toLowerCase().includes('x64') ||
        (!asset.name.toLowerCase().includes('arm64') && !asset.name.toLowerCase().includes('universal'))
    );
    if (x64Asset) return x64Asset;
  }

  const universal = dmgs.find((asset) => asset.name.toLowerCase().includes('universal'));
  if (universal) return universal;

  return dmgs[0];
}

function pickMacZipAsset(assets, arch) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const preferredArch = arch === 'arm64' ? 'arm64' : 'x64';
  const zips = assets.filter(
    (asset) =>
      asset &&
      typeof asset.name === 'string' &&
      asset.name.toLowerCase().endsWith('.zip') &&
      typeof asset.browser_download_url === 'string'
  );
  if (zips.length === 0) return null;

  if (preferredArch === 'arm64') {
    const armZip = zips.find((asset) => asset.name.toLowerCase().includes('arm64'));
    if (armZip) return armZip;
  } else {
    // electron-builder names Intel macOS zips like "LogiSim Pro-1.0.1-mac.zip" (no "arm64") or "...-x64-mac.zip"
    const x64Zip = zips.find(
      (asset) =>
        asset.name.toLowerCase().includes('x64') ||
        (!asset.name.toLowerCase().includes('arm64') && !asset.name.toLowerCase().includes('universal'))
    );
    if (x64Zip) return x64Zip;
  }

  const universal = zips.find((asset) => asset.name.toLowerCase().includes('universal'));
  if (universal) return universal;

  return zips[0];
}

function resolveMacAppBundlePath(execPath) {
  if (typeof execPath !== 'string' || !execPath) return null;
  const marker = '.app/Contents/MacOS/';
  const idx = execPath.indexOf(marker);
  if (idx === -1) return null;
  return execPath.slice(0, idx + 4);
}

function isReadOnlyVolumePath(bundlePath) {
  if (typeof bundlePath !== 'string') return false;
  return bundlePath.startsWith('/Volumes/') || bundlePath.includes('/AppTranslocation/');
}

function isSafeGithubHttpsUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'github.com' ||
        parsed.hostname === 'api.github.com' ||
        parsed.hostname === 'objects.githubusercontent.com' ||
        parsed.hostname === 'release-assets.githubusercontent.com' ||
        parsed.hostname.endsWith('.githubusercontent.com'))
    );
  } catch {
    return false;
  }
}

function parseReleaseTagFromRedirectLocation(location) {
  if (typeof location !== 'string' || !location.trim()) return null;
  const cleaned = location.trim().split('#')[0].split('?')[0];
  const match = cleaned.match(/\/releases\/tag\/([^/]+)\/?$/i);
  if (!match || !match[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function parseExpandedAssetsHtml(html, owner, repo) {
  if (typeof html !== 'string' || !html) return [];
  const safeOwner = String(owner || '').trim();
  const safeRepo = String(repo || '').trim();
  if (!safeOwner || !safeRepo) return [];

  const assets = [];
  const seen = new Set();
  const hrefRegex = /href="(\/[^"]+\/releases\/download\/[^"]+)"/gi;
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    const relPath = match[1];
    const url = `https://github.com${relPath}`;
    if (!isSafeGithubHttpsUrl(url) || seen.has(url)) continue;
    const rawName = relPath.split('/').pop() || '';
    if (!rawName) continue;
    let name = rawName;
    try {
      name = decodeURIComponent(rawName);
    } catch {
      name = rawName;
    }
    seen.add(url);
    assets.push({
      name,
      browser_download_url: url,
    });
  }
  return assets;
}

function buildFallbackReleaseAssets(owner, repo, tag) {
  const safeOwner = encodeURIComponent(String(owner || '').trim());
  const safeRepo = encodeURIComponent(String(repo || '').trim());
  const safeTag = encodeURIComponent(String(tag || '').trim());
  const version = String(tag || '').trim().replace(/^v/i, '');
  if (!safeOwner || !safeRepo || !safeTag || !version) return [];

  const base = `https://github.com/${safeOwner}/${safeRepo}/releases/download/${safeTag}`;
  const names = [
    `LogiSim.Pro-${version}-arm64-mac.zip`,
    `LogiSim.Pro-${version}-arm64.dmg`,
    `LogiSim.Pro-${version}-mac.zip`,
    `LogiSim.Pro-${version}.dmg`,
  ];
  return names.map((name) => ({
    name,
    browser_download_url: `${base}/${encodeURIComponent(name)}`,
  }));
}

module.exports = {
  normalizeVersion,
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
};

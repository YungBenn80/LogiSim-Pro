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

module.exports = {
  normalizeVersion,
  compareSemver,
  parseGithubRepoUrl,
  pickMacInstallerAsset,
  pickMacZipAsset,
  resolveMacAppBundlePath,
  isReadOnlyVolumePath,
  isSafeGithubHttpsUrl,
};

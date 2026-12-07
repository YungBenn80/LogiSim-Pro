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
  // Supports https://github.com/owner/repo(.git) and git@github.com:owner/repo(.git)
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

  const exactArch = dmgs.find((asset) => asset.name.toLowerCase().includes(preferredArch));
  if (exactArch) return exactArch;

  const universal = dmgs.find((asset) => asset.name.toLowerCase().includes('universal'));
  if (universal) return universal;

  return dmgs[0];
}

function isSafeGithubHttpsUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'github.com' ||
        parsed.hostname === 'objects.githubusercontent.com' ||
        parsed.hostname === 'release-assets.githubusercontent.com')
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
  isSafeGithubHttpsUrl,
};

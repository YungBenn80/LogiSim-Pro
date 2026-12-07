import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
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
} = require('../../electron/updater-helpers.cjs');

describe('Desktop Updater & Release Helpers', () => {
  it('compares semantic versions accurately with or without leading v', () => {
    assert.equal(compareSemver('1.0.1', '1.0.0'), 1);
    assert.equal(compareSemver('v1.2.0', '1.1.9'), 1);
    assert.equal(compareSemver('2.0.0', '1.9.9'), 1);
    assert.equal(compareSemver('1.0.0', 'v1.0.0'), 0);
    assert.equal(compareSemver('1.0.0', '1.0.1'), -1);
  });

  it('parses HTTPS, SSH, and owner/repo GitHub inputs cleanly', () => {
    assert.deepEqual(parseGithubRepoUrl('https://github.com/acme/logisim-pro.git'), {
      owner: 'acme',
      repo: 'logisim-pro',
    });
    assert.deepEqual(parseGithubRepoUrl('https://github.com/acme/logisim-pro'), {
      owner: 'acme',
      repo: 'logisim-pro',
    });
    assert.deepEqual(parseGithubRepoUrl('git@github.com:acme/logisim-pro.git'), {
      owner: 'acme',
      repo: 'logisim-pro',
    });
    assert.deepEqual(parseGithubRepoUrl('acme/logisim-pro'), {
      owner: 'acme',
      repo: 'logisim-pro',
    });
    assert.equal(parseGithubRepoUrl('https://example.com/not-github'), null);
  });

  it('selects architecture-matched macOS .dmg and .zip update assets', () => {
    const assets = [
      {
        name: 'LogiSim-Pro-1.1.0.dmg',
        browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0.dmg',
      },
      {
        name: 'LogiSim-Pro-1.1.0-arm64.dmg',
        browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0-arm64.dmg',
      },
      {
        name: 'LogiSim-Pro-1.1.0-mac.zip',
        browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0-mac.zip',
      },
      {
        name: 'LogiSim-Pro-1.1.0-arm64-mac.zip',
        browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0-arm64-mac.zip',
      },
    ];
    assert.equal(pickMacInstallerAsset(assets, 'arm64')?.name, 'LogiSim-Pro-1.1.0-arm64.dmg');
    assert.equal(pickMacInstallerAsset(assets, 'x64')?.name, 'LogiSim-Pro-1.1.0.dmg');
    assert.equal(pickMacZipAsset(assets, 'arm64')?.name, 'LogiSim-Pro-1.1.0-arm64-mac.zip');
    assert.equal(pickMacZipAsset(assets, 'x64')?.name, 'LogiSim-Pro-1.1.0-mac.zip');
    assert.equal(pickMacZipAsset([], 'arm64'), null);
  });

  it('resolves macOS .app bundle paths and detects read-only mounted DMG volumes', () => {
    assert.equal(
      resolveMacAppBundlePath('/Applications/LogiSim Pro.app/Contents/MacOS/LogiSim Pro'),
      '/Applications/LogiSim Pro.app'
    );
    assert.equal(resolveMacAppBundlePath('/usr/local/bin/node'), null);
    assert.equal(isReadOnlyVolumePath('/Volumes/LogiSim Pro 1.0.0/LogiSim Pro.app'), true);
    assert.equal(isReadOnlyVolumePath('/Applications/LogiSim Pro.app'), false);
  });

  it('allows only verified GitHub HTTPS URLs for external downloads and redirects', () => {
    assert.equal(isSafeGithubHttpsUrl('https://github.com/acme/logisim-pro/releases/latest'), true);
    assert.equal(isSafeGithubHttpsUrl('https://objects.githubusercontent.com/file.zip'), true);
    assert.equal(isSafeGithubHttpsUrl('https://release-assets.githubusercontent.com/file.zip'), true);
    assert.equal(isSafeGithubHttpsUrl('http://github.com/acme/logisim-pro'), false);
    assert.equal(isSafeGithubHttpsUrl('javascript:alert(1)'), false);
    assert.equal(isSafeGithubHttpsUrl('https://evil.example.com/payload.zip'), false);
  });

  it('parses latest release tags and downloadable assets from rate-limit-free github.com web endpoints', () => {
    assert.equal(
      parseReleaseTagFromRedirectLocation('https://github.com/YungBenn80/LogiSim-Pro/releases/tag/v1.0.4'),
      'v1.0.4'
    );
    assert.equal(
      parseReleaseTagFromRedirectLocation('/YungBenn80/LogiSim-Pro/releases/tag/v1.2.3?foo=bar'),
      'v1.2.3'
    );
    assert.equal(parseReleaseTagFromRedirectLocation('https://github.com/YungBenn80/LogiSim-Pro/releases'), null);

    const sampleHtml = `
      <ul>
        <li><a href="/YungBenn80/LogiSim-Pro/releases/download/v1.0.4/LogiSim.Pro-1.0.4-arm64-mac.zip">zip</a></li>
        <li><a href="/YungBenn80/LogiSim-Pro/releases/download/v1.0.4/LogiSim.Pro-1.0.4-arm64.dmg">dmg</a></li>
        <li><a href="/YungBenn80/LogiSim-Pro/releases/download/v1.0.4/LogiSim.Pro-1.0.4-mac.zip">x64zip</a></li>
        <li><a href="/YungBenn80/LogiSim-Pro/releases/download/v1.0.4/LogiSim.Pro-1.0.4.dmg">x64dmg</a></li>
      </ul>
    `;
    const parsedAssets = parseExpandedAssetsHtml(sampleHtml, 'YungBenn80', 'LogiSim-Pro');
    assert.equal(parsedAssets.length, 4);
    assert.equal(pickMacZipAsset(parsedAssets, 'arm64')?.name, 'LogiSim.Pro-1.0.4-arm64-mac.zip');
    assert.equal(pickMacInstallerAsset(parsedAssets, 'x64')?.name, 'LogiSim.Pro-1.0.4.dmg');

    const fallbackAssets = buildFallbackReleaseAssets('YungBenn80', 'LogiSim-Pro', 'v1.0.4');
    assert.equal(fallbackAssets.length, 4);
    assert.equal(
      pickMacZipAsset(fallbackAssets, 'arm64')?.browser_download_url,
      'https://github.com/YungBenn80/LogiSim-Pro/releases/download/v1.0.4/LogiSim.Pro-1.0.4-arm64-mac.zip'
    );
  });
});

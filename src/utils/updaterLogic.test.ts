import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  compareSemver,
  parseGithubRepoUrl,
  pickMacInstallerAsset,
  isSafeGithubHttpsUrl,
} = require('../../electron/updater-helpers.cjs');

describe('Desktop Updater & Release Helpers', () => {
  it('compares semantic versions accurately with or without leading v', () => {
    assert.equal(compareSemver('1.0.1', '1.0.0'), 1);
    assert.equal(compareSemver('v1.2.0', '1.1.9'), 1);
    assert.equal(compareSemver('2.0.0', '1.9.9'), 1);
    assert.equal(compareSemver('1.0.0', 'v1.0.0'), 0);
    assert.equal(compareSemver('1.0.0', '1.0.1'), -1);
  });

  it('parses both HTTPS and SSH GitHub repository remotes cleanly', () => {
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
    assert.equal(parseGithubRepoUrl('https://example.com/not-github'), null);
  });

  it('selects the architecture-matched macOS .dmg installer asset', () => {
    const assets = [
      { name: 'LogiSim-Pro-1.1.0-x64.dmg', browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0-x64.dmg' },
      { name: 'LogiSim-Pro-1.1.0-arm64.dmg', browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0-arm64.dmg' },
      { name: 'LogiSim-Pro-1.1.0-arm64.zip', browser_download_url: 'https://github.com/acme/logisim-pro/releases/download/v1.1.0/LogiSim-Pro-1.1.0-arm64.zip' },
    ];
    assert.equal(pickMacInstallerAsset(assets, 'arm64')?.name, 'LogiSim-Pro-1.1.0-arm64.dmg');
    assert.equal(pickMacInstallerAsset(assets, 'x64')?.name, 'LogiSim-Pro-1.1.0-x64.dmg');
    assert.equal(pickMacInstallerAsset([], 'arm64'), null);
  });

  it('allows only verified GitHub HTTPS URLs for external download links', () => {
    assert.equal(isSafeGithubHttpsUrl('https://github.com/acme/logisim-pro/releases/latest'), true);
    assert.equal(isSafeGithubHttpsUrl('https://objects.githubusercontent.com/file.dmg'), true);
    assert.equal(isSafeGithubHttpsUrl('http://github.com/acme/logisim-pro'), false);
    assert.equal(isSafeGithubHttpsUrl('javascript:alert(1)'), false);
    assert.equal(isSafeGithubHttpsUrl('https://evil.example.com/payload.dmg'), false);
  });
});

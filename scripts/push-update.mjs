import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { parseGithubRepoUrl } = require('../electron/updater-helpers.cjs');

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
const updateConfigPath = path.join(root, 'electron', 'update-config.json');
const builderConfigPath = path.join(root, 'electron-builder.yml');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));
}

function run(cmd, options = {}) {
  return execSync(cmd, { cwd: root, stdio: 'inherit', ...options });
}

function runQuiet(cmd) {
  try {
    return execSync(cmd, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function bumpVersion(current, choice) {
  const parts = String(current || '1.0.0')
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);

  if (choice === '1' || choice === 'patch') return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  if (choice === '2' || choice === 'minor') return `${parts[0]}.${parts[1] + 1}.0`;
  if (choice === '3' || choice === 'major') return `${parts[0] + 1}.0.0`;
  if (/^\d+\.\d+\.\d+$/.test(choice)) return choice;
  return null;
}

function syncGithubPublishConfig(owner, repo) {
  fs.writeFileSync(
    updateConfigPath,
    `${JSON.stringify({ githubOwner: owner, githubRepo: repo }, null, 2)}\n`,
    'utf8'
  );

  let yml = fs.readFileSync(builderConfigPath, 'utf8');
  if (/^\s*owner:/m.test(yml)) {
    yml = yml.replace(/^\s*owner:.*$/m, `  owner: ${owner}`);
  } else {
    yml = yml.replace(/(provider:\s*github\s*\n)/, `$1  owner: ${owner}\n`);
  }
  if (/^\s*repo:/m.test(yml)) {
    yml = yml.replace(/^\s*repo:.*$/m, `  repo: ${repo}`);
  } else {
    yml = yml.replace(/(owner:\s*[^\n]+\n)/, `$1  repo: ${repo}\n`);
  }
  fs.writeFileSync(builderConfigPath, yml, 'utf8');
}

async function main() {
  console.log('\n======================================================');
  console.log('   LogiSim Pro — Easy Push-Update Release Publisher');
  console.log('======================================================\n');

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const currentVersion = pkg.version || '1.0.0';
  console.log(`Current app version: v${currentVersion}`);

  // 1. Ensure Git repo & GitHub remote are configured
  const isGitRepo = Boolean(runQuiet('git rev-parse --is-inside-work-tree'));
  if (!isGitRepo) {
    console.log('\nInitializing local Git repository...');
    run('git init -b main');
  }

  let remoteUrl = runQuiet('git remote get-url origin');
  let parsedRepo = parseGithubRepoUrl(remoteUrl);

  if (!parsedRepo) {
    console.log('\nNo GitHub remote is linked yet.');
    console.log('Create a free GitHub repository (e.g. https://github.com/your-name/logisim-pro) and paste its URL below:');
    const entered = await ask('GitHub Repo URL: ');
    parsedRepo = parseGithubRepoUrl(entered);
    if (!parsedRepo) {
      console.error('\nInvalid GitHub URL. Expected format: https://github.com/OWNER/REPO');
      process.exit(1);
    }
    if (remoteUrl) {
      run(`git remote set-url origin "${entered}"`);
    } else {
      run(`git remote add origin "${entered}"`);
    }
    remoteUrl = entered;
  }

  console.log(`Target GitHub Releases repo: https://github.com/${parsedRepo.owner}/${parsedRepo.repo}`);
  syncGithubPublishConfig(parsedRepo.owner, parsedRepo.repo);

  // 2. Ask for next version
  const patchPreview = bumpVersion(currentVersion, 'patch');
  const minorPreview = bumpVersion(currentVersion, 'minor');
  const majorPreview = bumpVersion(currentVersion, 'major');

  console.log('\nChoose the update version to push:');
  console.log(`  1) Patch bugfix   -> v${patchPreview}  (default)`);
  console.log(`  2) Minor feature  -> v${minorPreview}`);
  console.log(`  3) Major release  -> v${majorPreview}`);
  console.log('  Or type a custom version like 1.2.3');

  const rawChoice = (await ask('\nSelect [1/2/3 or x.y.z] (Enter = 1): ')) || '1';
  const nextVersion = bumpVersion(currentVersion, rawChoice);
  if (!nextVersion) {
    console.error(`\nInvalid version selection: "${rawChoice}"`);
    process.exit(1);
  }

  const releaseNote =
    (await ask('Short update summary (e.g. "Added new customs lab"): ')) ||
    `Release v${nextVersion}`;

  // 3. Pre-flight verification (typecheck + offline desktop bundle build)
  console.log('\n[1/4] Verifying TypeScript types...');
  run('npm run lint');

  console.log('\n[2/4] Verifying offline desktop production build...');
  run('npm run build:desktop');

  // 4. Bump package.json version, commit, tag & push
  console.log(`\n[3/4] Bumping version to v${nextVersion} and creating release tag...`);
  pkg.version = nextVersion;
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

  run('git add -A');
  const safeMessage = releaseNote.replace(/"/g, '\\"');
  run(`git commit -m "release: v${nextVersion} — ${safeMessage}"`);
  run(`git tag -a "v${nextVersion}" -m "LogiSim Pro v${nextVersion}: ${safeMessage}"`);

  console.log('\n[4/4] Pushing release tag to GitHub Actions macOS builder...');
  const branch = runQuiet('git rev-parse --abbrev-ref HEAD') || 'main';
  run(`git push -u origin "${branch}" --follow-tags`);

  console.log('\n======================================================');
  console.log(` SUCCESS! LogiSim Pro v${nextVersion} update pushed!`);
  console.log('======================================================');
  console.log(`Watch the macOS .dmg build live (~2-3 min):`);
  console.log(`  https://github.com/${parsedRepo.owner}/${parsedRepo.repo}/actions`);
  console.log(`\nOnce finished, your .dmg installer & auto-update feed go live at:`);
  console.log(`  https://github.com/${parsedRepo.owner}/${parsedRepo.repo}/releases/tag/v${nextVersion}\n`);
}

main()
  .catch((err) => {
    console.error('\nPush update failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(() => {
    rl.close();
  });

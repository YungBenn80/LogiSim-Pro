import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const resDir = path.join(root, 'electron', 'resources');
const iconsetDir = path.join(resDir, 'icon.iconset');
const svgSource = path.join(root, 'public', 'favicon.svg');
const pngMaster = path.join(resDir, 'icon-1024.png');
const icnsOut = path.join(resDir, 'icon.icns');

fs.mkdirSync(resDir, { recursive: true });

if (process.platform !== 'darwin') {
  console.log('Skipping native .icns generation (requires macOS sips & iconutil).');
  process.exit(0);
}

// Use the tracked pre-rendered 1024x1024 PNG; fall back to qlmanage only if missing.
if (!fs.existsSync(pngMaster) && fs.existsSync(svgSource)) {
  try {
    execSync(`qlmanage -t -s 1024 -o "${resDir}" "${svgSource}"`, { stdio: 'ignore' });
    const generated = path.join(resDir, 'favicon.svg.png');
    if (fs.existsSync(generated)) {
      fs.renameSync(generated, pngMaster);
    }
  } catch {
    // Handled below
  }
}

if (!fs.existsSync(pngMaster)) {
  console.error('Missing electron/resources/icon-1024.png source icon.');
  process.exit(1);
}

console.log('Generating native macOS electron/resources/icon.icns from icon-1024.png...');
fs.rmSync(iconsetDir, { recursive: true, force: true });
fs.mkdirSync(iconsetDir, { recursive: true });

const sizes = [16, 32, 64, 128, 256, 512];
for (const size of sizes) {
  execSync(
    `sips -z ${size} ${size} "${pngMaster}" --out "${path.join(iconsetDir, `icon_${size}x${size}.png`)}"`,
    { stdio: 'ignore' }
  );
  const retina = size * 2;
  execSync(
    `sips -z ${retina} ${retina} "${pngMaster}" --out "${path.join(iconsetDir, `icon_${size}x${size}@2x.png`)}"`,
    { stdio: 'ignore' }
  );
}

execSync(`iconutil -c icns "${iconsetDir}" -o "${icnsOut}"`, { stdio: 'inherit' });
fs.rmSync(iconsetDir, { recursive: true, force: true });
console.log(`Created ${icnsOut}`);

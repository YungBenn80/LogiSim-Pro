import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const buildDir = path.join(root, 'build');
const iconsetDir = path.join(buildDir, 'icon.iconset');
const svgSource = path.join(root, 'public', 'favicon.svg');
const pngMaster = path.join(buildDir, 'icon-1024.png');
const icnsOut = path.join(buildDir, 'icon.icns');

fs.mkdirSync(buildDir, { recursive: true });

if (process.platform !== 'darwin') {
  console.log('Skipping native .icns generation (requires macOS sips & iconutil).');
  process.exit(0);
}

// Use the pre-rendered crisp 1024x1024 PNG if present; fall back to qlmanage only if missing.
if (!fs.existsSync(pngMaster) && fs.existsSync(svgSource)) {
  try {
    execSync(`qlmanage -t -s 1024 -o "${buildDir}" "${svgSource}"`, { stdio: 'ignore' });
    const generated = path.join(buildDir, 'favicon.svg.png');
    if (fs.existsSync(generated)) {
      fs.renameSync(generated, pngMaster);
    }
  } catch {
    // Handled below
  }
}

if (!fs.existsSync(pngMaster)) {
  console.error('Missing build/icon-1024.png source icon.');
  process.exit(1);
}

console.log('Generating native macOS build/icon.icns from build/icon-1024.png...');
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

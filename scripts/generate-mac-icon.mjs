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

if (!fs.existsSync(svgSource)) {
  console.error('Missing public/favicon.svg source icon.');
  process.exit(1);
}

console.log('Generating macOS .icns app icon from public/favicon.svg...');

// Render SVG -> 1024x1024 PNG using macOS qlmanage or sips
try {
  execSync(`qlmanage -t -s 1024 -o "${buildDir}" "${svgSource}"`, { stdio: 'ignore' });
  const generated = path.join(buildDir, 'favicon.svg.png');
  if (fs.existsSync(generated)) {
    fs.renameSync(generated, pngMaster);
  }
} catch {
  // Fallback: copy png if user placed build/icon-1024.png manually
}

if (!fs.existsSync(pngMaster)) {
  console.log('Note: Could not auto-rasterize SVG via qlmanage. Place a 1024x1024 PNG at build/icon-1024.png and re-run.');
  process.exit(0);
}

fs.rmSync(iconsetDir, { recursive: true, force: true });
fs.mkdirSync(iconsetDir, { recursive: true });

const sizes = [16, 32, 64, 128, 256, 512];
for (const size of sizes) {
  execSync(`sips -z ${size} ${size} "${pngMaster}" --out "${path.join(iconsetDir, `icon_${size}x${size}.png`)}"`, { stdio: 'ignore' });
  const retina = size * 2;
  execSync(`sips -z ${retina} ${retina} "${pngMaster}" --out "${path.join(iconsetDir, `icon_${size}x${size}@2x.png`)}"`, { stdio: 'ignore' });
}

execSync(`iconutil -c icns "${iconsetDir}" -o "${icnsOut}"`, { stdio: 'inherit' });
fs.rmSync(iconsetDir, { recursive: true, force: true });
console.log(`Created ${icnsOut}`);

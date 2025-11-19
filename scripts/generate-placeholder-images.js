// Node script to generate small placeholder PNGs (1x1 transparent) for local testing.
// Usage: node scripts/generate-placeholder-images.js
const fs = require('fs');
const path = require('path');

const base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAA1JREFUCB1j+P///38ACfsD/0d6R0MAAAAASUVORK5CYII='; // 1x1 transparent PNG

const files = [
  'assets/icon.png',
  'assets/splash.png',
  'assets/adaptive-icon.png',
  'assets/favicon.png',
  'src/assets/icon.png',
  'src/assets/splash.png',
  'src/assets/adaptive-icon.png',
  'src/assets/favicon.png',
];

files.forEach((f) => {
  const outPath = path.join(__dirname, '..', f);
  const dir = path.dirname(outPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
  console.log('Wrote', outPath);
});

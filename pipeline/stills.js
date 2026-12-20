const { chromium } = require('playwright');
const { execSync } = require('child_process');
process.chdir(__dirname);
require('fs').mkdirSync('out/stills', { recursive: true });
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('http://localhost:5173/pipeline/render.html?rs=1.5');
  await p.waitForFunction('window.READY===true');
  const names = ['hero', 'hero_cut', 'exploded', 's10_ok', 's4_gauge'];
  for (let i = 1; i <= 9; i++) names.push(`s${i}_ok`, `s${i}_bad`);
  for (const n of names) {
    await p.evaluate((n) => window.still(n), n);
    await p.screenshot({
      path: `out/stills/${n}.jpg`,
      type: 'jpeg',
      quality: 88,
      clip: { x: 0, y: 0, width: 1920, height: 1080 },
    });
  }
  await b.close();
  const pairs = [];
  for (let i = 1; i <= 9; i++) pairs.push(`s${i}_ok`, `s${i}_bad`);
  execSync(
    `ffmpeg -y -loglevel error ${pairs.map((f) => `-i out/stills/${f}.jpg`).join(' ')} -filter_complex "${pairs.map((f, i) => `[${i}:v]scale=480:270[v${i}]`).join(';')};${pairs.map((f, i) => `[v${i}]`).join('')}xstack=inputs=18:layout=${pairs.map((f, i) => `${(i % 4) * 480}_${Math.floor(i / 4) * 270}`).join('|')}" -q:v 3 out/contact-sheet.jpg`,
  );
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

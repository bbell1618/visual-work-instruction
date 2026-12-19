// usage: node render.js id1,id2,...   -> out/clips/<id>.v.mp4 (video only)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
process.chdir(__dirname);
fs.mkdirSync('out/clips', { recursive: true });
(async () => {
  const cues = JSON.parse(fs.readFileSync('cues.json'));
  const ids = process.argv[2]?.split(',') ?? Object.keys(cues);
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto('http://localhost:5173/pipeline/render.html?rs=1.5');
  await p.waitForFunction('window.READY===true');
  for (const id of ids) {
    const n = cues[id].frames,
      tmp = `out/clips/${id}.tmp.mp4`,
      t0 = Date.now();
    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        '30',
        '-c:v',
        'mjpeg',
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-crf',
        '20',
        '-preset',
        'medium',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '30',
        '-g',
        '60',
        '-video_track_timescale',
        '15360',
        tmp,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = new Promise((r) => ff.on('close', r));
    for (let i = 0; i < n; i++) {
      await p.evaluate(([id, t]) => window.frame(id, t), [id, i / 30]);
      const buf = await p.screenshot({
        type: 'jpeg',
        quality: 94,
        clip: { x: 0, y: 0, width: 1920, height: 1080 },
      });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 150 == 0) console.log(id, i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    ff.stdin.end();
    const code = await done;
    if (code !== 0) throw new Error('FFmpeg failed for ' + id);
    fs.renameSync(tmp, `out/clips/${id}.v.mp4`);
    console.log('DONE', id, code, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  await b.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

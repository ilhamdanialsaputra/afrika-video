// Render HTML -> klip MP4 BISU (tanpa audio), FRAME PER FRAME (bukan rekam layar).
// Arsitektur sama dengan repo lama: Playwright + Chromium headless -> screenshot JPEG -> pipe ke FFmpeg.
// Bedanya: waktu tidak dipalsukan lewat jam virtual, tapi lewat window.seekTo(detik) (semua animasi = fungsi waktu).
// Render per babak supaya hemat memori/waktu:  CHAPTER=3 node render.js  ->  clip-3.mp4
// Atau rentang bebas:  START=100 END=130 OUT=tes.mp4 node render.js
const { chromium } = require(process.env.PW_PATH || 'playwright');
const { spawn } = require('child_process');
const path = require('path');

const W = 1920, H = 1080, FPS = 30;
const CRF = process.env.CRF || '24';

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-gpu', '--disable-partial-raster', '--disable-skia-runtime-opts',
    '--disable-threaded-animation', '--disable-checker-imaging', '--disable-image-animation-resync', '--run-all-compositor-stages-before-draw'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto('file://' + path.resolve('index.html') + '?render=1', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  console.log('Font ke-load:', await page.evaluate(() => document.fonts.check('900 40px "Playfair Display"') && document.fonts.check('700 40px "Barlow Condensed"')));

  const info = await page.evaluate(() => ({ total: window.TL.total, ch: window.TL.chapters.map(c => c && [c.t0, c.t1]) }));
  let start = Number(process.env.START || 0), end = Number(process.env.END || info.total);
  if (process.env.CHAPTER) { const c = info.ch[Number(process.env.CHAPTER)]; if (!c) throw new Error('CHAPTER tidak valid'); [start, end] = c; }
  const OUT = process.env.OUT || (process.env.CHAPTER ? `clip-${process.env.CHAPTER}.mp4` : 'video-penuh.mp4');
  const f0 = Math.round(start * FPS), f1 = Math.round(end * FPS), N = f1 - f0;
  console.log(`Render ${start}s-${end}s = ${N} frame -> ${OUT}`);

  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-an',                                   // WAJIB bisu: tanpa track audio
    '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-maxrate', '3400k', '-bufsize', '6800k', '-pix_fmt', 'yuv420p',
    '-profile:v', 'high', '-level', '4.1', '-r', String(FPS), '-g', String(FPS), '-bf', '2',
    '-movflags', '+faststart', OUT
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise(res => ff.on('close', res));

  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await page.evaluate(t => window.seekTo(t), (f0 + i) / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${N}  (${((Date.now() - t0) / 1000).toFixed(0)} dtk)`);
  }
  ff.stdin.end(); await ffDone; await browser.close();
  console.log('Selesai ->', OUT, ((Date.now() - t0) / 1000).toFixed(0) + ' dtk');
})();

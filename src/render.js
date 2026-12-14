// Renderiza fotogramas del lienzo con Chromium (Playwright) y los envía a ffmpeg.
// Uso: node render.js stills t1,t2,...  |  node render.js video <start> <end> <out.mp4>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30;
(async () => {
  const [mode, a, b, out] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('file://' + path.join(__dirname, 'art', process.env.PAGE || 'index.html'));
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, 'art', process.env.TL || 'timeline.json')));
  await page.evaluate(tl => window.init(tl), tl);
  const grab = async t => { await page.evaluate(t => window.renderFrame(t), t); const d = await page.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.93)); return Buffer.from(d.split(',')[1], 'base64'); };
  if (mode === 'stills') {
    const od = b || 'stills'; fs.mkdirSync(od, { recursive: true });
    for (const t of a.split(',').map(Number)) fs.writeFileSync(path.join(od, `t${t.toFixed(2)}.jpg`), await grab(t));
  } else {
    const f0 = Math.round(+a * FPS), f1 = Math.round(+b * FPS);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = f0; f < f1; f++) {
      const buf = await grab(f / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 150 === 0) console.log(out, f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();

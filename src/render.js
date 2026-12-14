// Renderiza cuadros con Chromium headless (Playwright).
// Uso: node render.js stills out_dir t1 t2 ...   |   node render.js video out.mp4 startFrame endFrame
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30;
const root = path.resolve(__dirname, '..');
const BUILD = path.join(root, process.env.BUILD || 'build');
const PAGE = path.join(root, process.env.PAGE || 'src/index.html');
const data = JSON.parse(fs.readFileSync(path.join(BUILD, process.env.WORDS || 'words.json'), 'utf8'));
const TAIL = 5.5; // cierre 'CONTINUARÁ...' tras la última palabra
const TOTAL = parseFloat(process.env.TOTAL || (data.total + (data.tail ?? TAIL)).toFixed(3));

(async () => {
  const [mode, out, ...args] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--force-color-profile=srgb'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e); process.exit(1); });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto('file://' + PAGE);
  if (!(await page.evaluate(() => window.fontsReady()))) throw new Error('fonts');
  const info = await page.evaluate(([d, t]) => window.setup(d, t), [data, TOTAL]);
  if (mode === 'info') { fs.writeFileSync(path.join(BUILD, 'schedule.json'), JSON.stringify(info, null, 1)); console.log('total', TOTAL, 'bounds', info.bounds.map(b => b.toFixed(2)).join(' '), info.beats ? 'beats ' + info.beats.map(b => b.toFixed(2)).join(' ') : ''); await browser.close(); return; }
  const shot = async t => { await page.evaluate(t => window.renderFrame(t), t); return page.screenshot({ type: 'png', omitBackground: false }); };
  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const t of args) fs.writeFileSync(path.join(out, `t${parseFloat(t).toFixed(2)}.png`), await shot(parseFloat(t)));
  } else {
    const [f0, f1] = args.map(Number);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) {
      const buf = await shot(f / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(out, f);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

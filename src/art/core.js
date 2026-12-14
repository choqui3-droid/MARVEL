// ===== Núcleo de render: utilidades, efectos, texto y subtítulos =====
const W = 1080, H = 1920, FPS = 30;
const INK = '#05070c';
const GOLD = '#FFD60A', ALERT = '#FF3B30';
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
const ctxRef = { set: g => { ctx = g; } };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const backOut = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647, (s - 1) / 2147483646); }
function noise1(x) { const i = Math.floor(x), f = x - i; const h = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; }

function P(d) { return new Path2D(d); }
function lg(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rg(x, y, r0, r1, stops, x1, y1) { const g = ctx.createRadialGradient(x, y, r0, x1 ?? x, y1 ?? y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function fillP(p, fill) { ctx.fillStyle = fill; ctx.fill(p); }
function ink(p, lw = 5, col = INK) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
function shape(d, fill, lw = 5, col = INK) { const p = typeof d === 'string' ? P(d) : d; if (fill) fillP(p, fill); if (lw) ink(p, lw, col); return p; }
function clipped(p, fn) { ctx.save(); ctx.clip(p); fn(); ctx.restore(); }
function withT(x, y, s, r, fn) { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); }
function line(x0, y0, x1, y1, lw, col) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
function circle(x, y, r, fill, lw = 0, col = INK) { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); if (fill) fillP(p, fill); if (lw) ink(p, lw, col); return p; }
function off(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, c); return c; }
function starPath(cx, cy, R, r, rot = -Math.PI / 2) { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5; const rr = i % 2 ? r : R; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; }
function glow(x, y, r, col, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = rg(x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// ---------- texturas precalculadas ----------
const TEX = {};
function buildTextures() {
  // grano de película
  TEX.grain = [0, 1, 2, 3].map(k => off(540, 960, (g) => {
    const id = g.createImageData(540, 960); const r = rng(77 + k * 13);
    for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    g.putImageData(id, 0, 0);
  }));
  // trama de semitono (puntos de cómic)
  TEX.halftone = off(24, 24, g => { g.fillStyle = '#000'; g.beginPath(); g.arc(6, 6, 3.6, 0, 7); g.arc(18, 18, 3.6, 0, 7); g.fill(); });
  // humo: manchas suaves
  TEX.smoke = [1, 2, 3].map(k => off(900, 900, g => {
    const r = rng(k * 991);
    for (let i = 0; i < 70; i++) {
      const x = 150 + r() * 600, y = 150 + r() * 600, rad = 60 + r() * 220;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const a = 0.05 + r() * 0.09; gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }));
  // bokeh de ciudad nocturna
  TEX.bokeh = off(1200, 2100, g => {
    const r = rng(4242);
    for (let i = 0; i < 140; i++) {
      const x = r() * 1200, y = r() * 2100, rad = 12 + r() * 70;
      const pal = ['80,160,255', '40,110,255', '120,200,255', '255,190,90', '255,60,60', '180,220,255'];
      const c = pal[Math.floor(r() * pal.length)];
      const gr = g.createRadialGradient(x, y, rad * 0.55, x, y, rad);
      const a = 0.12 + r() * 0.35;
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(0.85, `rgba(${c},${a * 0.9})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
  });
  // destello radial
  TEX.flare = off(512, 512, g => { const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); });
}

// ---------- efectos globales ----------
function drawGrain(t, a = 0.07) {
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * FPS) % 4], 0, 0, W, H); ctx.restore();
}
function drawHalftone(a = 0.08, comp = 'multiply') {
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = comp;
  ctx.fillStyle = ctx.createPattern(TEX.halftone, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
}
function vignette(a = 0.75, inner = 0.45) {
  ctx.save(); ctx.fillStyle = rg(W / 2, H / 2, H * inner * 0.5, H * 0.78, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
function rain(t, opts = {}) {
  const { n = 260, seed = 1, speed = 2600, len = 70, ang = 0.18, alpha = 0.45, col = '190,215,255', lw = 2, wind = 0 } = opts;
  const r = rng(seed); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x0 = r() * (W + 400) - 200, y0 = r() * H, sp = speed * (0.7 + r() * 0.6), L = len * (0.6 + r() * 0.8), a = alpha * (0.4 + r() * 0.6);
    const dy = (y0 + t * sp) % (H + L * 2) - L; const dx = x0 + (dy) * ang + wind * t;
    ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = lw * (0.6 + r() * 0.7);
    ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + L * ang, dy + L); ctx.stroke();
  }
  ctx.restore();
}
function splashes(t, y0, y1, n = 40, seed = 9, col = '200,225,255') {
  const r = rng(seed); ctx.save();
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = lerp(y0, y1, r()), per = 0.35 + r() * 0.5, ph = r();
    const k = ((t / per + ph) % 1); const rad = 4 + k * (18 + r() * 18) * (0.5 + (y - y0) / (y1 - y0 + 1));
    ctx.strokeStyle = `rgba(${col},${0.5 * (1 - k)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
function smokeLayer(t, k, x, y, s, a, tint = null, drift = 20) {
  ctx.save(); ctx.globalAlpha = a;
  const img = TEX.smoke[k % 3]; const sz = 900 * s;
  const ox = x + Math.sin(t * 0.3 + k) * drift + t * drift * 0.6, oy = y + Math.cos(t * 0.23 + k * 2) * drift * 0.5;
  if (tint) { ctx.filter = 'none'; }
  ctx.drawImage(img, ox - sz / 2, oy - sz / 2, sz, sz);
  ctx.restore();
}
function sparks(t0, t, x, y, n = 60, seed = 3, spread = Math.PI * 2, dir = 0, power = 1) {
  const dt = t - t0; if (dt < 0 || dt > 1.4) return;
  const r = rng(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = dir + (r() - 0.5) * spread, v = (500 + r() * 1300) * power, life = 0.4 + r() * 0.9;
    if (dt > life) continue; const k = dt / life;
    const px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + 900 * dt * dt;
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 1800 * dt; const tl = 0.035;
    ctx.strokeStyle = `rgba(255,${200 - k * 120 | 0},${90 - k * 80 | 0},${1 - k})`; ctx.lineWidth = 3.5 * (1 - k) + 1;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - vx * tl, py - vy * tl); ctx.stroke();
  }
  ctx.restore();
}
function flash(a, col = '255,255,255') { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ---------- texto ----------
const FONT = '"Inter Display","Inter",sans-serif';
function setFont(px, w = 900) { ctx.font = `${w} ${px}px ${FONT}`; }
function outlinedText(txt, x, y, px, fill, opts = {}) {
  const { stroke = 16, strokeCol = '#000', w = 900, align = 'center', shadow = true, spacing = 0 } = opts;
  ctx.save(); setFont(px, w); ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (spacing) ctx.letterSpacing = spacing + 'px';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; }
  ctx.lineWidth = stroke; ctx.strokeStyle = strokeCol; ctx.strokeText(txt, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fill; ctx.fillText(txt, x, y); ctx.restore();
}
function fitPx(txt, px, maxW, w = 900, spacing = 0) { setFont(px, w); ctx.letterSpacing = spacing + 'px'; let m = ctx.measureText(txt).width; ctx.letterSpacing = '0px'; return m > maxW ? px * maxW / m : px; }

// Título superior centrado en Y = 340
function titleBlock(t, t0, lines, opts = {}) {
  const dt = t - t0; if (dt < 0) return;
  const out = opts.t1 != null ? 1 - ss(opts.t1 - 0.25, opts.t1, t) : 1; if (out <= 0) return;
  const k = backOut(dt / 0.45); const a = clamp(dt / 0.15) * out;
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(540, 340); ctx.scale(lerp(1.35, 1, k), lerp(1.35, 1, k)); ctx.translate(-540, -340);
  // lines: [{txt, px, fill, kicker}]
  const gap = 10; let tot = lines.reduce((s, l) => s + l.px * 1.02 + gap, -gap); let y = 340 - tot / 2;
  for (const l of lines) {
    const px = fitPx(l.txt, l.px, 1000, 900, l.sp || 0); const cy = y + px * 0.51;
    if (l.kicker) {
      setFont(px, 900); ctx.letterSpacing = (l.sp || 0) + 'px'; const mw = ctx.measureText(l.txt).width; ctx.letterSpacing = '0px';
      ctx.save(); ctx.translate(540, cy); ctx.rotate(-0.02);
      ctx.fillStyle = '#000'; ctx.fillRect(-mw / 2 - 26 + 7, -px * 0.68 + 7, mw + 52, px * 1.36);
      ctx.fillStyle = l.kicker; ctx.fillRect(-mw / 2 - 26, -px * 0.68, mw + 52, px * 1.36);
      ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.strokeRect(-mw / 2 - 26, -px * 0.68, mw + 52, px * 1.36);
      ctx.restore();
      outlinedText(l.txt, 540, cy + 2, px, l.fill || '#fff', { stroke: 8, shadow: false, spacing: l.sp || 0 });
    } else outlinedText(l.txt, 540, cy, px, l.fill || '#fff', { stroke: l.stroke || 18, spacing: l.sp || 0 });
    y += px * 1.02 + gap;
  }
  ctx.restore();
}
function stamp(t, t0, txt, x, y, rot, px = 70, col = '#e3172b') {
  const dt = t - t0; if (dt < 0) return; const k = clamp(dt / 0.18);
  const s = lerp(2.6, 1, easeOut(k)); ctx.save(); ctx.globalAlpha = clamp(dt / 0.1);
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  setFont(px, 900); ctx.letterSpacing = '4px'; const mw = ctx.measureText(txt).width; ctx.letterSpacing = '0px';
  const bw = mw + 70, bh = px * 1.55;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(-bw / 2 + 8, -bh / 2 + 8, bw, bh);
  ctx.fillStyle = col; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.strokeRect(-bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24);
  ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '4px';
  ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText(txt, 0, 3); ctx.fillText(txt, 0, 3);
  ctx.restore();
}

// ---------- subtítulos magnéticos palabra por palabra (Y = 1280) ----------
const SUB_Y = 1280;
const RED_WORDS = new Set(['SHIELD', 'FURY', 'EMBOSCADA', 'BRUTAL', 'ASESINO', 'FANTASMA', 'SOLDADO', 'INVIERNO', 'METÁLICO', 'HERIDO', 'NADIE', 'FUGITIVO', 'SOMBRAS', 'MÁSCARA', 'ENEMIGO', 'BLOQUEÓ', 'DOOMSDAY', 'USB', 'TRAICIÓN', 'ADENTRO']);
let SUB_GROUPS = [];
function buildSubtitles(words) {
  // agrupa de 1 a 3 palabras, cortando en cambios de frase o pausas
  const g = []; let cur = [];
  const BREAK_AFTER = new Set(['Marvel', 'Doomsday', 'Invierno', 'partes', 'adentro', 'York', 'SHIELD', 'Fury', 'agencia', 'noche', 'calle', 'brutal', 'real', 'mano', 'Steve', 'encriptada', 'caer', 'nadie', 'agencia', 'Romanoff', 'sombras', 'máscara', 'América']);
  words.forEach((w, i) => {
    cur.push(w); const nx = words[i + 1];
    const chars = cur.reduce((s, x) => s + x.w.length + 1, 0);
    if (!nx || nx.s !== w.s || BREAK_AFTER.has(w.w) || cur.length >= 3 || chars > 15 || (nx.t - w.e) > 0.35) { g.push(cur); cur = []; }
  });
  SUB_GROUPS = g.map((ws, i) => ({ ws, t0: ws[0].t - 0.04, t1: Math.min((g[i + 1] ? g[i + 1][0].t - 0.04 : 1e9), ws[ws.length - 1].e + 0.45) }));
}
function drawSubtitles(t) {
  const grp = SUB_GROUPS.find(g => t >= g.t0 && t < g.t1); if (!grp) return;
  const px0 = 96; const words = grp.ws.map(w => w.w.toUpperCase());
  setFont(px0, 900); const spc = 40;
  const actIdx = grp.ws.findIndex((w, i) => t >= w.t - 0.03 && t < (grp.ws[i + 1] ? grp.ws[i + 1].t - 0.03 : grp.t1));
  let widths = words.map((w, i) => ctx.measureText(w).width * (i === actIdx ? 1.16 : 1)); let total = widths.reduce((a, b) => a + b, 0) + spc * (words.length - 1);
  const sc = total > 980 ? 980 / total : 1; const px = px0 * sc; widths = widths.map(w => w * sc); total *= sc;
  const pop = backOut((t - grp.t0) / 0.22); const gs = lerp(0.6, 1, pop);
  ctx.save(); ctx.translate(540, SUB_Y); ctx.scale(gs, gs);
  let x = -total / 2;
  grp.ws.forEach((w, i) => {
    const active = t >= w.t - 0.03 && t < (grp.ws[i + 1] ? grp.ws[i + 1].t - 0.03 : grp.t1);
    const done = t >= w.t - 0.03;
    const up = words[i].replace(/[^A-ZÁÉÍÓÚÑÜ0-9]/g, '');
    const hot = RED_WORDS.has(up);
    const col = active ? (hot ? ALERT : GOLD) : '#ffffff';
    const k = active ? backOut((t - w.t + 0.03) / 0.16) : 0; const s = active ? lerp(1, 1.16, clamp(k)) : 1;
    const cx = x + widths[i] / 2;
    ctx.save(); ctx.translate(cx, active ? -6 : 0); ctx.scale(s, s); ctx.rotate(active ? -0.025 : 0);
    ctx.globalAlpha = done ? 1 : 0.92;
    setFont(px, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
    ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.strokeText(words[i], 0, 0); // 16px centrado = borde negro de 8px
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; ctx.fillText(words[i], 0, 0);
    ctx.restore();
    x += widths[i] + spc * sc;
  });
  ctx.restore();
}

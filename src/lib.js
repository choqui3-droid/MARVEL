// ===== Utilidades de dibujo estilo cómic (Canvas 2D) =====
const W = 1080, H = 1920;
const SAFE = { x0: 120, x1: 930, y0: 300, y1: 1380 };
const CX = (SAFE.x0 + SAFE.x1) / 2;          // 525: centro horizontal de la zona segura
const PANEL = { x: 140, y: 480, w: 770, h: 620 }; // escenario Y 480..1100
const YEL = '#FFD60A', GRN = '#00FF88', INK = '#0b0b14';

const mainCanvas = document.getElementById('c');
let ctx = mainCanvas.getContext('2d');

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeOutBack = t => { t = clamp(t); const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// --- Path2D desde SVG + espejo horizontal ---
const _pc = new Map();
function P(s) { let p = _pc.get(s); if (!p) { p = new Path2D(s); if (_pc.size < 4000) _pc.set(s, p); } return p; }
function mirror(s) { // invierte X en comandos absolutos M L C Q Z
  return s.replace(/(-?\d*\.?\d+)\s*[, ]\s*(-?\d*\.?\d+)/g, (m, x, y) => `${-parseFloat(x)} ${y}`);
}

// --- Relleno con cel-shading: luz, sombra recortada y contorno de tinta ---
function cel(p, base, shade, hi, o = {}) {
  if (typeof p === 'string') p = P(p);
  const dx = o.dx ?? 16, dy = o.dy ?? 12, hx = o.hx ?? 5, hy = o.hy ?? 4, lw = o.lw ?? 6;
  ctx.save();
  ctx.clip(p);
  ctx.fillStyle = hi || base; ctx.fill(p);
  const pb = new Path2D(); pb.addPath(p, new DOMMatrix().translate(hx, hy));
  ctx.fillStyle = base; ctx.fill(pb);
  if (shade) {
    const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000);
    q.addPath(p, new DOMMatrix().translate(-dx, -dy));
    ctx.clip(q, 'evenodd');
    ctx.fillStyle = shade; ctx.fillRect(-4000, -4000, 8000, 8000);
    if (o.hatch) hatch(-400, -400, 800, 800, o.hatch);
  }
  ctx.restore();
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = o.ink || INK; ctx.lineJoin = 'round'; ctx.stroke(p); }
}
function hatch(x, y, w, h, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = -h; i < w; i += 9) { ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); }
  ctx.stroke(); ctx.restore();
}
function fillP(p, col, lw = 0) { if (typeof p === 'string') p = P(p); ctx.fillStyle = col; ctx.fill(p); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(p); } }
function strokeP(p, col, lw) { if (typeof p === 'string') p = P(p); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(p); }

// --- Extremidad con contorno: polilínea gruesa entintada ---
function limb(pts, w, col, shade) {
  const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const q = pts[i]; if (q.length === 4) p.quadraticCurveTo(q[0], q[1], q[2], q[3]); else p.lineTo(q[0], q[1]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = w + 12; ctx.stroke(p);
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(p);
  if (shade) { ctx.translate(w * 0.2, w * 0.16); ctx.strokeStyle = shade; ctx.lineWidth = w * 0.3; ctx.stroke(p); }
  ctx.restore();
}
function circle(x, y, r, fill, lw = 0, stroke = INK) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } }
function glow(col, blur) { ctx.shadowColor = col; ctx.shadowBlur = blur; }
function noGlow() { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

// --- Texto cómic con contorno grueso ---
function ctext(s, x, y, o = {}) {
  const size = o.size || 80, font = o.font || 'Bangers';
  ctx.save();
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.scale) ctx.scale(o.scale, o.scale);
  ctx.font = `${o.weight || ''} ${size}px ${font}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  if (o.shadow) { ctx.fillStyle = o.shadow; ctx.strokeStyle = o.shadow; ctx.lineWidth = (o.lw ?? 12); ctx.strokeText(s, o.sdx ?? 8, o.sdy ?? 8); ctx.fillText(s, o.sdx ?? 8, o.sdy ?? 8); }
  if (o.lw !== 0) { ctx.strokeStyle = o.stroke || INK; ctx.lineWidth = o.lw ?? 12; ctx.strokeText(s, 0, 0); }
  if (o.glow) glow(o.glow, o.glowBlur || 25);
  ctx.fillStyle = o.fill || YEL; ctx.fillText(s, 0, 0);
  ctx.restore();
}
function measure(s, size, font = 'Bangers') { ctx.save(); ctx.font = `${size}px ${font}`; const w = ctx.measureText(s).width; ctx.restore(); return w; }

// --- Estallido cómic (starburst) ---
function burst(x, y, r1, r2, n, fill, seed = 1, lw = 7) {
  const R = mulberry(seed); ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2; const r = i % 2 ? r1 * (0.55 + R() * 0.15) : r1 * (0.9 + R() * 0.25); ctx.lineTo(x + Math.cos(a) * r * (r2 / r1), y + Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'miter'; ctx.stroke();
}

// --- Líneas de velocidad radiales ---
function speedLines(cx, cy, rIn, rOut, n, col, seed, alpha = 1, t = 0) {
  const R = mulberry(seed); ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2 + t * 0.05, w = 0.004 + R() * 0.012, ri = rIn * (0.8 + R() * 0.6);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri);
    ctx.lineTo(cx + Math.cos(a - w) * rOut, cy + Math.sin(a - w) * rOut);
    ctx.lineTo(cx + Math.cos(a + w) * rOut, cy + Math.sin(a + w) * rOut); ctx.fill();
  }
  ctx.restore();
}

// --- Rayo procedural ---
function bolt(x1, y1, x2, y2, seed, col, width = 4, depth = 5, disp = 60) {
  const R = mulberry(seed);
  let pts = [[x1, y1], [x2, y2]];
  for (let d = 0; d < depth; d++) {
    const np = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const m = [(a[0] + b[0]) / 2 + (R() - .5) * disp, (a[1] + b[1]) / 2 + (R() - .5) * disp]; np.push(m, b); }
    pts = np; disp *= 0.55;
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  glow(col, 25); ctx.strokeStyle = col; ctx.lineWidth = width * 2.2; ctx.globalAlpha = 0.6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.globalAlpha = 1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = width * 0.7; ctx.stroke();
  ctx.restore();
  return pts;
}

// --- Trama de puntos (halftone) ---
let _half = null;
function halftonePattern(col = 'rgba(0,0,0,0.16)') {
  if (_half) return _half;
  const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d');
  g.fillStyle = col; g.beginPath(); g.arc(3, 3, 1.8, 0, 7); g.fill(); g.beginPath(); g.arc(9, 9, 1.8, 0, 7); g.fill();
  _half = ctx.createPattern(c, 'repeat'); return _half;
}

// --- Siluetas retroiluminadas a partir del arte real ---
const off = document.createElement('canvas'); off.width = W; off.height = H; const octx = off.getContext('2d');
function silhouette(fn, rim, blur = 30, dark = '#06060c') {
  const main = ctx, m = main.getTransform();
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
  octx.setTransform(m); ctx = octx; fn(); ctx = main;
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = dark; octx.fillRect(0, 0, W, H); octx.globalCompositeOperation = 'source-over';
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
  main.shadowColor = rim; main.shadowBlur = blur; main.drawImage(off, 0, 0);
  main.shadowBlur = blur * 0.4; main.drawImage(off, 0, 0);
  main.restore();
}

// ===== Escenas (coordenadas locales del panel: 0..770 x 0..620) =====
const PW = PANEL.w, PH = PANEL.h;
let EV = {}; // tiempos de eventos sincronizados con la voz (se llenan en main.js)

// Cámara Ken Burns con paralaje: f = factor de profundidad de la capa
function camLayer(c, f, fn) {
  ctx.save();
  const z = 1 + (c.z - 1) * f;
  ctx.translate(PW / 2 + c.x * f + c.sx, PH / 2 + c.y * f + c.sy);
  ctx.scale(z, z); ctx.rotate(c.r * f);
  ctx.translate(-PW / 2, -PH / 2);
  fn(); ctx.restore();
}
function kb(lt, d, a, b) {
  const k = ease(lt / d), p = punch(CUR_T);
  return { z: lerp(1.0, 1.18, k) + p.z, x: lerp(a[1], b[1], k) + Math.sin(CUR_T * 1.9) * 6, y: lerp(a[2], b[2], k) + Math.cos(CUR_T * 1.5) * 5,
    r: lerp(a[3] || 0, b[3] || 0, k) + p.r + Math.sin(CUR_T * 1.1) * 0.006, sx: p.sx, sy: p.sy };
}
function shake(c, T, t0, amp, dur = 0.6) { const k = clamp(1 - (T - t0) / dur); if (T >= t0 && k > 0) { c.sx += Math.sin(T * 91) * amp * k; c.sy += Math.cos(T * 77) * amp * k; } }

// Estrellas
const STARS = (() => { const R = mulberry(42); return Array.from({ length: 260 }, () => [R() * 1100 - 165, R() * 900 - 140, R() * 2.2 + 0.4, R()]); })();
function stars(T, col = '#fff') { for (const [x, y, r, p] of STARS) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 1.5 + p * 9)); circle(x, y, r, col); } ctx.globalAlpha = 1; }
function nebula(x, y, r, col, a = 0.5) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; }
function sparks(cx, cy, T, t0, n, col, seed, spread = 300, life = 0.9) {
  const k = (T - t0) / life; if (k < 0 || k > 1) return;
  const R = mulberry(seed); ctx.save(); glow(col, 14); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, v = (0.3 + R() * 0.7) * spread, d = easeOut(k) * v; const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d + k * k * 120; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3 + R() * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * 26 * (1 - k), y - Math.sin(a) * 26 * (1 - k)); ctx.stroke(); }
  ctx.restore();
}
function onomato(s, x, y, T, t0, o = {}) {
  const k = (T - t0); if (k < 0 || k > (o.life || 2.2)) return;
  const sc = easeOutBack(k / 0.25) * (1 + 0.03 * Math.sin(T * 20)); const a = clamp(((o.life || 2.2) - k) / 0.3);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(o.rot || -0.12); ctx.scale(sc, sc);
  if (o.burst) burst(0, 0, o.burst[0], o.burst[1], 14, o.burstCol || '#fff', 7);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctext(s, x, y, { size: o.size || 90, fill: o.fill || YEL, rot: o.rot || -0.12, scale: sc, lw: 14, shadow: o.shadow || '#C8102E', sdx: 6, sdy: 7 }); ctx.restore();
}

// ---------- Escena 1: Portada de cómic ----------
function scene1(lt, d, T) {
  const c = kb(lt, d, [1.0, 0, 10], [1.1, 0, -10]);
  const fl = (() => { const k = Math.floor(T / 1.3), R = mulberry(k * 13 + 1); const ph = T - k * 1.3; return R() > 0.35 ? Math.max(0, 1 - ph / 0.35) * (ph < 0.05 ? 0.6 : 1) : 0; })();
  camLayer(c, 0.3, () => {
    const g = ctx.createLinearGradient(0, -100, 0, PH + 100); g.addColorStop(0, '#1a0b3a'); g.addColorStop(0.6, '#3b0d4a'); g.addColorStop(1, '#0a0614');
    ctx.fillStyle = g; ctx.fillRect(-200, -200, PW + 400, PH + 400);
    stars(T); nebula(385, 330, 420, '#7a1fa0', 0.6);
    speedLines(385, 330, 120, 900, 70, 'rgba(255,214,10,0.10)', 3, 1, T);
    ctx.globalAlpha = fl * 0.55; ctx.fillStyle = '#cfe0ff'; ctx.fillRect(-200, -200, PW + 400, PH + 400); ctx.globalAlpha = 1;
    if (fl > 0.2) { const k = Math.floor(T / 1.3); bolt(100 + (k * 173) % 560, -60, 250 + (k * 97) % 300, 360, k, '#a8c8ff', 4, 6, 140); }
  });
  // siluetas de héroes iluminadas por rayos
  const rim = fl > 0.1 ? '#e8f2ff' : '#7a5cff';
  camLayer(c, 0.75, () => {
    const by = 430;
    ctx.save(); ctx.translate(150, by); ctx.scale(0.5, 0.5); silhouette(() => drawWolverine(T, { claws: 1 }), rim, 24 + fl * 20); ctx.restore();
    ctx.save(); ctx.translate(620, by + 10); ctx.scale(0.5, 0.5); silhouette(() => drawDeadpool(T, { katana: 1 }), rim, 24 + fl * 20); ctx.restore();
    ctx.save(); ctx.translate(500, by - 30); ctx.scale(0.52, 0.52); silhouette(() => drawStrange(T), rim, 24 + fl * 20); ctx.restore();
    ctx.save(); ctx.translate(290, by - 40); ctx.scale(0.56, 0.56); silhouette(() => drawLoki(T, { lit: 0 }), rim, 24 + fl * 20); ctx.restore();
  });
  // título
  camLayer(c, 1.0, () => {
    const k1 = easeOutBack((T - 0.15) / 0.45), k2 = easeOutBack((T - 0.45) / 0.5);
    ctext('ANTES DE', 385, 92, { size: 74, fill: '#ffffff', scale: k1, rot: -0.04, lw: 12, shadow: '#C8102E', sdx: 5, sdy: 6 });
    ctext('DOOMSDAY', 385, 190, { size: 150, fill: YEL, scale: k2, rot: -0.04, lw: 16, shadow: '#C8102E', sdx: 8, sdy: 10, ls: 2 });
    // cuadro Nº
    ctx.save(); ctx.translate(40, 30); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 70, 70); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(0, 0, 70, 70); ctx.restore();
    ctext('#1', 75, 66, { size: 40, fill: INK, lw: 0 });
  });
  // sello rojo PARTE 1 / 3
  const ks = clamp((T - EV.partes) / 0.22);
  if (T > EV.partes) {
    const sc = lerp(2.6, 1, easeOut(ks)) + (T > EV.parte1 ? 0.08 * Math.max(0, 1 - (T - EV.parte1) / 0.4) : 0);
    ctx.save(); ctx.translate(560, 515); ctx.rotate(-0.2); ctx.scale(sc, sc); ctx.globalAlpha = clamp(ks * 1.5);
    ctx.fillStyle = 'rgba(200,16,46,0.92)'; ctx.strokeStyle = '#ffdddd'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(-150, -58, 300, 116, 14); ctx.fill(); ctx.setLineDash([12, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(-158, -66, 316, 132, 18); ctx.stroke();
    ctext('PARTE 1 / 3', 0, 4, { size: 76, fill: '#fff', lw: 8 });
    ctx.restore();
  }
  // subtítulo de portada
  if (T > EV.parte1) {
    const k = easeOutBack((T - EV.parte1 - 0.5) / 0.4);
    ctx.save(); ctx.translate(lerp(-500, 0, k), 0);
    ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(30, 268); ctx.lineTo(560, 262); ctx.lineTo(548, 328); ctx.lineTo(22, 334); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctext('CÓMO SE ROMPIÓ EL MULTIVERSO', 290, 298, { size: 44, fill: INK, lw: 0, rot: -0.012 });
    ctx.restore();
  }
}

// ---------- Escena 2: Loki y el árbol cósmico ----------
const TREE = (() => {
  const R = mulberry(7), br = [];
  function grow(x, y, a, len, dep, t0) {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const bend = (R() - 0.5) * len * 0.5;
    br.push({ x, y, x2, y2, cx: (x + x2) / 2 + Math.cos(a + Math.PI / 2) * bend, cy: (y + y2) / 2 + Math.sin(a + Math.PI / 2) * bend, w: Math.max(1.5, dep * 2.2), t0, t1: t0 + 0.14 });
    if (dep <= 0) return;
    const n = dep > 4 ? 2 : 2 + (R() > 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) grow(x2, y2, a + (i - (n - 1) / 2) * (0.5 + R() * 0.35) + (R() - .5) * 0.2, len * (0.72 + R() * 0.12), dep - 1, t0 + 0.12);
  }
  grow(385, 700, -Math.PI / 2, 190, 7, 0);
  return br;
})();
function cosmicTree(g, T) {
  ctx.save(); ctx.lineCap = 'round';
  for (const b of TREE) {
    const k = clamp((g - b.t0) / (b.t1 - b.t0)); if (k <= 0) continue;
    const x2 = lerp(b.x, b.x2, k), y2 = lerp(b.y, b.y2, k), cx = lerp(b.x, b.cx, k), cy = lerp(b.y, b.cy, k);
    const pulse = 0.65 + 0.35 * Math.sin(T * 8 + b.y * 0.03 + b.x * 0.01);
    ctx.globalAlpha = pulse; glow(GRN, 18); ctx.strokeStyle = '#00d27a'; ctx.lineWidth = b.w * 2.2;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    ctx.strokeStyle = '#d9ffec'; ctx.lineWidth = Math.max(1, b.w * 0.6); ctx.stroke();
    if (k === 1 && b.w <= 2) { circle(x2, y2, 3.5, '#eafff4'); }
  }
  ctx.restore(); noGlow();
}
function scene2(lt, d, T) {
  const c = kb(lt, d, [1.0, 0, 20], [1.12, 0, 42]);
  shake(c, T, EV.loki, 10, 0.5);
  const lit = smooth(EV.loki - 0.2, EV.loki + 0.5, T);
  const g = smooth(EV.sost, EV.vivir + 0.5, T);
  camLayer(c, 0.25, () => {
    const gr = ctx.createRadialGradient(385, 250, 20, 385, 300, 700); gr.addColorStop(0, '#0f3a2a'); gr.addColorStop(0.5, '#071a16'); gr.addColorStop(1, '#03060a');
    ctx.fillStyle = gr; ctx.fillRect(-200, -200, PW + 400, PH + 400);
    stars(T, '#d8ffe9'); nebula(385, 200, 380, 'rgba(0,255,136,0.6)', 0.25 + 0.35 * lit);
    // Telar del Tiempo destruyéndose
    const kd = clamp((T - EV.destruir) / 1.6);
    ctx.save(); ctx.translate(385, 230);
    for (let i = 0; i < 16; i++) {
      const a0 = i / 16 * Math.PI * 2, a1 = a0 + Math.PI * 2 / 16 - 0.03;
      const off = easeOut(kd) * (60 + (i * 37) % 90), rr = (i * 0.7) % 1 * kd * 1.5;
      ctx.save(); ctx.translate(Math.cos(a0 + 0.2) * off, Math.sin(a0 + 0.2) * off); ctx.rotate(rr);
      ctx.globalAlpha = 1 - kd * 0.8; glow('#FFC24B', 20);
      ctx.beginPath(); ctx.arc(0, 0, 250, a0, a1); ctx.arc(0, 0, 225, a1, a0, true); ctx.closePath();
      ctx.fillStyle = '#E8A92A'; ctx.fill(); noGlow(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  });
  camLayer(c, 0.6, () => { cosmicTree(g, T); });
  camLayer(c, 1.0, () => {
    ctx.save(); ctx.translate(385, 285); ctx.scale(0.86, 0.86);
    if (lit < 0.99) silhouette(() => drawLoki(T, { lit: 0 }), GRN, 40);
    if (lit > 0.01) { ctx.globalAlpha = lit; drawLoki(T, { lit }); ctx.globalAlpha = 1; }
    // hilos del tiempo desde las manos hacia el árbol
    const ha = Math.sin(T * 3) * 12;
    if (lit > 0.05) {
      ctx.save(); ctx.lineCap = 'round'; glow(GRN, 20);
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const hx = s * 266, hy = 58 + ha * s; const tx = s * (120 + i * 50) + Math.sin(T * 5 + i) * 34, ty = -330 - i * 18 + Math.cos(T * 4 + i) * 26;
        const k = clamp(lit * 1.2 - i * 0.06) * (0.5 + 0.5 * smooth(EV.sost - 2, EV.sost + 1, T));
        ctx.globalAlpha = 0.85; ctx.strokeStyle = i % 2 ? '#7dffc4' : GRN; ctx.lineWidth = 3.5 - i * 0.3;
        ctx.beginPath(); ctx.moveTo(hx, hy);
        ctx.bezierCurveTo(hx + s * 60, hy - 120 * k, lerp(hx, tx, 0.6), lerp(hy, ty, 0.5), lerp(hx, tx, k), lerp(hy, ty, k)); ctx.stroke();
      }
      ctx.restore(); noGlow();
    }
    ctx.restore();
    if (T > EV.loki && T < EV.loki + 0.35) { ctx.globalAlpha = 1 - (T - EV.loki) / 0.35; ctx.fillStyle = '#d0ffe8'; ctx.fillRect(-100, -100, PW + 200, PH + 200); ctx.globalAlpha = 1; }
  });
  // partículas verdes en primer plano
  camLayer(c, 1.4, () => {
    const R = mulberry(99); ctx.save(); glow(GRN, 12);
    for (let i = 0; i < 40; i++) { const x = R() * PW, y = (R() * PH * 1.4 - T * (20 + R() * 40)) % (PH * 1.2); ctx.globalAlpha = 0.4 + 0.5 * lit * R(); circle(x, (y + PH * 1.2) % (PH * 1.2) - 60, 1.5 + R() * 3, '#9effd0'); }
    ctx.restore();
  });
}

// ---------- Escena 3: Incursión ----------
const CONT = (() => { const R = mulberry(5); return Array.from({ length: 9 }, () => ({ x: R() * 2 - 1, y: R() * 1.6 - 0.8, r: 0.18 + R() * 0.3, n: Array.from({ length: 9 }, () => 0.7 + R() * 0.5) })); })();
function planet(x, y, r, T, pal, crack, seed, side) {
  ctx.save(); ctx.translate(x, y);
  glow(pal.atm, 50); circle(0, 0, r, pal.ocean); noGlow();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  const og = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); og.addColorStop(0, pal.ocean2); og.addColorStop(1, pal.ocean); ctx.fillStyle = og; ctx.fillRect(-r, -r, 2 * r, 2 * r);
  const rot = (T * 0.05 + seed) % 2;
  for (const c of CONT) for (const sh of [-2, 0]) {
    const cx = ((c.x + rot + 1) % 2 - 1 + sh + 2) * r, cy = c.y * r;
    ctx.beginPath(); c.n.forEach((m, i) => { const a = i / c.n.length * Math.PI * 2; ctx.lineTo(cx + Math.cos(a) * c.r * r * m, cy + Math.sin(a) * c.r * r * m * 0.8); }); ctx.closePath();
    ctx.fillStyle = pal.land; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
  }
  // nubes
  ctx.globalAlpha = 0.5; for (let i = 0; i < 6; i++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(((i * 0.37 + T * 0.03) % 2 - 1) * r, (i * 0.29 % 1.4 - 0.7) * r, r * 0.25, r * 0.05, 0.2, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  // sombra cel
  ctx.fillStyle = 'rgba(5,8,30,0.6)'; ctx.beginPath(); ctx.arc(side * r * 0.35, r * 0.2, r * 1.02, 0, Math.PI * 2); ctx.arc(-side * r * 0.25, -r * 0.2, r * 1.05, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // grietas rojas
  if (crack > 0) {
    const R = mulberry(seed * 100); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 9; i++) {
      let px = -side * r * 0.95, py = (R() - 0.5) * r * 0.8; const a0 = (side < 0 ? 0 : Math.PI) + (R() - 0.5) * 1.6;
      const pts = [[px, py]]; const L = r * 2.2 * crack * (0.5 + R() * 0.5);
      for (let s = 0; s < 8; s++) { const a = a0 + (R() - 0.5) * 1.2; px += Math.cos(a) * L / 8; py += Math.sin(a) * L / 8; pts.push([px, py]); }
      glow('#ff2a1a', 22); ctx.strokeStyle = '#ff3b1f'; ctx.lineWidth = 9 * crack; ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke();
      ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3 * crack; ctx.stroke(); noGlow();
    }
  }
  ctx.restore();
  circle(0, 0, r, null, 7);
  ctx.restore();
}
function scene3(lt, d, T) {
  const c = kb(lt, d, [1.0, 0, 0], [1.15, 0, 10]);
  shake(c, T, EV.incursion, 22, 1.0); shake(c, T, EV.colisionan, 8, 0.5);
  const approach = ease((T - (EV.scene3)) / (EV.colisionan - EV.scene3));
  const crack = smooth(EV.colisionan - 0.4, EV.incursion + 0.8, T);
  const brk = smooth(EV.destruye, EV.destruye + 1.6, T);
  camLayer(c, 0.25, () => {
    ctx.fillStyle = '#05030c'; ctx.fillRect(-200, -200, PW + 400, PH + 400); stars(T);
    nebula(385, 330, 500, 'rgba(200,20,40,0.7)', 0.3 + 0.4 * crack); nebula(120, 120, 260, 'rgba(90,40,200,0.7)', 0.4);
    // burbujas de universos chocando a lo lejos
    for (let i = 0; i < 5; i++) { const x = 80 + i * 150, y = 80 + (i % 2) * 460; ctx.globalAlpha = 0.25; circle(x + Math.sin(T + i) * 10, y, 34 + i * 4, null, 3, '#ff8a8a'); circle(x + 30 + Math.sin(T + i) * 10 - 20 * ease((T - 38 - i * 0.7) / 3), y + 10, 26, null, 3, '#8ab8ff'); }
    ctx.globalAlpha = 1;
  });
  camLayer(c, 0.7, () => {
    if (crack > 0.2) speedLines(385, 320, 140, 800, 60, 'rgba(255,80,60,0.25)', 9, crack, T);
  });
  camLayer(c, 1.0, () => {
    const r = 168, sep = lerp(330, r * 0.98, approach);
    const p1 = { ocean: '#1b5fbf', ocean2: '#4aa3ff', land: '#3fa34d', atm: '#6fc3ff' };
    const p2 = { ocean: '#0f7f86', ocean2: '#45d1c7', land: '#c9a24a', atm: '#ff9a6a' };
    for (const [s, pal, sd] of [[-1, p1, 1], [1, p2, 2]]) {
      const x = 385 + s * sep / 1, y = 320 + s * 14;
      if (brk > 0) { // fragmentación
        const R = mulberry(sd * 31); ctx.save();
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2, b = a + Math.PI * 2 / 7, dist = brk * (40 + R() * 90);
          ctx.save(); ctx.translate(Math.cos(a + 0.45) * dist + s * brk * 40, Math.sin(a + 0.45) * dist); ctx.rotate(brk * (R() - 0.5) * 0.8);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r + 6, a, b); ctx.closePath(); ctx.clip();
          planet(x, y, r, T, pal, crack, sd, s); ctx.restore();
        }
        ctx.restore();
      } else planet(x, y, r, T, pal, crack, sd, s);
    }
    // destello de impacto + onda expansiva
    const ki = (T - EV.incursion);
    if (ki > -0.5) {
      const a = clamp(ki < 0 ? 1 + ki / 0.5 : 1 - ki / 2.5);
      glow('#ff4020', 60); circle(385, 320, 30 + 25 * a + Math.sin(T * 40) * 4, `rgba(255,240,200,${a})`); noGlow();
      for (let k = 0; k < 3; k++) { const q = clamp((ki - k * 0.18) / 1.4); if (q > 0 && q < 1) { ctx.globalAlpha = 1 - q; circle(385, 320, 40 + q * 520, null, 14 * (1 - q) + 2, '#ffb36b'); ctx.globalAlpha = 1; } }
      if (ki >= 0 && ki < 0.22) { ctx.globalAlpha = 1 - ki / 0.22; ctx.fillStyle = '#fff'; ctx.fillRect(-100, -100, PW + 200, PH + 200); ctx.globalAlpha = 1; }
    }
    sparks(385, 320, T, EV.incursion, 50, '#ffb347', 77, 420, 1.6);
  });
  // alerta estilo cómic
  if (T > EV.incursion) {
    const k = T - EV.incursion, sc = easeOutBack(k / 0.3) * (1 + 0.025 * Math.sin(T * 18));
    ctx.save(); ctx.translate(385, 540); ctx.rotate(-0.06); ctx.scale(sc, sc);
    burst(0, 0, 120, 370, 18, '#C8102E', 11, 8); burst(0, 0, 96, 330, 18, YEL, 12, 0);
    ctx.restore();
    ctext('¡INCURSIÓN TOTAL!', 385, 542, { size: 82, fill: '#ffffff', stroke: INK, lw: 14, rot: -0.06, scale: sc, shadow: '#C8102E', sdx: 5, sdy: 6 });
  } else if (T > EV.scene3 + 0.5) {
    const k = easeOutBack((T - EV.scene3 - 0.5) / 0.4);
    ctx.save(); ctx.translate(385, 560); ctx.scale(k, k); ctx.rotate(0.03);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-235, -36, 470, 72, 10); ctx.fill(); ctx.stroke();
    ctext('¡LAS REALIDADES CHOCAN!', 0, 2, { size: 50, fill: INK, lw: 0 }); ctx.restore();
  }
}

// ---------- Escena 4: Doctor Strange ----------
function rift(cx, cy, h, wd, T, col1, col2, seed) {
  const R = mulberry(seed), n = 18, L = [], Rr = [];
  for (let i = 0; i <= n; i++) { const y = cy - h / 2 + h * i / n, bulge = Math.sin(i / n * Math.PI); const j = (R() - 0.5) * 40 * bulge; L.push([cx - wd * bulge * (0.6 + R() * 0.5) + j, y]); Rr.push([cx + wd * bulge * (0.6 + R() * 0.5) + j, y]); }
  const p = new Path2D(); L.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); for (let i = Rr.length - 1; i >= 0; i--) p.lineTo(...Rr[i]); p.closePath();
  ctx.save(); glow(col1, 60); ctx.fillStyle = col1; ctx.fill(p); noGlow();
  ctx.clip(p); const g = ctx.createRadialGradient(cx, cy, 5, cx, cy, h / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, col2); g.addColorStop(1, '#05010c'); ctx.fillStyle = g; ctx.fillRect(cx - 400, cy - h, 800, h * 2);
  for (let i = 0; i < 40; i++) circle(cx + (R() - 0.5) * wd * 2, cy + (R() - 0.5) * h, 1 + R() * 2.5, '#fff');
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; glow(col1, 30); ctx.stroke(p); noGlow();
  // grietas secundarias
  ctx.save(); ctx.strokeStyle = col1; ctx.lineWidth = 3; glow(col1, 15);
  for (let i = 0; i < 8; i++) { const q = (i % 2 ? Rr : L)[3 + i * 2 % 13]; ctx.beginPath(); ctx.moveTo(...q); let x = q[0], y = q[1]; for (let s = 0; s < 4; s++) { x += (i % 2 ? 1 : -1) * (14 + R() * 22) * (wd / 80); y += (R() - 0.5) * 40; ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.restore(); noGlow();
}
function scene4(lt, d, T) {
  const c = kb(lt, d, [1.04, 0, 30], [1.16, 0, 0]);
  const e3 = smooth(EV.magia - 0.2, EV.magia + 0.6, T), rg = smooth(EV.scene4, EV.grieta + 0.8, T);
  shake(c, T, EV.grieta, 8, 0.6);
  camLayer(c, 0.25, () => {
    ctx.fillStyle = '#12061f'; ctx.fillRect(-200, -200, PW + 400, PH + 400);
    // dimensión espejo caleidoscópica
    ctx.save(); ctx.translate(385, 300); ctx.rotate(T * 0.08);
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = i % 2 ? 'rgba(90,30,140,0.35)' : 'rgba(30,60,140,0.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(700, -120); ctx.lineTo(700, 120); ctx.fill(); }
    ctx.restore(); stars(T, '#e0c8ff');
  });
  camLayer(c, 0.5, () => { rift(385, 290, 560, lerp(18, 120, rg), T, '#d14bff', '#7a2cff', 4); });
  camLayer(c, 1.0, () => {
    ctx.save(); ctx.translate(385, 220); ctx.scale(0.92, 0.92);
    drawStrange(T, { eye3: e3 });
    const mr = 98 + 7 * Math.sin(T * 9); mandala(-246, 186, mr, T * 5.5, 0.95); mandala(246, 186, mr, -T * 5.5, 0.95);
    mandala(0, -230, 60 + 4 * Math.sin(T * 7), T * 3, 0.35 * e3);
    sparks(-246, 186, T, Math.floor(T / 0.7) * 0.7, 10, '#ffb347', Math.floor(T / 0.7), 140, 0.7);
    sparks(246, 186, T, Math.floor(T / 0.7) * 0.7 + 0.35, 10, '#ffb347', Math.floor(T / 0.7) + 50, 140, 0.7);
    ctx.restore();
  });
}

// ---------- Escena 5: Deadpool y Wolverine ----------
function scene5(lt, d, T) {
  const c = kb(lt, d, [1.12, 0, -10], [1.0, 0, 20]);
  shake(c, T, EV.wolverine, 10, 0.4); shake(c, T, EV.deadpool, 6, 0.3);
  camLayer(c, 0.25, () => {
    ctx.fillStyle = '#C8102E'; ctx.fillRect(-200, -200, PW + 400, PH + 400);
    ctx.fillStyle = '#F5C518'; ctx.beginPath(); ctx.moveTo(430, -200); ctx.lineTo(PW + 200, -200); ctx.lineTo(PW + 200, PH + 200); ctx.lineTo(330, PH + 200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-200, -200, PW + 400, PH + 400);
    speedLines(385, 260, 60, 900, 90, 'rgba(255,255,255,0.22)', 21, 1, T);
    // tejido del tiempo rasgado
    ctx.save(); glow('#ff9a1f', 25); ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 4;
    for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let y = -60; y < PH + 60; y += 20) { const x = 380 + Math.sin(y * 0.02 + T * 2 + k) * (20 + k * 12) + (k - 3) * 6; y === -60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.globalAlpha = 0.5; ctx.stroke(); }
    ctx.restore(); noGlow();
  });
  camLayer(c, 1.0, () => {
    ctx.save(); ctx.translate(292, 262); ctx.scale(0.8, 0.8); drawDeadpool(T, { turn: -1, katana: smooth(EV.deadpool - 0.1, EV.deadpool + 0.35, T) }); ctx.restore();
    ctx.save(); ctx.translate(482, 262); ctx.scale(0.8, 0.8); drawWolverine(T, { turn: 1, claws: clamp((T - EV.wolverine) / 0.3) }); ctx.restore();
    sparks(482 + 0.8 * 240, 262 + 0.8 * (132 - 120), T, EV.wolverine, 34, '#ffe9a8', 5, 260, 1.0);
    if (T > EV.wolverine + 0.3) { const q = Math.floor(T / 0.28); sparks(482 + 0.8 * 240, 262 + 0.8 * (132 - 170), T, q * 0.28, 14, q % 2 ? '#ffe9a8' : '#ffffff', q, 170, 0.5); sparks(482 + 0.8 * 240, 262 + 0.8 * (132 - 170), T, (q - 1) * 0.28, 14, '#ffd36b', q + 900, 170, 0.5); }
    if (T > EV.deadpool + 0.35) { const q = Math.floor(T / 0.4); sparks(292 - 0.8 * 232, 262 + 0.8 * (150 - 280), T, q * 0.4, 6, '#ffffff', q + 300, 90, 0.4); }
  });
  onomato('¡SHING!', 120, 70, T, EV.deadpool, { size: 78, rot: -0.2, fill: '#fff', shadow: '#111', life: 2.0 });
  onomato('¡SNIKT!', 640, 80, T, EV.wolverine, { size: 96, rot: 0.15, fill: YEL, shadow: '#C8102E', life: 2.6 });
}

// ---------- Escena 6: Doctor Doom ----------
function scene6(lt, d, T) {
  const c = kb(lt, d, [1.0, 0, 10], [1.14, 0, 36]);
  const open = smooth(EV.scene6, EV.notar, T), emerge = smooth(EV.desde, EV.grieta2 + 0.2, T), eyes = smooth(EV.grieta2 - 0.1, EV.grieta2 + 0.3, T);
  const fists = smooth(EV.iron - 0.8, EV.iron + 0.2, T);
  shake(c, T, EV.grieta2, 12, 0.6); shake(c, T, EV.iron, 10, 0.6);
  camLayer(c, 0.25, () => {
    ctx.fillStyle = '#020604'; ctx.fillRect(-200, -200, PW + 400, PH + 400);
    nebula(385, 300, 520, 'rgba(0,120,60,0.8)', 0.35 + 0.3 * open); stars(T, '#bfffd9');
  });
  camLayer(c, 0.5, () => { rift(385, 300, 640, lerp(10, 230, open), T, '#18ff8c', '#0a7a44', 9); });
  camLayer(c, 1.0, () => {
    const sc = lerp(0.62, 0.95, ease(emerge)), y = lerp(330, 280, ease(emerge));
    ctx.save(); ctx.translate(385, y); ctx.scale(sc, sc);
    if (emerge < 1) { ctx.save(); ctx.globalAlpha = 1 - emerge; silhouette(() => drawDoom(T, { eyes: 0 }), GRN, 50); ctx.restore(); }
    ctx.globalAlpha = emerge; drawDoom(T, { eyes });
    ctx.globalAlpha = emerge * 0.55 * (1 - eyes * 0.4); ctx.fillStyle = '#010302'; ctx.fillRect(-400, -400, 800, 1100); ctx.globalAlpha = 1;
    // los ojos brillan a través de la sombra
    if (eyes > 0) { ctx.save(); ctx.globalAlpha = eyes; glow(GRN, 40); fillP('M -70 -40 L -20 -34 L -22 -20 L -66 -26 Z', '#bfffdc'); fillP('M 70 -40 L 20 -34 L 22 -20 L 66 -26 Z', '#bfffdc'); ctx.restore(); }
    ctx.restore();
    if (fists > 0) { doomFist(72, lerp(820, 420, easeOutBack(fists)), 1, T, fists); doomFist(698, lerp(820, 420, easeOutBack(fists)), -1, T, fists); }
  });
  // texto PARTE 2
  if (T > EV.guarda) {
    const k = easeOutBack((T - EV.guarda) / 0.45);
    ctx.save(); ctx.translate(385, 530); ctx.scale(k, k); ctx.rotate(-0.03);
    ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-285, -66); ctx.lineTo(250, -72); ctx.lineTo(290, 0); ctx.lineTo(250, 70); ctx.lineTo(-285, 66); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctext('PARTE 2:', -14, -32, { size: 46, fill: '#C8102E', lw: 0 });
    ctext('EL ROSTRO DE IRON MAN ➔', -14, 22, { size: 52, fill: INK, lw: 0 });
    ctx.restore();
  }
  // cierre en suspenso
  if (T > EV.porqueEnd) {
    const k = T - EV.porqueEnd, sc = easeOutBack(k / 0.3) * (1 + 0.04 * Math.sin(T * 10));
    ctx.save(); ctx.globalAlpha = clamp(k / 0.15) * 0.5; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, PW, PH); ctx.restore();
    ctext('CONTINUARÁ...', 385, 150, { size: 104, fill: GRN, rot: -0.06, scale: sc, lw: 16, shadow: '#000', sdx: 7, sdy: 8, glow: GRN, glowBlur: 30 });
    if (k > 0.6) ctext('¡SÍGUEME PARA LA PARTE 2!', 385, 255, { size: 48, fill: '#fff', rot: -0.04, scale: easeOutBack((k - 0.6) / 0.3), lw: 10, shadow: '#073', sdx: 4, sdy: 5 });
  }
}

const SCENES = [
  { fn: scene1, cap: 'RESUMEN ÉPICO EN 3 PARTES', accent: '#C8102E', hl: YEL },
  { fn: scene2, cap: 'EL DIOS DE LAS HISTORIAS', accent: '#00b862', hl: GRN },
  { fn: scene3, cap: 'LA INCURSIÓN', accent: '#ff3b1f', hl: YEL },
  { fn: scene4, cap: 'LA GRIETA DE STRANGE', accent: '#ff8a00', hl: YEL },
  { fn: scene5, cap: 'EL TEJIDO DEL TIEMPO', accent: '#F5C518', hl: YEL },
  { fn: scene6, cap: 'ALGUIEN ESTÁ MIRANDO...', accent: '#00ff88', hl: GRN },
];

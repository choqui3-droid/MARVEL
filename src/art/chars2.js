// ===== Parte 2: personajes y elementos nuevos =====

// --- Capitán América con el traje clásico de la Segunda Guerra ---
const CLASSIC = { navy: '#2b4fa3', navyD: '#132a62', navyL: '#6a90de' };
function withPalette(pal, fn) { const old = { ...STEVE }; Object.assign(STEVE, pal); try { fn(); } finally { Object.assign(STEVE, old); } }
function capClassicHead(o = {}) { withPalette(CLASSIC, () => steveHead(o)); }
function capClassicTorso(o = {}) {
  const ld = o.lightDir ?? 1, rim = o.rim || 'rgba(255,190,120,.85)';
  const body = P(`M -70,-10 C -140,0 -230,10 -262,60 C -290,110 -292,200 -280,320 L -250,900 L 250,900 L 280,320 C 292,200 290,110 262,60 C 230,10 140,0 70,-10 Z`);
  fillP(body, lg(-260, 0, 260, 600, [[0, CLASSIC.navyL], [0.35, CLASSIC.navy], [1, CLASSIC.navyD]]));
  clipped(body, () => {
    // franjas rojas y blancas verticales en el abdomen
    for (let i = -4; i <= 4; i++) { const x = i * 56; fillP(P(`M ${x - 28},380 L ${x + 28},380 L ${x + 30},900 L ${x - 30},900 Z`), i % 2 ? '#f1ece2' : '#c8182b'); ink(P(`M ${x - 28},380 L ${x - 30},900`), 3); }
    ink(P('M -290,380 L 290,380'), 6);
    fillP(P(`M ${-ld * 400},-50 L ${-ld * 140},-50 C ${-ld * 110},200 ${-ld * 150},500 ${-ld * 110},950 L ${-ld * 400},950 Z`), 'rgba(3,6,20,.45)');
    // correas de cuero café
    ink(P('M -230,70 C -170,200 -150,300 -150,380'), 30, '#3b2414'); ink(P('M 230,70 C 170,200 150,300 150,380'), 30, '#3b2414');
    ink(P('M -230,70 C -170,200 -150,300 -150,380'), 3, 'rgba(255,200,150,.35)'); ink(P('M 230,70 C 170,200 150,300 150,380'), 3, 'rgba(255,200,150,.35)');
    ink(P('M -290,620 C -100,650 100,650 290,620'), 40, '#3b2414'); shape('M -34,606 L 34,606 L 34,656 L -34,656 Z', '#c9a24a', 4);
    ctx.globalCompositeOperation = 'screen'; ink(P(`M ${ld * 250},70 C ${ld * 286},150 ${ld * 282},300 ${ld * 262},600`), 12, rim); ctx.globalCompositeOperation = 'source-over';
  });
  ink(body, 6);
  const st = starPath(0, 220, 120, 48); fillP(st, lg(-100, 120, 100, 320, [[0, '#ffffff'], [1, '#d9dde4']])); ink(st, 6);
}

// --- Bucky sin máscara (mirada perdida) ---
function buckyUnmasked(o = {}) { buckyHead({ ...o, mask: false, anger: o.anger ?? -0.2, lookX: o.lookX ?? 0.15, lookY: o.lookY ?? 0.35, paint: o.paint ?? 0.55, open: o.open ?? 0.7, mouthDown: 7 }); }
function buckyMask(x, y, s, rot) {
  withT(x, y, s, rot, () => {
    const m = P(`M -104,18 C -70,6 -30,4 0,4 C 30,4 70,6 104,18 C 110,60 100,110 70,140 C 46,164 20,172 0,172 C -20,172 -46,164 -70,140 C -100,110 -110,60 -104,18 Z`);
    fillP(m, lg(-100, 0, 100, 170, [[0, '#3a3e48'], [0.4, '#16181e'], [1, '#050608']]));
    clipped(m, () => { shape(`M -54,40 C -30,30 30,30 54,40 C 62,80 56,120 30,140 C 14,150 -14,150 -30,140 C -56,120 -62,80 -54,40 Z`, '#0b0c10', 4); for (let i = 0; i < 5; i++) ink(P(`M -40,${60 + i * 17} C -14,${66 + i * 17} 14,${66 + i * 17} 40,${60 + i * 17}`), 4, 'rgba(120,130,150,.5)'); });
    ink(m, 6); ink(P('M 104,30 L 150,0'), 10); ink(P('M -104,30 L -140,60'), 10);
  });
}

// --- Sam Wilson / Falcon ---
const SAM = { skin: '#5a3626', shadow: '#2e1a12' };
function falconWing(side, spread, t) {
  // side: -1 izquierda, 1 derecha. Plumas metálicas en abanico desde el hombro.
  const n = 9;
  for (let i = n - 1; i >= 0; i--) {
    const a = (-0.62 + i * 0.15) * spread + Math.sin(t * 3 + i * 0.4) * 0.015;
    const L = 520 - i * 26, w = 34;
    withT(0, 0, 1, side < 0 ? Math.PI - a : a, () => {
      const f = P(`M 0,${-w * 0.6} L ${L * 0.9},${-w} L ${L},0 L ${L * 0.9},${w * 0.5} L 0,${w * 0.6} Z`);
      fillP(f, lg(0, -w, 0, w, [[0, '#f2f5f8'], [0.35, '#a9b3c0'], [0.7, '#5d6773'], [1, '#2c323a']])); ink(f, 4);
      ink(P(`M 30,0 L ${L * 0.92},${-w * 0.2}`), 2, 'rgba(255,255,255,.6)');
      if (i % 3 === 0) fillP(P(`M ${L * 0.55},${-w * 0.7} L ${L * 0.7},${-w * 0.78} L ${L * 0.7},${-w * 0.2} L ${L * 0.55},${-w * 0.2} Z`), '#b3162a');
    });
  }
  // propulsor
  glow(side * 60, 120, 160, `rgba(255,170,70,${0.6 + 0.2 * Math.sin(t * 30)})`);
}
function falcon(o = {}) {
  const t = o.t || 0, spread = o.spread ?? 1;
  [-1, 1].forEach(s => withT(s * 200, 120, 1, 0, () => falconWing(s, spread, t)));
  // cuerpo (traje táctico gris con detalles rojos)
  withT(0, 230, 1, 0, () => {
    const b = P(`M -70,-10 C -140,0 -220,20 -250,70 C -270,120 -270,220 -260,330 L -230,900 L 230,900 L 260,330 C 270,220 270,120 250,70 C 220,20 140,0 70,-10 Z`);
    fillP(b, lg(-260, 0, 260, 700, [[0, '#4a4f5a'], [0.45, '#23262d'], [1, '#0b0c0f']]));
    clipped(b, () => {
      ink(P('M -220,90 L 0,260 L 220,90'), 26, '#0d0e11'); ink(P('M -220,90 L 0,260 L 220,90'), 6, '#c21a2e');
      shape('M -60,230 L 60,230 L 70,330 L -70,330 Z', '#3a3f49', 5); circle(0, 280, 22, '#c21a2e', 4);
      for (let i = 0; i < 3; i++) ink(P(`M -150,${420 + i * 90} C -50,${440 + i * 90} 50,${440 + i * 90} 150,${420 + i * 90}`), 5, 'rgba(0,0,0,.7)');
      ctx.globalCompositeOperation = 'screen'; ink(P('M 245,80 C 270,160 268,300 256,600'), 12, 'rgba(255,140,60,.75)'); ink(P('M -245,80 C -270,160 -268,300 -256,600'), 10, 'rgba(120,170,255,.5)'); ctx.globalCompositeOperation = 'source-over';
    });
    ink(b, 6);
  });
  // cabeza
  shape(`M -58,90 L -64,240 L 64,240 L 58,90 Z`, SAM.shadow, 5);
  ear(-112, 0, 1, SAM.skin, SAM.shadow); withT(0, 0, 1, 0, () => { ctx.scale(-1, 1); ear(-112, 0, 1, SAM.skin, SAM.shadow); });
  drawFace({ turn: 0, skin: SAM.skin, shadow: SAM.shadow, rim: 'rgba(255,150,70,.9)', lightDir: 1, iris: '#2a1a10', anger: 0.9, top: -150, mouthDown: 2 });
  // pelo corto
  const hair = P('M -110,-80 C -112,-170 -60,-200 0,-200 C 60,-200 112,-170 110,-80 C 90,-130 50,-150 0,-150 C -50,-150 -90,-130 -110,-80 Z');
  fillP(hair, '#120c09'); ink(hair, 4);
  // gafas tácticas rojas
  const g = P('M -122,-46 C -80,-62 80,-62 122,-46 L 116,4 C 80,14 40,8 0,0 C -40,8 -80,14 -116,4 Z');
  fillP(g, lg(-120, -60, 120, 10, [[0, '#ff7a6a'], [0.4, '#d3122a'], [1, '#5a0010']])); ink(g, 6);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; fillP(P('M -100,-44 C -60,-54 -20,-54 10,-50 L -10,-34 C -40,-38 -70,-36 -96,-30 Z'), 'rgba(255,230,220,.55)'); ctx.restore();
  ink(P('M -122,-30 L -150,-26'), 10); ink(P('M 122,-30 L 150,-26'), 10);
  glow(0, -24, 170, 'rgba(255,40,60,.35)');
  // bigote/barba corta
  ink(P('M -36,90 C -12,80 12,80 36,90'), 8, '#120c09');
}

// --- Arnim Zola: rostro digital pixelado en verde fósforo ---
let ZOLA_PIX = null;
function buildZola() {
  ZOLA_PIX = off(40, 52, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 40, 52);
    g.fillStyle = '#5f5'; g.beginPath(); g.ellipse(20, 26, 13, 18, 0, 0, 7); g.fill();          // cabeza calva
    g.fillStyle = '#2a2'; g.fillRect(6, 22, 3, 8); g.fillRect(31, 22, 3, 8);                     // orejas
    g.fillStyle = '#000'; g.lineWidth = 1.6; g.strokeStyle = '#000';
    g.beginPath(); g.arc(14.5, 23, 4.2, 0, 7); g.stroke(); g.beginPath(); g.arc(25.5, 23, 4.2, 0, 7); g.stroke(); // gafas redondas
    g.fillRect(18.6, 22.4, 2.8, 1.2);
    g.fillStyle = '#cfc'; g.fillRect(14, 22, 2, 2); g.fillRect(25, 22, 2, 2);                   // ojos
    g.fillStyle = '#1a1'; g.fillRect(15, 15, 10, 1.5);                                          // ceño
    g.fillStyle = '#000'; g.fillRect(19, 26, 2, 6); g.fillRect(15, 36, 10, 2);                  // nariz y boca
    g.fillStyle = '#3c3'; g.fillRect(14, 40, 12, 2);
    g.fillStyle = '#4d4'; g.fillRect(4, 46, 32, 6);                                             // cuello/hombros
  });
}
function crtMonitor(x, y, w, h, t, o = {}) {
  // carcasa
  ctx.save(); ctx.translate(x, y);
  shape(`M ${-w / 2 - 30},${-h / 2 - 30} L ${w / 2 + 30},${-h / 2 - 30} L ${w / 2 + 30},${h / 2 + 50} L ${-w / 2 - 30},${h / 2 + 50} Z`, lg(0, -h / 2, 0, h / 2, [[0, '#4a4a42'], [1, '#1d1d19']]), 6);
  for (let i = 0; i < 4; i++) circle(w / 2 - 10 - i * 26, h / 2 + 26, 7, '#111', 2, '#555');
  const scr = P(`M ${-w / 2},${-h / 2 + 10} Q ${-w / 2},${-h / 2} ${-w / 2 + 10},${-h / 2} L ${w / 2 - 10},${-h / 2} Q ${w / 2},${-h / 2} ${w / 2},${-h / 2 + 10} L ${w / 2},${h / 2 - 10} Q ${w / 2},${h / 2} ${w / 2 - 10},${h / 2} L ${-w / 2 + 10},${h / 2} Q ${-w / 2},${h / 2} ${-w / 2},${h / 2 - 10} Z`);
  fillP(scr, '#020a03');
  const on = o.on ?? 1, fl = on * (0.85 + 0.15 * Math.sin(t * 37 + x)) * (Math.sin(t * 7.3 + x * 0.1) > 0.97 ? 0.5 : 1);
  clipped(scr, () => {
    if (o.face && on > 0) {
      ctx.imageSmoothingEnabled = false; ctx.globalAlpha = fl;
      const jit = Math.sin(t * 13) > 0.9 ? (Math.sin(t * 91) * 10) : 0;
      ctx.drawImage(ZOLA_PIX, -w / 2 + w * 0.1 + jit, -h / 2 + h * 0.04, w * 0.8, h * 0.98);
      ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1;
    } else if (on > 0) {
      // líneas de datos / radar
      ctx.globalAlpha = fl; ctx.fillStyle = '#2f2'; setFont(Math.max(10, h * 0.07), 700); ctx.textAlign = 'left';
      const r = rng(Math.floor(x) + 3);
      for (let i = 0; i < 9; i++) { const s = Array.from({ length: 14 }, () => (r() > 0.5 ? '1' : '0')).join(''); ctx.fillText(s, -w / 2 + 12, -h / 2 + 20 + ((i * h * 0.11 + t * 40) % h)); }
      ctx.globalAlpha = 1;
    }
    // líneas de barrido y estática
    ctx.fillStyle = 'rgba(0,0,0,.45)'; for (let yy = -h / 2; yy < h / 2; yy += 6) ctx.fillRect(-w / 2, yy, w, 2.5);
    const sy = ((t * 260) % (h + 120)) - h / 2 - 60; ctx.fillStyle = 'rgba(120,255,120,.12)'; ctx.fillRect(-w / 2, sy, w, 50);
    if (o.static) { const r = rng(Math.floor(t * 30) + 1); ctx.fillStyle = `rgba(200,255,200,${0.25 * o.static})`; for (let i = 0; i < 300 * o.static; i++) ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 3, 2); }
    fillP(P(`M ${-w / 2},${-h / 2} L ${w / 2},${-h / 2} L ${w / 2},${-h / 2 + h * 0.3} C 0,${-h / 2 + h * 0.4} 0,${-h / 2 + h * 0.4} ${-w / 2},${-h / 2 + h * 0.3} Z`), 'rgba(255,255,255,.05)');
  });
  ink(scr, 5);
  if (on > 0) glow(0, 0, Math.max(w, h) * 0.9, `rgba(60,255,90,${0.28 * fl})`);
  ctx.restore();
}

// --- Emblema del águila (agencia) que se agrieta ---
function eagleEmblem(R, o = {}) {
  const crack = o.crack || 0, split = o.split || 0, ten = o.tentacles || 0, t = o.t || 0;
  const drawHalf = (side) => {
    ctx.save();
    if (split > 0) { ctx.translate(side * split * 260, split * split * 900); ctx.rotate(side * split * 0.6); }
    const clip = P(side < 0 ? `M -2000,-2000 L 10,-2000 L -20,-200 L 30,0 L -10,200 L 20,2000 L -2000,2000 Z` : `M 2000,-2000 L 10,-2000 L -20,-200 L 30,0 L -10,200 L 20,2000 L 2000,2000 Z`);
    clipped(clip, () => {
      const ring = new Path2D(); ring.arc(0, 0, R, 0, 7);
      fillP(ring, rg(-R * 0.3, -R * 0.3, 10, R * 1.1, [[0, '#3a4250'], [1, '#0e1218']])); ink(ring, 10);
      const inner = new Path2D(); inner.arc(0, 0, R * 0.86, 0, 7); ink(inner, 8, '#c9d0da'); ink(inner, 3);
      // águila estilizada de alas abiertas
      const eg = P(`M 0,${-R * 0.55} C ${R * 0.12},${-R * 0.5} ${R * 0.14},${-R * 0.36} ${R * 0.08},${-R * 0.28}
        L ${R * 0.62},${-R * 0.42} L ${R * 0.5},${-R * 0.26} L ${R * 0.7},${-R * 0.2} L ${R * 0.46},${-R * 0.06} L ${R * 0.58},${R * 0.02} L ${R * 0.16},${R * 0.06}
        L ${R * 0.3},${R * 0.55} L 0,${R * 0.3} L ${-R * 0.3},${R * 0.55} L ${-R * 0.16},${R * 0.06}
        L ${-R * 0.58},${R * 0.02} L ${-R * 0.46},${-R * 0.06} L ${-R * 0.7},${-R * 0.2} L ${-R * 0.5},${-R * 0.26} L ${-R * 0.62},${-R * 0.42}
        L ${-R * 0.08},${-R * 0.28} C ${-R * 0.14},${-R * 0.36} ${-R * 0.12},${-R * 0.5} 0,${-R * 0.55} Z`);
      fillP(eg, lg(0, -R * 0.6, 0, R * 0.6, [[0, '#ffffff'], [0.5, '#c4ccd8'], [1, '#7c8696']])); ink(eg, 6);
    });
    ctx.restore();
  };
  drawHalf(-1); drawHalf(1);
  // tentáculos rojos (el parásito creciendo dentro)
  if (ten > 0 && split === 0) {
    const r = rng(17); ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + r(), L = R * (0.5 + r() * 0.8) * ten;
      const p = new Path2D(); p.moveTo(0, 0);
      for (let k = 1; k <= 10; k++) { const d = L * k / 10, w = Math.sin(k * 0.9 + t * 3 + i) * 30 * k / 10; p.lineTo(Math.cos(a) * d - Math.sin(a) * w, Math.sin(a) * d + Math.cos(a) * w); }
      ink(p, 26 * (1 - 0.3 * r()), INK); ink(p, 16, '#b3121f'); ink(p, 4, 'rgba(255,120,110,.6)');
    }
    ctx.restore(); glow(0, 0, R * 1.3 * ten, 'rgba(255,0,0,.35)');
  }
  // grietas
  if (crack > 0 && split === 0) {
    const r = rng(5); ctx.save(); ctx.lineCap = 'round';
    const main = new Path2D(); main.moveTo(10, -R); main.lineTo(-20, -200 * R / 420); main.lineTo(30, 0); main.lineTo(-10, 200 * R / 420); main.lineTo(20, R);
    ctx.setLineDash([R * 2.2 * crack, 9999]); ink(main, 9, '#000'); ink(main, 3, 'rgba(255,200,150,.9)'); ctx.setLineDash([]);
    for (let i = 0; i < 12 * crack; i++) { const y0 = -R + r() * 2 * R, x0 = (r() - 0.5) * 30; const p = new Path2D(); p.moveTo(x0, y0); let x = x0, y = y0; for (let k = 0; k < 4; k++) { x += (r() > 0.5 ? 1 : -1) * (20 + r() * 50); y += (r() - 0.5) * 60; p.lineTo(x, y); } ink(p, 4, '#000'); ink(p, 1.5, 'rgba(255,220,180,.8)'); }
    ctx.restore();
  }
}

// --- brazo extendido (escorzo hacia cámara) ---
function reachArm(x0, y0, x1, y1, w0, w1, col0, col1) {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  withT(x0, y0, 1, a, () => { const p = P(`M 0,${-w0} L ${L},${-w1} L ${L},${w1} L 0,${w0} Z`); fillP(p, lg(0, -w0, 0, w0, [[0, col0], [1, col1]])); ink(p, 6); });
}
function explosion(x, y, R, k, seed = 1) {
  // k: 0..1 progreso de la explosión
  if (k <= 0 || k >= 1) return; const r = rng(seed);
  const rad = R * easeOut(k * 1.4);
  glow(x, y, rad * 2.2, `rgba(255,140,40,${0.8 * (1 - k)})`);
  for (let i = 0; i < 14; i++) { const a = r() * 6.283, d = rad * (0.2 + r() * 0.7), rr = rad * (0.25 + r() * 0.35);
    const c = k < 0.3 ? `rgba(255,${220 - i * 6},${120 - i * 5},${1 - k})` : `rgba(${60 + 120 * (1 - k)},${40 + 40 * (1 - k)},30,${0.9 * (1 - k)})`;
    circle(x + Math.cos(a) * d, y + Math.sin(a) * d - k * 60, rr, c); }
  glow(x, y, rad * 0.8, `rgba(255,240,200,${0.9 * (1 - k) ** 2})`);
}

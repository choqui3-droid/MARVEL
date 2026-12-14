// ===== Escenas a pantalla completa (1080x1920) =====
const CUTS = [0, 11.6, 23.7, 33.6, 42.7, 52.3];
let DURATION = 70.37;
const SHOTS = [31.9, 32.25, 32.62, 32.98, 33.32];       // disparos contra el vidrio
const CLANG = 39.35;                                     // el brazo detiene el escudo
const LIGHTS_OFF = 51.3;                                 // Fury apaga las luces
const PART2 = 61.1, ENDCARD = 66.25;

function bgFill(col) { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); }
function shake(t, t0, amp = 22, dur = 0.45) { const d = t - t0; if (d < 0 || d > dur) return [0, 0]; const k = (1 - d / dur) ** 2; return [noise1(t * 60) * amp * k, noise1(t * 60 + 50) * amp * k]; }

// ---------------- Escena 1: escudo bajo la lluvia ----------------
function scene1(t) {
  const u = t, p = u / 11.6;
  bgFill(rg(540, 900, 50, 1300, [[0, '#14305e'], [0.5, '#081530'], [1, '#02040b']]));
  ctx.save(); ctx.globalAlpha = 0.85; ctx.drawImage(TEX.bokeh, -60 - u * 6, -90 + u * 3, 1200, 2100); ctx.restore();
  // charcos / calle mojada en la base
  ctx.fillStyle = lg(0, 1450, 0, 1920, [[0, 'rgba(10,25,60,0)'], [1, 'rgba(30,80,170,.55)']]); ctx.fillRect(0, 1450, W, 470);
  rain(u, { n: 160, seed: 2, speed: 1700, len: 50, alpha: 0.25, lw: 1.5 });
  // escudo en primer plano
  const s = 1 + 0.1 * easeInOut(p); const rot = -0.12 + 0.07 * p;
  const [sx, sy] = shake(t, 0.3, 14);
  ctx.save(); ctx.translate(540 + sx, 1060 + sy); ctx.scale(s, s * 0.97); ctx.rotate(rot);
  ctx.save(); ctx.translate(18, 26); circle(0, 0, 520, 'rgba(0,0,0,.55)'); ctx.restore();
  shield(520, { t: u, seed: 31, nScr: 90, sweep: (u * 0.16) % 1.3 - 0.15 });
  // gotas sobre el metal + hilos de agua
  const clipC = new Path2D(); clipC.arc(0, 0, 520, 0, Math.PI * 2);
  clipped(clipC, () => {
    const r = rng(88);
    for (let i = 0; i < 120; i++) { const a = r() * 6.283, d = r() * 510, x = Math.cos(a) * d, y = Math.sin(a) * d, rr = 2 + r() * 6;
      ctx.fillStyle = 'rgba(0,10,30,.35)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 2, rr, rr * 1.15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(210,235,255,.75)'; ctx.beginPath(); ctx.ellipse(x - rr * 0.3, y - rr * 0.35, rr * 0.35, rr * 0.4, 0, 0, 7); ctx.fill(); }
    for (let i = 0; i < 14; i++) { const x = -480 + r() * 960, y0 = -500 + r() * 300 + ((u * (40 + r() * 60)) % 900); ink(P(`M ${x},${y0} C ${x + 6},${y0 + 80} ${x - 6},${y0 + 160} ${x + 3},${y0 + 240}`), 2.5, 'rgba(200,230,255,.35)'); }
  });
  ctx.restore();
  glow(860, 640, 260, 'rgba(90,160,255,.35)');
  rain(u, { n: 120, seed: 7, speed: 2900, len: 120, alpha: 0.5, lw: 2.6 });
  splashes(u, 1500, 1900, 30, 4);
  flash(0.9 * (1 - ss(0.3, 0.75, t)) * (t > 0.3 ? 1 : 0));
}
function scene1Text(t) {
  titleBlock(t, 0.3, [{ txt: 'CAPITÁN AMÉRICA', px: 56, kicker: '#1d4fd8', sp: 6 }, { txt: 'EL SOLDADO', px: 132 }, { txt: 'DEL INVIERNO', px: 132, fill: '#cfe6ff' }]);
  stamp(t, 1.4, 'PARTE 1 / 2', 790, 640, -0.13, 62);
}

// ---------------- Escena 2: Steve y los Helicarriers ----------------
function helicarrier(x, y, s, t, beam = 1, seed = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // haces de reflectores
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [[-200, 0.5], [120, 1.3], [300, 2.1]].forEach(([bx, ph]) => {
    const a = Math.sin(t * 0.5 + ph + seed) * 0.35; const L = 1700;
    const ex = bx + Math.sin(a) * L, ey = 60 + Math.cos(a) * L;
    const g = ctx.createLinearGradient(bx, 60, ex, ey); g.addColorStop(0, `rgba(170,220,255,${0.42 * beam})`); g.addColorStop(1, 'rgba(170,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - 8, 60); ctx.lineTo(ex - 190, ey); ctx.lineTo(ex + 190, ey); ctx.lineTo(bx + 8, 60); ctx.fill();
  });
  ctx.restore();
  // rotores traseros
  [[-170, -20, 0.7], [250, -24, 0.7]].forEach(([rx, ry, k]) => rotor(rx, ry, k, t));
  // casco
  const hull = P('M -470,10 L -380,-26 L 300,-30 L 420,-14 L 500,8 L 420,40 L -380,52 Z');
  fillP(hull, lg(0, -30, 0, 52, [[0, '#3c5578'], [0.25, '#18263d'], [1, '#070c16']])); ink(hull, 4);
  ink(P('M -380,-26 L 300,-30 L 420,-14'), 3, 'rgba(160,210,255,.8)');
  shape('M 80,-30 L 100,-92 L 190,-96 L 214,-30 Z', '#1b2a42', 4); shape('M 140,-96 L 146,-130 L 160,-130 L 164,-96 Z', '#22324e', 3);
  const r = rng(seed * 7); for (let i = 0; i < 26; i++) { const lx = -360 + r() * 760, on = Math.sin(t * (2 + r() * 3) + i) > -0.2; if (on) glow(lx, 30 + r() * 16, 10, r() > 0.8 ? 'rgba(255,60,60,.9)' : 'rgba(255,240,200,.9)'); }
  glow(-470, 10, 18, `rgba(255,40,40,${0.5 + 0.5 * Math.sin(t * 5)})`); glow(500, 8, 18, `rgba(60,255,120,${0.5 + 0.5 * Math.sin(t * 5 + 1)})`);
  // rotores delanteros
  [[-280, 64, 1], [210, 66, 1]].forEach(([rx, ry, k]) => rotor(rx, ry, k, t));
  ctx.restore();
}
function rotor(x, y, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape('M -20,-40 L 20,-40 L 14,0 L -14,0 Z', '#141e30', 3);
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 38, 0, 0, 7); ctx.fillStyle = 'rgba(8,14,26,.85)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#1a2840'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(90,200,255,.9)'; ctx.beginPath(); ctx.ellipse(0, 0, 138, 32, 0, 0, 7); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = t * 18 + i * 1.57; ctx.strokeStyle = 'rgba(160,230,255,.35)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 130, Math.sin(a) * 30); ctx.stroke(); }
  ctx.restore(); glow(0, 0, 200, 'rgba(60,170,255,.35)');
  ctx.restore();
}
function skyline(t, y0, layer, col, winA, seed, par) {
  const r = rng(seed); let x = -250 + (t * par) % 1;
  while (x < W + 250) {
    const bw = 60 + r() * 130, bh = (layer ? 120 : 200) + r() * (layer ? 200 : 300);
    const by = y0 - bh; ctx.fillStyle = col; ctx.fillRect(x, by, bw + 1, bh + 900);
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(x, by, bw, bh + 900);
    if (r() > 0.6) { ctx.fillStyle = col; ctx.fillRect(x + bw * 0.3, by - 40, bw * 0.2, 40); glow(x + bw * 0.4, by - 44, 14, `rgba(255,50,50,${0.5 + 0.5 * Math.sin(t * 3 + x)})`); }
    for (let wy = by + 20; wy < y0 + 600; wy += 26) for (let wx = x + 10; wx < x + bw - 14; wx += 20) if (r() < winA) { ctx.fillStyle = r() > 0.25 ? 'rgba(255,214,140,.85)' : 'rgba(150,210,255,.85)'; ctx.fillRect(wx, wy, 9, 13); }
    x += bw + 6 + r() * 30;
  }
}
function scene2(t) {
  const u = t - CUTS[1], p = u / 12.1;
  const cam = 1.04 + 0.05 * easeInOut(p);
  ctx.save(); ctx.translate(540, 960); ctx.scale(cam, cam); ctx.translate(-540, -960);
  bgFill(lg(0, 0, 0, 1500, [[0, '#02050f'], [0.45, '#0b1d3c'], [1, '#1f4670']]));
  // nubes
  ctx.save(); ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 6; i++) smokeLayer(u, i, 150 + i * 190 + u * 8, 300 + (i % 3) * 260, 1.4, 0.32, null, 18);
  ctx.restore();
  // helicarriers (parallax)
  helicarrier(880 - u * 4, 1010, 0.42, u, 0.6, 3);
  helicarrier(150 - u * 3, 930, 0.34, u + 2, 0.55, 5);
  helicarrier(620 - u * 9, 700 + Math.sin(u * 0.6) * 8, 1.12, u, 1, 1);
  // ciudad
  ctx.save(); ctx.translate(-u * 5, 0); skyline(u, 1260, 1, '#0d1a2e', 0.18, 21, 0); ctx.restore();
  // Triskelion en el horizonte
  ctx.save(); ctx.translate(780 - u * 7, 1180);
  shape('M -160,90 L -140,-60 L 140,-60 L 160,90 Z', '#16263f', 4); shape('M -50,-60 L -40,-130 L 40,-130 L 50,-60 Z', '#1b2e4b', 4);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = 'rgba(160,220,255,.8)'; ctx.fillRect(-130 + i * 30, -44 + j * 30, 16, 8); }
  glow(0, -140, 40, 'rgba(255,60,60,.8)'); ctx.restore();
  ctx.save(); ctx.translate(-u * 10, 0); skyline(u, 1420, 0, '#070d19', 0.22, 33, 0); ctx.restore();
  ctx.fillStyle = lg(0, 1100, 0, 1500, [[0, 'rgba(60,140,220,0)'], [1, 'rgba(60,140,220,.25)']]); ctx.fillRect(-300, 1100, W + 600, 400);
  rain(u, { n: 140, seed: 13, speed: 1800, len: 45, alpha: 0.22, lw: 1.4 });
  ctx.restore();
  // Steve en primer plano (paralaje mayor)
  const bob = Math.sin(u * 0.9) * 4, fx = -u * 2;
  ctx.save(); ctx.translate(540, 960); ctx.scale(1 + 0.07 * easeInOut(p), 1 + 0.07 * easeInOut(p)); ctx.translate(-540, -960);
  withT(400 + fx, 1250 + bob, 1.12, 0, () => steveTorso({ lightDir: 1 }));
  withT(400 + fx, 990 + bob, 1.12, -0.04, () => steveHead({ turn: 0.32, lookX: 0.6, lookY: -0.9, anger: 0.8, lightDir: 1 }));
  // escudo colgado del brazo (primer plano)
  withT(880 + fx * 1.5, 1660, 1, 0.3, () => { ctx.scale(0.78, 1); shield(360, { t: u, seed: 7, nScr: 50 }); });
  glove(700 + fx, 1640, 1.25, 0.2, '#3a2a20');
  ctx.restore();
  glow(820, 380, 520, 'rgba(110,190,255,.18)');
  rain(u, { n: 110, seed: 17, speed: 3000, len: 110, alpha: 0.45, lw: 2.4 });
}
function scene2Text(t) { titleBlock(t, CUTS[1] + 0.55, [{ txt: 'PARTE 1', px: 60, kicker: '#d61a2b', sp: 6 }, { txt: 'EL ENEMIGO', px: 112 }, { txt: 'ESTÁ ADENTRO', px: 112, fill: GOLD }]); }

// ---------------- Escena 3: Fury emboscado en su auto ----------------
function crack(x, y, sc, seed, k) {
  const r = rng(seed); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineCap = 'round';
  glow(0, 0, 60, 'rgba(255,255,255,.35)');
  const n = 11; const ends = [];
  for (let i = 0; i < n; i++) { const a = i * 6.283 / n + r() * 0.4, L = (90 + r() * 170) * k; let px = 0, py = 0; ctx.beginPath(); ctx.moveTo(0, 0);
    for (let s = 1; s <= 4; s++) { px = Math.cos(a + (r() - .5) * .3) * L * s / 4; py = Math.sin(a + (r() - .5) * .3) * L * s / 4; ctx.lineTo(px, py); }
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(235,245,255,.9)'; ctx.lineWidth = 2; ctx.stroke(); ends.push([a, L]); }
  for (let ring = 1; ring <= 3; ring++) { ctx.beginPath(); ends.forEach(([a, L], i) => { const rr = L * ring / 4.2; const x1 = Math.cos(a) * rr, y1 = Math.sin(a) * rr; i ? ctx.lineTo(x1, y1) : ctx.moveTo(x1, y1); }); ctx.closePath(); ctx.strokeStyle = 'rgba(230,240,255,.7)'; ctx.lineWidth = 1.6; ctx.stroke(); }
  circle(0, 0, 13, '#0b0d12', 3, 'rgba(220,230,240,.9)'); circle(0, 0, 6, '#000');
  ctx.restore();
}
function scene3(t) {
  const u = t - CUTS[2], p = u / 9.9;
  const sirens = t > 29.6 ? ss(29.6, 30.2, t) : 0;
  const ph = Math.sin(t * 9.5); const red = sirens * clamp(ph * 1.4 + 0.3), blue = sirens * clamp(-ph * 1.4 + 0.3);
  let [kx, ky] = [0, 0]; SHOTS.forEach(s0 => { const [a, b] = shake(t, s0, 26, 0.3); kx += a; ky += b; });
  const cam = 1.03 + 0.06 * easeInOut(p);
  ctx.save(); ctx.translate(540 + kx, 960 + ky); ctx.scale(cam, cam); ctx.translate(-540, -960);
  // interior del auto + ventana trasera con luces de la calle
  bgFill('#05070c');
  ctx.save(); ctx.globalAlpha = 0.7; ctx.drawImage(TEX.bokeh, -100 + u * 20, -300, 1300, 2200); ctx.restore();
  shape('M -100,520 L 1180,520 L 1180,560 L -100,560 Z', '#0a0c12', 4);
  shape('M 250,560 C 250,480 830,480 830,560 L 860,1300 L 220,1300 Z', '#101219', 5); // asiento / reposacabezas
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-100, 560, 1300, 1400);
  // Nick Fury
  const lookAround = t < 29.6 ? -0.2 + 0.25 * Math.sin(u * 0.8) : -0.85;
  withT(540, 1110, 1.25, 0, () => coat({ lightDir: -1, rim: `rgba(255,50,40,${0.25 + 0.7 * red})`, rim2: `rgba(70,120,255,${0.3 + 0.6 * blue})` }));
  withT(540, 820, 1.3, 0.02, () => furyHead({ turn: -0.25, lookX: lookAround, lightDir: -1, rim: `rgba(255,${60 + 120 * (1 - sirens) | 0},${50 + 160 * (1 - sirens) | 0},${0.55 + 0.4 * red})`, rim2: `rgba(90,140,255,${0.25 + 0.6 * blue})`, anger: t > 31.8 ? 1.25 : 0.9, mouthOpen: t > 31.9 && t < 33.5 ? 12 : 0, browUp: t > 31.8 ? -4 : 0 }));
  // volante y manos
  ctx.save(); ctx.translate(540, 1530);
  ctx.beginPath(); ctx.ellipse(0, 0, 330, 120, 0, 0, 7); ctx.lineWidth = 54; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 40; ctx.strokeStyle = '#1b1d24'; ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,80,70,.5)'; ctx.beginPath(); ctx.ellipse(0, -4, 324, 112, 0, 3.4, 6.0); ctx.stroke();
  shape('M -70,20 L 70,20 L 90,140 L -90,140 Z', '#14161c', 5); circle(0, 50, 34, '#22252d', 4);
  ctx.restore();
  glove(260, 1470, 1.3, -0.4); glove(820, 1470, 1.3, 0.4);
  // tablero con pantalla "ACCESO DENEGADO"
  shape('M -100,1640 C 200,1600 880,1600 1180,1640 L 1180,2100 L -100,2100 Z', '#07080c', 6);
  if (t < 29.7) {
    const hk = clamp((t - (CUTS[2] + 0.3)) / 0.3) * (1 - clamp((t - 29.4) / 0.3)); const denied = t > 24.4;
    const blink = denied ? (Math.floor(t * 4) % 2 ? 1 : 0.6) : 0.85; const col = denied ? '255,60,50' : '90,180,255';
    ctx.save(); ctx.globalAlpha = hk; ctx.translate(250, 1060); ctx.rotate(-0.05);
    ctx.fillStyle = `rgba(${col},${0.16 * blink})`; ctx.fillRect(-190, -90, 380, 180);
    ctx.lineWidth = 4; ctx.strokeStyle = `rgba(${col},${0.9 * blink})`; ctx.strokeRect(-190, -90, 380, 180);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(${col},.18)`; ctx.fillRect(-170, -70 + i * 26, 340 * ((i * 37 % 10) / 10 + 0.1), 8); }
    setFont(40, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = `rgba(${col},${blink})`;
    ctx.fillText(denied ? 'ACCESO' : 'S.H.I.E.L.D.', 0, -26); setFont(denied ? 46 : 30, 900); ctx.fillText(denied ? 'DENEGADO' : 'ARCHIVOS: PROYECTO INSIGHT', 0, 28);
    if (denied) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-170, -80); ctx.lineTo(170, 80); ctx.moveTo(170, -80); ctx.lineTo(-170, 80); ctx.strokeStyle = `rgba(${col},.25)`; ctx.stroke(); }
    ctx.restore(); glow(250, 1060, 340, `rgba(${col},${0.3 * hk})`);
  }
  // luces de sirena que barren
  if (sirens > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = lg(-200, 0, 700, 0, [[0, `rgba(255,20,20,${0.65 * red})`], [1, 'rgba(255,20,20,0)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = lg(1280, 0, 380, 0, [[0, `rgba(30,80,255,${0.65 * blue})`], [1, 'rgba(30,80,255,0)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.restore();
  }
  // parabrisas: reflejos, gotas y arroyos de agua
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = lg(0, 0, W, H, [[0, 'rgba(120,160,220,.10)'], [0.4, 'rgba(0,0,0,0)'], [0.6, 'rgba(160,190,255,.08)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.restore();
  const r = rng(55); ctx.save();
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * 1650, rr = 2 + r() * 7; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 2, rr, rr * 1.1, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(210,230,255,.5)'; ctx.beginPath(); ctx.ellipse(x - rr * .3, y - rr * .3, rr * .4, rr * .45, 0, 0, 7); ctx.fill(); }
  for (let i = 0; i < 18; i++) { const x = r() * W, sp = 60 + r() * 140, y0 = ((u * sp + r() * 1700) % 1900) - 200; ink(P(`M ${x},${y0} C ${x + 8},${y0 + 60} ${x - 8},${y0 + 120} ${x + 4},${y0 + 200}`), 3, 'rgba(200,225,255,.4)'); }
  ctx.restore();
  // impactos de bala
  const holes = [[250, 640, 1.1], [830, 520, 1.0], [720, 1080, 1.2], [300, 1180, 0.9], [900, 900, 1.15]];
  SHOTS.forEach((s0, i) => { if (t >= s0) { const [x, y, sc] = holes[i]; crack(x, y, sc, 100 + i, easeOut((t - s0) / 0.06)); } });
  // marco del auto (pilares A, techo, cofre)
  shape('M -200,-200 L 1280,-200 L 1280,120 C 900,150 180,150 -200,120 Z', '#050609', 6);
  shape('M -200,-200 L 60,-200 L 200,140 L -40,1800 L -200,1800 Z', '#07080c', 6);
  shape('M 1280,-200 L 1020,-200 L 880,140 L 1120,1800 L 1280,1800 Z', '#07080c', 6);
  ink(P('M 60,-200 L 200,140 L -40,1800'), 4, `rgba(255,70,60,${0.2 + 0.6 * red})`); ink(P('M 1020,-200 L 880,140 L 1120,1800'), 4, `rgba(80,130,255,${0.2 + 0.6 * blue})`);
  const hood = P('M -200,1790 C 200,1740 880,1740 1280,1790 L 1280,2200 L -200,2200 Z');
  fillP(hood, lg(0, 1750, 0, 1950, [[0, '#2a2e3a'], [0.2, '#0b0c10'], [1, '#020203']])); ink(hood, 6);
  clipped(hood, () => { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(200, 1800, 0, 520, [[0, `rgba(255,40,40,${0.55 * red})`], [1, 'rgba(255,40,40,0)']]); ctx.fillRect(-200, 1700, 1480, 500); ctx.fillStyle = rg(880, 1800, 0, 520, [[0, `rgba(40,90,255,${0.55 * blue})`], [1, 'rgba(40,90,255,0)']]); ctx.fillRect(-200, 1700, 1480, 500); ctx.globalCompositeOperation = 'source-over'; });
  ctx.restore();
  rain(u, { n: 120, seed: 23, speed: 2600, len: 90, alpha: 0.35, lw: 2 });
  // fogonazos de los disparos
  SHOTS.forEach(s0 => flash(0.55 * (1 - clamp((t - s0) / 0.09)) * (t >= s0 ? 1 : 0), '255,230,190'));
}
function scene3Text(t) {
  if (t < 29.5) titleBlock(t, CUTS[2] + 0.75, [{ txt: 'ARCHIVOS', px: 112 }, { txt: 'BLOQUEADOS', px: 112, fill: ALERT }], { t1: 29.5 });
  else titleBlock(t, 29.65, [{ txt: 'ESA MISMA NOCHE', px: 54, kicker: '#d61a2b', sp: 5 }, { txt: 'LA EMBOSCADA', px: 116 }]);
}

// ---------------- Escena 4: El Soldado del Invierno ----------------
function scene4(t) {
  const u = t - CUTS[3], p = u / 9.1;
  const [kx, ky] = shake(t, CLANG, 34, 0.6);
  const cam = 1.02 + 0.08 * easeInOut(p) + (t > CLANG ? 0.04 * (1 - clamp((t - CLANG) / 0.5)) : 0);
  ctx.save(); ctx.translate(540 + kx, 960 + ky); ctx.scale(cam, cam); ctx.translate(-540, -960);
  bgFill(lg(0, 0, 0, H, [[0, '#07080b'], [0.55, '#1a0f0a'], [1, '#3a160a']]));
  glow(540, 1350, 1100, 'rgba(255,110,30,.4)'); glow(200, 1500, 600, 'rgba(255,60,10,.35)');
  ctx.save(); ctx.translate(-u * 6, 0); skyline(u, 1380, 1, '#0c0807', 0.05, 61, 0); ctx.restore();
  for (let i = 0; i < 5; i++) smokeLayer(u, i, 100 + i * 230, 1000 + (i % 2) * 400, 1.9, 0.22, null, 30);
  // brasas
  const re = rng(9); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) { const x = re() * W, sp = 60 + re() * 160, y = H - ((u * sp + re() * H) % (H + 100)), s = 2 + re() * 4; ctx.fillStyle = `rgba(255,${120 + re() * 100 | 0},40,${0.4 + re() * 0.5})`; ctx.fillRect(x + Math.sin(u * 2 + i) * 20, y, s, s); }
  ctx.restore();
  // figura emergiendo
  const em = easeOut(u / 2.6); const sc = lerp(0.94, 1.04, easeInOut(p));
  ctx.save(); ctx.translate(540, 1000); ctx.scale(sc, sc); ctx.translate(-540, -1000);
  withT(540, 1036, 1.2, 0, () => buckyBody({ lightDir: -1 }));
  // brazo de metal (izquierdo del personaje = derecha de la imagen)
  drawMetalArm(t);
  withT(540, 760, 1.2, 0, () => buckyHead({ t: u, lightDir: -1, eyeGlow: t > 36.1 ? 0.6 * ss(36.1, 36.6, t) : 0 }));
  redStar(872, 1140, 46, t > 36.1 ? 1 : 0.35, u);
  ctx.restore();
  // escudo lanzado que es detenido
  drawCaughtShield(t);
  // humo delante (se disipa)
  ctx.save(); for (let i = 0; i < 4; i++) smokeLayer(u, i + 2, 180 + i * 260, 1300 + (i % 2) * 300, 2.2, 0.75 * (1 - em) + 0.1, null, 40); ctx.restore();
  ctx.fillStyle = `rgba(0,0,0,${0.75 * (1 - em)})`; ctx.fillRect(-300, -300, W + 600, H + 600);
  sparks(CLANG, t, 690, 1110, 90, 7, Math.PI * 1.3, Math.PI * 1.1, 1.2);
  sparks(CLANG + 0.05, t, 690, 1110, 50, 8, Math.PI * 2, 0, 0.8);
  ctx.restore();
  if (t > CLANG) { glow(690, 1110, 520 * (1 - clamp((t - CLANG) / 0.5)), 'rgba(255,230,180,.9)'); }
  flash(0.85 * (t >= CLANG ? 1 - clamp((t - CLANG) / 0.14) : 0), '255,245,220');
}
function drawMetalArm(t) {
  // hombro (872,1140) -> codo (1010,1360) -> mano (920,930)
  const seg = (x0, y0, x1, y1, w0, w1, n) => {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    withT(x0, y0, 1, a, () => {
      const p = P(`M 0,${-w0} L ${L},${-w1} C ${L + w1 * 0.6},${-w1} ${L + w1 * 0.6},${w1} ${L},${w1} L 0,${w0} C ${-w0 * 0.6},${w0} ${-w0 * 0.6},${-w0} 0,${-w0} Z`);
      fillP(p, lg(0, -w0, 0, w0, [[0, '#ffffff'], [0.18, '#c4ccd6'], [0.5, '#7a8592'], [0.8, '#3a414b'], [1, '#1c2026']]));
      clipped(p, () => { for (let i = 1; i < n; i++) { const x = L * i / n; ink(P(`M ${x},${-w0 - 10} C ${x - 8},0 ${x - 8},0 ${x},${w0 + 10}`), 4, 'rgba(10,12,16,.9)'); ink(P(`M ${x + 4},${-w0 - 10} C ${x - 4},0 ${x - 4},0 ${x + 4},${w0 + 10}`), 2, 'rgba(255,255,255,.6)'); }
        ink(P(`M 0,${-w0 * 0.15} L ${L},${-w1 * 0.15}`), 3, 'rgba(10,12,16,.6)');
        ctx.globalCompositeOperation = 'screen'; ink(P(`M 0,${w0 * 0.7} L ${L},${w1 * 0.7}`), 8, 'rgba(255,140,60,.55)'); ctx.globalCompositeOperation = 'source-over'; });
      ink(p, 6);
    });
  };
  seg(872, 1140, 990, 1370, 92, 74, 5);
  seg(990, 1370, 730, 1130, 70, 56, 6);
  // mano metálica que agarra el borde del escudo
  withT(712, 1100, 1.15, -0.75, () => {
    const palm = P('M -46,-30 C -30,-60 30,-62 50,-34 L 58,40 C 40,64 -30,66 -50,40 Z');
    fillP(palm, lg(-50, -60, 50, 60, [[0, '#f1f4f8'], [0.4, '#99a3af'], [1, '#2c3239']])); ink(palm, 5);
    for (let i = 0; i < 4; i++) { const f = P(`M ${-40 + i * 26},-40 L ${-52 + i * 26},-104 C ${-50 + i * 26},-118 ${-30 + i * 26},-118 ${-30 + i * 26},-104 L ${-20 + i * 26},-40 Z`);
      fillP(f, lg(-50, -110, 40, -40, [[0, '#e8edf2'], [1, '#56606c']])); ink(f, 4); ink(P(`M ${-48 + i * 26},-74 L ${-26 + i * 26},-74`), 3, 'rgba(10,12,16,.8)'); }
    const th = P('M -46,0 C -80,-10 -96,-40 -90,-64 C -80,-70 -70,-60 -64,-40 L -40,-20 Z'); fillP(th, '#9aa4b0'); ink(th, 4);
  });
}
function drawCaughtShield(t) {
  if (t < CLANG - 0.42) return;
  const k = clamp((t - (CLANG - 0.42)) / 0.42); const e = k * k;
  let cx = lerp(-520, 525, e), cy = lerp(1500, 1175, e), spin = (1 - e) * 14;
  if (t > CLANG) { const d = t - CLANG; cx = 525 + 26 * Math.exp(-d * 8) * Math.cos(d * 40); cy = 1175 + 8 * Math.exp(-d * 8) * Math.sin(d * 40); spin = 0; }
  withT(cx, cy, 1, -0.32, () => { ctx.scale(0.62, 1); ctx.rotate(spin); shield(275, { t, seed: 31, nScr: 60, rim: 'rgba(255,150,70,.85)', lightDir: -1 }); });
  if (t < CLANG) { ctx.save(); ctx.globalAlpha = 0.5; ink(P(`M ${cx - 380},${cy + 120} L ${cx - 60},${cy + 20}`), 22, 'rgba(255,255,255,.25)'); ink(P(`M ${cx - 420},${cy + 40} L ${cx - 80},${cy - 40}`), 14, 'rgba(255,255,255,.2)'); ctx.restore(); }
  // dedos por encima del borde
  withT(712, 1100, 1.15, -0.75, () => { for (let i = 0; i < 4; i++) { const f = P(`M ${-52 + i * 26},-30 L ${-56 + i * 26},-66 C ${-54 + i * 26},-78 ${-34 + i * 26},-78 ${-34 + i * 26},-66 L ${-30 + i * 26},-30 Z`); fillP(f, lg(-50, -80, 40, -30, [[0, '#f2f5f8'], [1, '#616b78']])); ink(f, 4); } });
}
function scene4Text(t) { titleBlock(t, 36.15, [{ txt: 'ASESINO FANTASMA', px: 54, kicker: '#d61a2b', sp: 5 }, { txt: 'EL SOLDADO', px: 124 }, { txt: 'DEL INVIERNO', px: 124, fill: '#ff4a3d' }]); }

// ---------------- Escena 5: Fury herido entrega la USB ----------------
function scene5(t) {
  const u = t - CUTS[4], p = u / 9.6;
  const flick = t > 50.7 && t < LIGHTS_OFF ? (Math.sin(t * 90) > 0.2 ? 1 : 0.35) : 1;
  const lamp = t < LIGHTS_OFF ? flick : Math.max(0, 1 - (t - LIGHTS_OFF) / 0.12) * 0;
  const cam = 1.03 + 0.08 * easeInOut(p);
  ctx.save(); ctx.translate(540, 960); ctx.scale(cam, cam); ctx.translate(-540, -960);
  // pared y ventana con persianas
  bgFill(lg(0, 0, W, 0, [[0, '#2a1d16'], [1, '#121521']]));
  const r = rng(3); ctx.globalAlpha = 0.25; for (let i = 0; i < 26; i++) { ctx.fillStyle = i % 2 ? '#3a2a20' : '#2b1f18'; ctx.fillRect(-200 + i * 60, -200, 30, 2400); } ctx.globalAlpha = 1;
  const win = P('M 700,180 L 1180,180 L 1180,1100 L 700,1100 Z'); fillP(win, '#0b1a33'); ink(win, 8);
  clipped(win, () => { ctx.save(); ctx.drawImage(TEX.bokeh, 600, 0, 700, 1300); ctx.restore(); for (let y = 190; y < 1100; y += 46) { fillP(P(`M 690,${y} L 1190,${y} L 1190,${y + 30} L 690,${y + 30} Z`), '#1d2433'); ink(P(`M 690,${y + 30} L 1190,${y + 30}`), 3); } });
  // franjas de luz de la persiana en la pared/personaje
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 9; i++) { const y = 300 + i * 120; ctx.fillStyle = 'rgba(80,130,220,.16)'; ctx.beginPath(); ctx.moveTo(-200, y + 260); ctx.lineTo(700, y - 40); ctx.lineTo(700, y + 10); ctx.lineTo(-200, y + 330); ctx.fill(); }
  ctx.restore();
  // lámpara (izquierda)
  shape('M 40,1180 L 200,1180 L 160,1060 L 80,1060 Z', '#c8a46a', 5); ink(P('M 120,1180 L 120,1500'), 10);
  glow(120, 1120, 700, `rgba(255,170,80,${0.45 * lamp})`);
  // Fury desplomado
  withT(430, 1030, 1.18, -0.05, () => coat({ lightDir: -1, blood: true, rim: `rgba(255,170,90,${0.2 + 0.6 * lamp})`, rim2: 'rgba(90,140,255,.6)' }));
  const breath = Math.sin(u * 2.2) * 3;
  withT(440, 760 + breath, 1.18, -0.12, () => furyHead({ turn: 0.25, lookX: 0.4, lookY: 0.4, lightDir: -1, rim: `rgba(255,170,90,${0.3 + 0.6 * lamp})`, rim2: 'rgba(110,160,255,.6)', anger: 1.1, mouthOpen: (t > 50.4 && t < 51.6) ? 16 : (Math.sin(u * 2.2) > 0.6 ? 8 : 0), browUp: 6 }));
  // sudor
  [[380, 640], [500, 610]].forEach(([x, y], i) => { const yy = y + ((u * 30 + i * 40) % 80); ctx.fillStyle = 'rgba(220,240,255,.8)'; ctx.beginPath(); ctx.ellipse(x, yy, 4, 7, 0, 0, 7); ctx.fill(); });
  // brazo extendido hacia la cámara con la USB
  const reach = easeOut((u - 0.4) / 1.6), hx = lerp(640, 700, reach), hy = lerp(1300, 1500, reach), hs = lerp(1.2, 1.85, reach);
  const arm = P(`M 560,1110 C 640,1150 ${hx - 60},${hy - 160} ${hx - 110 * hs / 1.6},${hy - 20} L ${hx + 110 * hs / 1.6},${hy + 30} C ${hx + 40},${hy - 200} 720,1120 640,1060 Z`);
  fillP(arm, lg(560, 1060, hx, hy, [[0, '#24262e'], [1, '#0c0d10']])); ink(arm, 6);
  clipped(arm, () => { ctx.globalCompositeOperation = 'screen'; ink(P(`M 640,1060 C 720,1120 ${hx + 40},${hy - 200} ${hx + 110 * hs / 1.6},${hy + 30}`), 14, 'rgba(90,150,255,.55)'); ctx.globalCompositeOperation = 'source-over'; });
  withT(hx, hy, hs, 0.15, () => {
    const hand = P('M -70,-20 C -60,-60 40,-66 66,-34 C 84,-4 80,40 54,58 C 20,74 -40,70 -64,44 C -80,24 -80,0 -70,-20 Z');
    fillP(hand, FURY.skin); clipped(hand, () => fillP(P('M -90,10 C -30,30 30,30 90,0 L 90,90 L -90,90 Z'), FURY.shadow)); ink(hand, 5);
    for (let i = 0; i < 3; i++) ink(P(`M ${-36 + i * 30},-30 C ${-40 + i * 30},0 ${-36 + i * 30},30 ${-30 + i * 30},50`), 3);
    ink(P('M -64,-10 C -80,-50 -60,-70 -30,-60'), 4);
    // memoria USB
    withT(-14, -66, 1, -0.2, () => {
      glow(0, -30, 300, `rgba(40,150,255,${0.55 + 0.15 * Math.sin(u * 5)})`); glow(0, -30, 90, 'rgba(190,240,255,.8)');
      const b = P('M -26,-70 L 26,-70 L 30,40 L -30,40 Z'); fillP(b, lg(-30, 0, 30, 0, [[0, '#0d3a7a'], [0.5, '#46a6ff'], [1, '#0b2a5a']])); ink(b, 4);
      shape('M -16,-110 L 16,-110 L 16,-70 L -16,-70 Z', '#cfd5dc', 4); shape('M -8,-100 L -2,-100 L -2,-92 L -8,-92 Z M 2,-100 L 8,-100 L 8,-92 L 2,-92 Z', '#3a3f46', 0);
      circle(0, 8, 8, `rgba(220,250,255,${0.6 + 0.4 * Math.sin(u * 8)})`, 2);
    });
    fillP(P('M -70,-20 C -50,-46 -10,-50 10,-40 C -10,-20 -40,-6 -64,0 Z'), FURY.skin); ink(P('M -70,-20 C -50,-46 -10,-50 10,-40'), 4);
  });
  ctx.restore();
  // apagón: todo se oscurece salvo el brillo de la USB
  if (t >= LIGHTS_OFF - 0.02) {
    const d = clamp((t - LIGHTS_OFF) / 0.1);
    ctx.fillStyle = `rgba(0,0,4,${0.86 * d})`; ctx.fillRect(0, 0, W, H);
    glow(hx * 1.06 - 30, hy * 1.06 - 220, 380, 'rgba(40,150,255,.55)'); glow(hx * 1.06 - 30, hy * 1.06 - 220, 90, 'rgba(200,245,255,.7)');
  } else if (flick < 1) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H); }
}
function scene5Text(t) {
  if (t < 50.4) titleBlock(t, CUTS[4] + 0.65, [{ txt: 'HERIDO', px: 56, kicker: '#d61a2b', sp: 6 }, { txt: 'EL ÚLTIMO', px: 112 }, { txt: 'MENSAJE', px: 112, fill: '#7cc4ff' }], { t1: 50.4 });
  else titleBlock(t, 50.5, [{ txt: 'NO CONFÍES', px: 128 }, { txt: 'EN NADIE', px: 128, fill: ALERT }]);
}

// ---------------- Escena 6: Steve y Natasha rodeados de láseres ----------------
const LASERS = (() => { const r = rng(404); return Array.from({ length: 16 }, (_, i) => ({ sx: r() > 0.5 ? -150 : 1230, sy: 200 + r() * 1700, tx: 200 + r() * 700, ty: 700 + r() * 1100, ph: r() * 6, t0: 52.3 + i * 0.55 })); })();
function scene6(t) {
  const u = t - CUTS[5];
  const punch = t > PART2 ? easeOut((t - PART2) / 0.5) : 0;
  const cam = 1.02 + 0.06 * easeInOut(u / 8.8) + 0.06 * punch;
  ctx.save(); ctx.translate(540, 960); ctx.scale(cam, cam); ctx.translate(-540, -960);
  // estacionamiento oscuro con columnas y neblina
  bgFill(lg(0, 0, 0, H, [[0, '#050608'], [0.5, '#10131b'], [1, '#07080b']]));
  for (let i = 0; i < 5; i++) { const x = -100 + i * 300 - u * 6; shape(`M ${x},-200 L ${x + 120},-200 L ${x + 120},2200 L ${x},2200 Z`, '#0b0d12', 5); fillP(P(`M ${x + 90},-200 L ${x + 120},-200 L ${x + 120},2200 L ${x + 90},2200 Z`), 'rgba(255,40,40,.12)'); }
  glow(540, 300, 600, 'rgba(160,190,255,.18)');
  for (let i = 0; i < 4; i++) smokeLayer(u, i, 150 + i * 260, 1000 + (i % 2) * 300, 2, 0.25, null, 30);
  // Natasha (derecha)
  withT(760, 1050, 1.0, 0, () => natBody({ lightDir: 1 }));
  withT(760, 810, 1.0, 0.04, () => natHead({ turn: 0.45, lookX: 0.8, lightDir: 1, t: u }));
  // Steve (izquierda), espalda con espalda
  withT(330, 1090, 1.05, 0, () => steveTorso({ lightDir: -1, rim: 'rgba(255,70,70,.85)' }));
  withT(330, 840, 1.05, -0.03, () => steveHead({ turn: -0.45, lookX: -0.8, lightDir: -1, rim: 'rgba(255,90,90,.95)', anger: 0.9 }));
  withT(170, 1430, 1, -0.2, () => { ctx.scale(0.7, 1); shield(330, { t: u, seed: 9, nScr: 55, rim: 'rgba(255,60,60,.85)', lightDir: -1 }); });
  // brazos de Natasha con brazaletes eléctricos
  const armP = P('M 900,1150 C 980,1200 1010,1300 990,1400 L 920,1400 C 930,1320 900,1250 860,1210 Z'); fillP(armP, '#121318'); ink(armP, 5);
  bracelet(958, 1400, 0.1, t, 1.0); glove(960, 1470, 1.1, 0.1);
  bracelet(640, 1480, -0.3, t + 1, 0.9); glove(600, 1540, 1.05, -0.3);
  // láseres rojos
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  LASERS.forEach(L => {
    if (t < L.t0) return; const a = clamp((t - L.t0) / 0.3);
    const tx = L.tx + Math.sin(t * 1.3 + L.ph) * 40, ty = L.ty + Math.cos(t * 1.1 + L.ph) * 30;
    ctx.strokeStyle = `rgba(255,20,20,${0.22 * a})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(L.sx, L.sy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = `rgba(255,90,90,${0.85 * a})`; ctx.lineWidth = 2.5; ctx.stroke();
    glow(tx, ty, 34, `rgba(255,40,40,${a})`); circle(tx, ty, 6, `rgba(255,220,220,${a})`);
  });
  ctx.restore();
  ctx.restore();
  // tinte rojo al anunciar la Parte 2
  if (t > PART2) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,${200 - 80 * punch | 0},${200 - 90 * punch | 0},1)`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  flash(0.6 * (t >= PART2 ? 1 - clamp((t - PART2) / 0.2) : 0), '255,80,60');
}
function endCard(t) {
  const u = t - ENDCARD;
  bgFill('#050000');
  // el rostro enmascarado del asesino en sombras
  ctx.save(); const s = 2.3 + 0.15 * u;
  ctx.translate(540, 980); ctx.scale(s, s); ctx.translate(0, -10);
  buckyHead({ t, lightDir: 1, rim: 'rgba(255,40,30,.95)', eyeGlow: 0.9 });
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#ff2a20'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.fillStyle = rg(540, 900, 100, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.92)']]); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = lg(0, 0, 0, 700, [[0, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, 700);
  glow(430, 935, 90, `rgba(255,60,40,${0.6 + 0.3 * Math.sin(u * 5)})`); glow(650, 935, 90, `rgba(255,60,40,${0.6 + 0.3 * Math.sin(u * 5)})`);
  flash(0.9 * (1 - clamp(u / 0.25)), '255,60,40');
}
function scene6Text(t) {
  if (t < PART2 - 0.1) titleBlock(t, 53.95, [{ txt: 'FUGITIVO', px: 128, fill: ALERT }, { txt: 'DE SU PROPIA AGENCIA', px: 56, kicker: '#111', sp: 3 }], { t1: PART2 - 0.1 });
  else titleBlock(t, PART2, [{ txt: 'PARTE 2', px: 64, kicker: '#d61a2b', sp: 8 }, { txt: 'LA IDENTIDAD', px: 116 }, { txt: 'DEL ASESINO ➔', px: 116, fill: GOLD }]);
  if (t >= ENDCARD + 0.2) {
    // llamado a la acción en la zona de subtítulos
    const k = backOut((t - ENDCARD - 0.2) / 0.4); const pulse = 1 + 0.04 * Math.sin((t - ENDCARD) * 7);
    ctx.save(); ctx.translate(540, SUB_Y); ctx.scale(k * pulse, k * pulse);
    outlinedText('MIRA LA PARTE 2', 0, 0, 96, '#ffffff', { stroke: 16 });
    ctx.restore();
    const k2 = clamp((t - ENDCARD - 0.7) / 0.3);
    if (k2 > 0) { ctx.save(); ctx.globalAlpha = k2; const ax = 540 + Math.sin((t - ENDCARD) * 6) * 18; ctx.translate(ax, 1450);
      const ar = P('M -120,-34 L 40,-34 L 40,-80 L 140,0 L 40,80 L 40,34 L -120,34 Z'); fillP(ar, GOLD); ink(ar, 10, '#000'); ctx.restore(); }
  }
}

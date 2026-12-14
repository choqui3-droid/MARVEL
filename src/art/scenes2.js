// ===== Parte 2: 16 planos a pantalla completa, movimiento continuo =====
// Cada plano: zoom suave 1.0 -> 1.12 + paneo + partículas propias. Cortes cada 2.5-6 s.
const BEATS2 = [6.739, 15.278, 24.73, 28.157, 35.087, 41.822, 49.141, 59.428, 63.735];
const MASK_FALL = 31.7, THROW = 45.9, SAVE = 51.35, CTA = 65.45;

function cam(u, dur, o = {}) {
  const k = easeInOut(clamp(u / dur)); const z = lerp(o.z0 ?? 1.0, o.z1 ?? 1.12, k);
  const px = lerp(o.px0 ?? 0, o.px1 ?? 0, k), py = lerp(o.py0 ?? 0, o.py1 ?? 0, k);
  const fx = o.fx ?? 540, fy = o.fy ?? 960;
  ctx.translate(fx + px, fy + py); ctx.scale(z, z); ctx.translate(-fx, -fy);
}
function embers(t, n = 60, seed = 9, col = '255,150,50', up = 1) {
  const r = rng(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = r() * (W + 200) - 100, sp = 50 + r() * 170, y = up > 0 ? H + 100 - ((t * sp + r() * H) % (H + 200)) : ((t * sp + r() * H) % (H + 200)) - 100, s = 2 + r() * 5;
    ctx.fillStyle = `rgba(${col},${0.35 + r() * 0.55})`; ctx.fillRect(x + Math.sin(t * 1.7 + i) * 26, y, s, s); }
  ctx.restore();
}
function grindSparks(t, x, y, dir, seed) { for (let k = 0; k < 6; k++) { const per = 0.55, t0 = Math.floor((t - k * per / 6) / per) * per + k * per / 6; sparks(t0, t, x, y, 26, seed + Math.floor(t0 * 10), 0.9, dir, 0.9); } }
function bubbles(t, n = 50, seed = 4) {
  const r = rng(seed); ctx.save();
  for (let i = 0; i < n; i++) { const x = r() * W, sp = 80 + r() * 200, y = H + 50 - ((t * sp + r() * H) % (H + 100)), rr = 3 + r() * 12;
    circle(x + Math.sin(t * 2 + i) * 14, y, rr, 'rgba(200,240,255,.12)', 2, 'rgba(220,250,255,.55)'); circle(x + Math.sin(t * 2 + i) * 14 - rr * 0.3, y - rr * 0.3, rr * 0.25, 'rgba(255,255,255,.7)'); }
  ctx.restore();
}
function lightning(x, y, R, t, seed, col = '150,220,255') {
  const r = rng(seed + Math.floor(t * 18)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
  for (let b = 0; b < 4; b++) { const a = r() * 6.283; let px = x + Math.cos(a) * R * 0.6, py = y + Math.sin(a) * R * 0.6; ctx.beginPath(); ctx.moveTo(px, py);
    for (let k = 0; k < 8; k++) { px += Math.cos(a) * R * 0.12 + (r() - 0.5) * 70; py += Math.sin(a) * R * 0.12 + (r() - 0.5) * 70; ctx.lineTo(px, py); }
    ctx.strokeStyle = `rgba(${col},.35)`; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = 'rgba(240,250,255,.95)'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
}
function silhouettePerson(x, y, s, col, rim, hair = false) {
  withT(x, y, s, 0, () => {
    const p = P(`M -40,-120 C -40,-170 40,-170 40,-120 C 42,-80 30,-60 20,-50 C 90,-40 150,-20 170,40 L 190,400 L -190,400 L -170,40 C -150,-20 -90,-40 -20,-50 C -30,-60 -42,-80 -40,-120 Z`);
    fillP(p, col); ink(p, 4);
    if (hair) fillP(P('M -46,-130 C -50,-180 50,-180 46,-130 C 56,-90 60,-50 62,-30 L 30,-50 L -30,-50 L -62,-30 C -60,-50 -56,-90 -46,-130 Z'), '#7a1810');
    clipped(p, () => { ctx.globalCompositeOperation = 'screen'; ink(p, 14, rim); ctx.globalCompositeOperation = 'source-over'; });
  });
}
function buckyBack(x, y, s, t, walk = 1) {
  const step = Math.sin(t * 4.2) * walk;
  withT(x, y + Math.abs(step) * 8, s, 0, () => {
    // piernas
    shape(`M -70,380 L ${-60 + step * 30},820 L ${-10 + step * 30},820 L -5,380 Z`, '#08090c', 5);
    shape(`M 70,380 L ${60 - step * 30},820 L ${10 - step * 30},820 L 5,380 Z`, '#08090c', 5);
    // torso
    const b = P('M -60,-20 C -150,-10 -210,20 -224,90 L -200,400 L 200,400 L 224,90 C 210,20 150,-10 60,-20 Z'); fillP(b, '#0b0c10'); ink(b, 5);
    // brazo metálico (izquierdo de Bucky = izquierda de la imagen vista de espaldas)
    withT(-215, 90, 1, 0.12 + step * 0.12, () => { const a = P('M -36,0 L 36,0 L 30,330 L -30,330 Z'); fillP(a, lg(-36, 0, 36, 0, [[0, '#2c323a'], [0.45, '#c9d0d9'], [1, '#3a414b']])); ink(a, 4); for (let i = 1; i < 6; i++) ink(P(`M -34,${i * 55} L 34,${i * 55}`), 3, 'rgba(0,0,0,.7)'); });
    withT(215, 90, 1, -0.12 - step * 0.12, () => shape('M -34,0 L 34,0 L 28,320 L -28,320 Z', '#0b0c10', 4));
    // cabeza con cabello largo desde atrás
    shape('M -70,-190 C -80,-260 80,-260 70,-190 C 84,-120 90,-60 86,-10 C 40,0 -40,0 -86,-10 C -90,-60 -84,-120 -70,-190 Z', '#120e0c', 5);
    const r = rng(3); for (let i = 0; i < 10; i++) { const xx = -70 + r() * 140; ink(P(`M ${xx * 0.5},-240 C ${xx},-150 ${xx * 1.1},-80 ${xx * 1.15},-10`), 2, 'rgba(120,130,150,.35)'); }
  });
}
function shotTitle(t, t0, lines, t1) { titleBlock(t, t0, lines, t1 != null ? { t1 } : {}); }

const SHOTS2 = [
  // 0 · Portada: escudo rasguñado bajo chispas
  { t0: 0, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: 20, px1: -20 });
    bgFill(rg(540, 1000, 60, 1300, [[0, '#2a1608'], [0.5, '#0c0807'], [1, '#020202']]));
    for (let i = 0; i < 4; i++) smokeLayer(t, i, 120 + i * 280, 1100 + (i % 2) * 400, 1.8, 0.18, null, 30);
    withT(540, 1080, 1, -0.1 + 0.05 * Math.sin(t * 0.6), () => { ctx.scale(1, 0.97); shield(470, { t, seed: 77, nScr: 120, sweep: (t * 0.25) % 1.3 - 0.15, rim: 'rgba(255,160,80,.8)' }); });
    grindSparks(t, 880, 1380, -2.4, 11); grindSparks(t + 0.27, 230, 820, -0.6, 23);
    embers(t, 70, 5);
  }, text(t) { shotTitle(t, 0.25, [{ txt: 'PARTE 2 / 2', px: 58, kicker: '#d61a2b', sp: 6 }, { txt: 'LA VERDAD', px: 132 }, { txt: 'DE SHIELD', px: 132, fill: GOLD }]); } },
  // 1 · Plano cerrado de los ojos del Capitán
  { t0: 4.6, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: -30, px1: 30, fy: 1000 });
    bgFill('#0a0a14');
    withT(540, 1000 + 18 * 5.4, 5.4, 0.02, () => capClassicHead({ turn: 0.08, lookX: -0.15 + 0.25 * Math.sin(u * 0.9), lookY: -0.1, rim: 'rgba(255,150,70,.9)', face: { open: 1.12, anger: -0.6, browUp: 6 } }));
    glow(290, 1000, 150, 'rgba(255,170,90,.3)'); glow(790, 1000, 150, 'rgba(255,170,90,.3)');
    embers(t, 40, 8);
  }, text(t) { shotTitle(t, 0.25, [{ txt: 'PARTE 2 / 2', px: 58, kicker: '#d61a2b', sp: 6 }, { txt: 'LA VERDAD', px: 132 }, { txt: 'DE SHIELD', px: 132, fill: GOLD }]); } },
  // 2 · Búnker oscuro con monitores encendiéndose
  { t0: 7.6, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: 60, px1: -60 });
    bgFill(lg(0, 0, 0, H, [[0, '#050806'], [0.6, '#0b120c'], [1, '#030403']]));
    for (let i = 0; i < 8; i++) ink(P(`M ${-200 + i * 220},-200 L ${-200 + i * 220},2200`), 6, 'rgba(0,0,0,.6)');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const idx = r * 3 + c; crtMonitor(210 + c * 330, 560 + r * 300, 250, 200, t, { on: t > 8.0 + idx * 0.22 ? 1 : 0, face: idx === 4 && t > 10.2 }); }
    // polvo en la luz verde
    const rr = rng(31); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const x = (rr() * W + t * 12 * (rr() - 0.5) * 4 + W) % W, y = (rr() * H + t * 15) % H; ctx.fillStyle = `rgba(150,255,150,${0.15 + rr() * 0.3})`; ctx.fillRect(x, y, 3, 3); } ctx.restore();
    silhouettePerson(330, 1660, 1.35, '#050605', 'rgba(90,255,110,.7)');
    silhouettePerson(760, 1700, 1.25, '#050605', 'rgba(90,255,110,.7)', true);
  }, text(t) { shotTitle(t, 7.95, [{ txt: 'LA USB DE FURY', px: 54, kicker: '#1d7a2b', sp: 4 }, { txt: 'EL BÚNKER', px: 124 }, { txt: 'SECRETO', px: 124, fill: '#7dff8a' }]); } },
  // 3 · Rostro digital de Arnim Zola
  { t0: 11.8, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, py0: 30, py1: -30 });
    bgFill('#030503');
    crtMonitor(-260, 980, 420, 760, t, { on: 1 }); crtMonitor(1340, 980, 420, 760, t + 1, { on: 1 });
    const st = t > 15.2 && t < 16 ? 1 : 0.15 + 0.15 * Math.sin(t * 5);
    crtMonitor(540, 980, 820, 1040, t, { on: 1, face: true, static: st });
  }, text(t) { shotTitle(t, 12.1, [{ txt: 'ARNIM ZOLA', px: 56, kicker: '#1d7a2b', sp: 6 }, { txt: 'LA MENTE', px: 124 }, { txt: 'DIGITAL', px: 124, fill: '#7dff8a' }]); } },
  // 4 · El parásito dentro del emblema
  { t0: 16.0, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: -25, px1: 25 });
    bgFill(rg(540, 1000, 50, 1300, [[0, '#2a0406'], [1, '#030102']]));
    for (let i = 0; i < 4; i++) smokeLayer(t, i, 150 + i * 260, 1000 + (i % 2) * 300, 1.8, 0.12, null, 20);
    withT(540, 1020, 1, Math.sin(t * 0.4) * 0.04, () => eagleEmblem(400, { t, tentacles: easeOut(u / 4.4) }));
    embers(t, 50, 12, '255,40,40');
  }, text(t) { shotTitle(t, 16.35, [{ txt: 'HYDRA', px: 170, fill: ALERT }, { txt: '70 AÑOS DENTRO DE SHIELD', px: 50, kicker: '#111', sp: 3 }]); } },
  // 5 · Los 3 Helicarriers apuntando sobre el mapa
  { t0: 20.7, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, py0: -40, py1: 40 });
    bgFill('#03101e');
    // mapa de la ciudad
    ctx.save(); ctx.globalAlpha = 0.9;
    for (let i = -10; i < 30; i++) { ink(P(`M ${-300 + i * 70},-300 L ${-300 + i * 70 + 300},2300`), 2, 'rgba(70,160,255,.25)'); ink(P(`M -300,${-300 + i * 90} L 1400,${-300 + i * 90 - 150}`), 2, 'rgba(70,160,255,.25)'); }
    ink(P('M -300,1300 C 200,1100 400,1600 800,1400 C 1000,1300 1200,1500 1400,1450'), 60, 'rgba(30,90,170,.5)');
    ctx.restore();
    // barrido de radar
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ra = t * 1.4; ctx.translate(540, 1300);
    ctx.fillStyle = 'rgba(60,255,140,.13)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1400, ra, ra + 0.35); ctx.fill();
    for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.arc(0, 0, k * 260, 0, 7); ctx.strokeStyle = 'rgba(60,255,140,.15)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
    // objetivos y láseres
    const tg = rng(66); const targets = Array.from({ length: 14 }, (_, i) => [80 + tg() * 920, 900 + tg() * 900, 21.0 + i * 0.25]);
    const ships = [[230, 560, 0.42], [560, 470, 0.55], [880, 590, 0.42]];
    ships.forEach(([x, y, s], k) => helicarrier(x, y + Math.sin(t + k) * 8, s, t + k, 0.25, k + 2));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    targets.forEach(([x, y, a0], i) => { if (t < a0) return; const a = clamp((t - a0) / 0.3); const [sx, sy] = ships[i % 3];
      ctx.strokeStyle = `rgba(255,30,30,${0.8 * a})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx, sy + 30); ctx.lineTo(x, y); ctx.stroke();
      const rr = 26 + 10 * Math.sin(t * 6 + i); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - rr * 1.6, y); ctx.lineTo(x + rr * 1.6, y); ctx.moveTo(x, y - rr * 1.6); ctx.lineTo(x, y + rr * 1.6); ctx.stroke(); glow(x, y, 50, `rgba(255,30,30,${a})`); });
    ctx.restore();
  }, text(t) { shotTitle(t, 21.0, [{ txt: '3 HELICARRIERS', px: 56, kicker: '#d61a2b', sp: 5 }, { txt: 'MILLONES', px: 124 }, { txt: 'EN LA MIRA', px: 124, fill: ALERT }]); } },
  // 6 · Batalla en la autopista
  { t0: 25.4, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: 40, px1: -40 });
    bgFill(lg(0, 0, 0, H, [[0, '#0d0a0a'], [0.45, '#3a1c0e'], [1, '#120a06']]));
    glow(540, 900, 900, 'rgba(255,120,40,.35)');
    // carretera en perspectiva
    const road = P('M 470,880 L 610,880 L 1500,2100 L -420,2100 Z'); fillP(road, lg(0, 880, 0, 1920, [[0, '#2a2622'], [1, '#0b0a09']])); ink(road, 5);
    for (let k = 0; k < 9; k++) { const z = ((k / 9 + t * 0.55) % 1); const y0 = 880 + z * z * 1100, y1 = 880 + (z + 0.05) ** 2 * 1100; const w0 = 3 + z * 22; fillP(P(`M ${540 - w0},${y0} L ${540 + w0},${y0} L ${540 + w0 * 1.15},${y1} L ${540 - w0 * 1.15},${y1} Z`), '#e8d27a'); }
    // autos en llamas
    [[160, 1180, 1.0], [930, 1100, 0.8]].forEach(([x, y, s], i) => { withT(x, y, s, i ? 0.15 : -0.2, () => { shape('M -200,0 L -150,-80 L 120,-90 L 200,-10 L 210,70 L -210,70 Z', '#0d0d0f', 6); circle(-120, 72, 40, '#050505', 5); circle(130, 72, 40, '#050505', 5); }); explosion(x, y - 60 * s, 220 * s, ((t * 0.7 + i * 0.4) % 1) * 0.6 + 0.2, 3 + i); });
    for (let i = 0; i < 5; i++) smokeLayer(t, i, 100 + i * 240, 820 + (i % 2) * 300, 1.8, 0.26, null, 40);
    // Soldado del Invierno (con máscara) avanzando
    const s = lerp(0.82, 0.95, easeInOut(u / d));
    ctx.save(); ctx.translate(540, 1150); ctx.scale(s, s); ctx.translate(-540, -1150);
    withT(540, 1060, 1.05, 0, () => buckyBody({ lightDir: -1 }));
    withT(540 + 270 * 1.05, 1060 + 80, 1, -0.08, () => { const a = metalArmSeg('M -70,0 L 70,0 L 56,560 L -56,560 Z'); ink(a, 6); for (let i = 1; i < 7; i++) ink(P(`M -66,${i * 80} L 66,${i * 80}`), 4, 'rgba(10,12,16,.8)'); });
    redStar(540 + 270 * 1.05, 1180, 40, 1, t);
    withT(540, 820, 1.05, 0, () => buckyHead({ t, lightDir: -1 }));
    ctx.restore();
    grindSparks(t, 900, 1720, -2.0, 5);
    embers(t, 80, 14);
  }, text(t) { shotTitle(t, 25.7, [{ txt: 'EMBOSCADA', px: 130 }, { txt: 'EN LA AUTOPISTA', px: 76, fill: GOLD }]); } },
  // 7 · Cae la máscara: el rostro de Bucky
  { t0: 30.9, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, py0: 20, py1: -20, fy: 900 });
    bgFill(lg(0, 0, 0, H, [[0, '#120b08'], [1, '#2e140a']]));
    glow(540, 1500, 900, 'rgba(255,110,40,.35)');
    for (let i = 0; i < 4; i++) smokeLayer(t, i, 120 + i * 270, 1300, 1.8, 0.2, null, 30);
    withT(540, 1330, 1.7, 0, () => buckyBody({ lightDir: -1 }));
    redStar(540 + 245 * 1.7, 1330 + 120, 52, 1, t);
    withT(540, 1330 + 230, 1.5, 0.1, () => { const a = metalArmSeg('M 230,0 L 330,0 L 320,500 L 220,500 Z'); ink(a, 6); });
    const fallen = t > MASK_FALL;
    withT(540, 930, 1.95, 0, () => fallen ? buckyUnmasked({ t, lightDir: -1, rim: 'rgba(255,150,70,.95)' }) : buckyHead({ t, lightDir: -1 }));
    if (fallen) { const k = (t - MASK_FALL); buckyMask(540 - k * 260, 930 + 1.95 * 90 + k * k * 1300, 1.95, -k * 2.2); }
    embers(t, 60, 19);
  }, text(t) {
    if (t < 33.9) shotTitle(t, 31.1, [{ txt: 'CAE LA', px: 124 }, { txt: 'MÁSCARA', px: 124, fill: GOLD }], 33.9);
    else shotTitle(t, 34.0, [{ txt: 'EL ASESINO ES', px: 56, kicker: '#d61a2b', sp: 5 }, { txt: 'BUCKY', px: 140, fill: ALERT }, { txt: 'BARNES', px: 140 }]);
  } },
  // 8 · Steve (traje clásico) en shock
  { t0: 36.4, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: -30, px1: 30, fy: 1000 });
    bgFill(lg(0, 0, 0, H, [[0, '#1a120c'], [1, '#050302']]));
    for (let i = 0; i < 4; i++) smokeLayer(t, i, 150 + i * 260, 900 + (i % 2) * 400, 1.8, 0.2, null, 30);
    withT(540, 1290, 1.45, 0, () => capClassicTorso({ lightDir: 1 }));
    withT(540, 950, 1.5, 0.03 * Math.sin(u * 1.4), () => capClassicHead({ turn: -0.12, lookX: 0.1, lookY: 0.1, lightDir: 1, rim: 'rgba(255,170,90,.95)', face: { open: 1.15, anger: -0.85, browUp: 10, mouthOpen: 14 } }));
    // destello sepia del recuerdo
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,${215 + 20 * Math.sin(u * 2)},170,1)`; ctx.fillRect(0, 0, W, H); ctx.restore();
    const rs = rng(Math.floor(t * 12)); for (let i = 0; i < 6; i++) { const x = rs() * W; line(x, 0, x + rs() * 20 - 10, H, 1.5, 'rgba(255,240,210,.18)'); }
    embers(t, 40, 21);
  }, text(t) { shotTitle(t, 36.6, [{ txt: 'SU MEJOR', px: 124 }, { txt: 'AMIGO', px: 124, fill: GOLD }]); } },
  // 9 · Memoria borrada (Bucky atormentado)
  { t0: 39.3, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: 25, px1: -25, fy: 900 });
    bgFill(rg(540, 900, 40, 1200, [[0, '#0c1a2e'], [1, '#020308']]));
    withT(540, 1330, 1.7, 0, () => buckyBody({ lightDir: 1, rim: 'rgba(120,200,255,.7)' }));
    withT(540, 930, 1.95, 0.04 * Math.sin(u * 1.1), () => buckyUnmasked({ t, lightDir: 1, rim: 'rgba(130,210,255,.95)', lookX: 0.25 * Math.sin(u * 0.8), lookY: 0.45 }));
    if (Math.sin(t * 9) > 0.1 || (t > 41.8 && t < 43)) lightning(540, 760, 520, t, 7);
    // fallo digital (cortes RGB)
    if (Math.sin(t * 5.3) > 0.75) { const r = rng(Math.floor(t * 20)); for (let i = 0; i < 5; i++) { const y = r() * H, h = 20 + r() * 80, dx = (r() - 0.5) * 60; ctx.drawImage(cv, 0, y, W, h, dx, y, W, h); } }
    glow(540, 760, 700, `rgba(90,170,255,${0.15 + 0.1 * Math.sin(t * 13)})`);
  }, text(t) { shotTitle(t, 39.5, [{ txt: 'MEMORIA', px: 128 }, { txt: 'BORRADA', px: 128, fill: '#6fd0ff' }]); } },
  // 10 · Falcon desplegando sus alas entre explosiones
  { t0: 43.1, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, py0: 30, py1: -30 });
    bgFill(lg(0, 0, 0, H, [[0, '#1b0c12'], [0.5, '#6a2410'], [1, '#2a0c06']]));
    for (let i = 0; i < 5; i++) smokeLayer(t, i, 100 + i * 240, 600 + (i % 3) * 400, 1.9, 0.22, null, 40);
    helicarrier(820, 520, 0.4, t, 0.2, 4); explosion(820, 520, 260, (t * 0.6) % 1, 9);
    [[160, 1500, 0], [900, 1450, 0.33], [300, 700, 0.66]].forEach(([x, y, ph], i) => explosion(x, y, 300, (t * 0.5 + ph) % 1, 20 + i));
    // líneas de velocidad
    const r = rng(8); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = r() * W, y = ((r() * H + t * 2400) % (H + 400)) - 200; line(x, y, x, y + 160, 2, 'rgba(255,230,200,.25)'); } ctx.restore();
    withT(540, 820 + Math.sin(t * 2.3) * 14, 1.0, Math.sin(t * 1.3) * 0.04, () => falcon({ t, spread: lerp(0.55, 1, easeOut(u / 1.2)) }));
    embers(t, 60, 31);
  }, text(t) { shotTitle(t, 43.3, [{ txt: 'SAM WILSON', px: 56, kicker: '#d61a2b', sp: 6 }, { txt: 'FALCON', px: 150, fill: '#ff4a3d' }]); } },
  // 11 · Capitán (traje clásico) lanzando su escudo
  { t0: 45.7, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: -30, px1: 30 });
    bgFill(lg(0, 0, 0, H, [[0, '#0b1424'], [0.6, '#3a1a14'], [1, '#100806']]));
    for (let i = 0; i < 4; i++) smokeLayer(t, i, 120 + i * 270, 800 + (i % 2) * 400, 1.8, 0.2, null, 40);
    explosion(900, 520, 360, (t * 0.5 + 0.2) % 1, 41);
    withT(380, 1280, 0.9, -0.08, () => capClassicTorso({ lightDir: 1 }));
    reachArm(380 + 220, 1330, 760, 1500, 70, 95, CLASSIC.navyL, CLASSIC.navyD); glove(800, 1520, 1.7, 0.4, '#5a3418');
    withT(380, 1050, 0.92, -0.08, () => capClassicHead({ turn: 0.35, lookX: 0.7, lookY: 0.3, lightDir: 1, anger: 1.1, face: { mouthOpen: 10 } }));
    // escudo volando hacia la cámara
    const k = clamp((t - THROW) / (d - (THROW - 45.7))); const sc = lerp(0.35, 1.6, k * k);
    const sx = lerp(780, 560, k), sy = lerp(1350, 980, k);
    for (let g = 3; g > 0; g--) { ctx.save(); ctx.globalAlpha = 0.12 * g; withT(sx - g * 40, sy + g * 30, sc * (1 - g * 0.08), 0, () => { ctx.scale(1, 0.75); shield(300, { t, scratches: false }); }); ctx.restore(); }
    if (t > THROW) withT(sx, sy, sc, t * 9, () => { ctx.scale(1, 0.75 + 0.25 * k); shield(300, { t, seed: 5, nScr: 50, rim: 'rgba(255,170,90,.85)' }); });
    embers(t, 50, 33);
  }, text(t) { shotTitle(t, 45.9, [{ txt: 'GOLPE', px: 124 }, { txt: 'DESDE ADENTRO', px: 96, fill: GOLD }]); } },
  // 12 · Los Helicarriers chocan en llamas; el emblema se agrieta y cae
  { t0: 48.2, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, py0: -20, py1: 20 });
    bgFill(lg(0, 0, 0, H, [[0, '#200a08'], [0.5, '#7a2a0c'], [1, '#1a0704']]));
    for (let i = 0; i < 5; i++) smokeLayer(t, i, 100 + i * 240, 500 + (i % 3) * 300, 2, 0.3, null, 40);
    const c = easeInOut(clamp(u / 1.6));
    withT(lerp(-40, 260, c), lerp(820, 880, c), 1, 0.22, () => helicarrier(0, 0, 0.85, t, 0.2, 1));
    withT(lerp(1120, 820, c), lerp(700, 790, c), 1, -0.25, () => helicarrier(0, 0, 0.85, t + 1, 0.2, 2));
    explosion(540, 830, 520, clamp((t - 49.0) / 1.5), 71); explosion(400, 900, 300, clamp((t - 49.4) / 1.3), 72); explosion(700, 760, 340, clamp((t - 48.6) / 1.4), 73);
    // escombros cayendo
    const r = rng(12); for (let i = 0; i < 30; i++) { const x = 200 + r() * 700, y = 800 + ((t - 48.2) * (300 + r() * 500)) + r() * 200; shape(`M ${x},${y} l ${10 + r() * 20},${-6} l ${6},${14 + r() * 10} l ${-18},${6} Z`, '#1a1210', 2); }
    withT(540, 1250, 1, 0, () => eagleEmblem(300, { t, crack: clamp((t - 48.3) / 0.8), split: clamp((t - BEATS2[6]) / 1.4) }));
    embers(t, 90, 37);
  }, text(t) { shotTitle(t, 48.35, [{ txt: 'LA CAÍDA', px: 128 }, { txt: 'DE SHIELD', px: 128, fill: ALERT }]); } },
  // 13 · Bucky salva a Steve bajo el agua
  { t0: 50.6, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: 20, px1: -20 });
    bgFill(lg(0, 0, 0, H, [[0, '#2c7f8c'], [0.4, '#0d3a4c'], [1, '#020c14']]));
    // rayos de luz desde la superficie
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const x = 80 + i * 160 + Math.sin(t * 0.7 + i) * 50; ctx.fillStyle = lg(x, 0, x + 120, 1500, [[0, 'rgba(180,255,255,.2)'], [1, 'rgba(180,255,255,0)']]); ctx.beginPath(); ctx.moveTo(x - 30, -100); ctx.lineTo(x + 30, -100); ctx.lineTo(x + 260, 1700); ctx.lineTo(x + 80, 1700); ctx.fill(); }
    ctx.restore();
    const sink = (t - 50.6) * 30, pull = clamp((t - SAVE) / 2.5);
    withT(470, 1180 + sink - pull * 260, 1.0, -0.35 + pull * 0.15, () => { capClassicTorso({ lightDir: 1, rim: 'rgba(150,255,255,.6)' }); });
    withT(470 - 0.35 * 240, 930 + sink - pull * 260, 1.0, -0.35 + pull * 0.15, () => capClassicHead({ turn: -0.1, lightDir: 1, rim: 'rgba(150,255,255,.8)', anger: -0.2, face: { open: 0.08 } }));
    // brazo metálico que baja desde arriba y lo sujeta
    const ex = lerp(1300, 560, easeOut(clamp((t - 50.9) / 0.6))), ey = lerp(-300, 1050 + sink - pull * 260, easeOut(clamp((t - 50.9) / 0.6)));
    reachArm(1200, -200, ex, ey, 95, 70, '#e6ebf0', '#4a525e');
    for (let q = 1; q < 6; q++) { const qx = lerp(1200, ex, q / 6), qy = lerp(-200, ey, q / 6); const a = Math.atan2(ey + 200, ex - 1200) + Math.PI / 2; line(qx - Math.cos(a) * 85, qy - Math.sin(a) * 85, qx + Math.cos(a) * 85, qy + Math.sin(a) * 85, 4, 'rgba(10,12,16,.8)'); }
    withT(ex, ey, 1.4, 2.4, () => { const p = P('M -46,-30 C -30,-60 30,-62 50,-34 L 58,40 C 40,64 -30,66 -50,40 Z'); fillP(p, lg(-50, -60, 50, 60, [[0, '#f1f4f8'], [1, '#2c3239']])); ink(p, 5); });
    redStar(1080, 120, 44, 0.9, t);
    bubbles(t, 60, 4);
    ctx.fillStyle = 'rgba(0,40,60,.18)'; ctx.fillRect(0, 0, W, H);
  }, text(t) { shotTitle(t, 50.8, [{ txt: 'BUCKY', px: 140, fill: '#7fe8ff' }, { txt: 'LO SALVA', px: 124 }]); } },
  // 14 · Bucky se aleja en la niebla
  { t0: 54.6, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: -40, px1: 40 });
    bgFill(lg(0, 0, 0, H, [[0, '#1a2430'], [0.6, '#3a4a58'], [1, '#121820']]));
    for (let i = 0; i < 9; i++) { const x = -100 + i * 150, h = 400 + (i * 97 % 300); shape(`M ${x},1250 L ${x + 60},${1250 - h} L ${x + 120},1250 Z`, 'rgba(20,28,36,.8)', 0); }
    shape('M -300,1250 C 300,1210 800,1280 1400,1230 L 1400,2200 L -300,2200 Z', '#141a20', 5);
    ink(P('M -300,1500 C 300,1460 800,1530 1400,1480'), 20, 'rgba(120,150,170,.25)');
    for (let i = 0; i < 4; i++) smokeLayer(t, i, 100 + i * 290, 1150, 2.2, 0.35, null, 40);
    const k = u / d; buckyBack(540, lerp(980, 900, k), lerp(1.0, 0.72, k), t);
    glow(540 - 215 * lerp(1.0, 0.72, k), lerp(980, 900, k) + 60, 50, 'rgba(255,40,40,.45)');
    for (let i = 0; i < 3; i++) smokeLayer(t, i + 1, 200 + i * 340, 1500, 2.4, 0.4, null, 50);
    rain(t, { n: 80, seed: 44, speed: 900, len: 30, alpha: 0.18, lw: 1.2 });
  }, text(t) { shotTitle(t, 54.8, [{ txt: 'RUMBO A LOS', px: 84 }, { txt: 'THUNDERBOLTS', px: 124, fill: GOLD }]); } },
  // 15 · Silueta en la niebla + pregunta
  { t0: 60.6, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, py0: 30, py1: -30 });
    bgFill(lg(0, 0, 0, H, [[0, '#121a24'], [0.6, '#2a3644'], [1, '#0b0f14']]));
    shape('M -300,1320 C 300,1290 800,1350 1400,1300 L 1400,2200 L -300,2200 Z', '#10151b', 5);
    buckyBack(560, 1060, 0.55, t, 0.6);
    for (let i = 0; i < 5; i++) smokeLayer(t, i, 80 + i * 240, 1200 + (i % 2) * 250, 2.3, 0.33, null, 50);
    // escudo abandonado en el lodo
    withT(270, 1640, 1, 0.2, () => { ctx.scale(1, 0.45); shield(300, { t, seed: 3, nScr: 80, rim: 'rgba(160,200,255,.6)' }); });
    rain(t, { n: 80, seed: 45, speed: 900, len: 30, alpha: 0.18, lw: 1.2 });
  }, text(t) { shotTitle(t, 60.8, [{ txt: '¿QUÉ PELÍCULA', px: 118 }, { txt: 'RESUMIMOS AHORA?', px: 118, fill: GOLD }]); } },
  // 16 · Tarjeta final: COMENTA
  { t0: 65.0, draw(t, u, d) {
    cam(u, d, { z0: 1.0, z1: 1.12, px0: 30, px1: -30 });
    bgFill(rg(540, 1000, 50, 1300, [[0, '#2a3644'], [1, '#05070a']]));
    buckyBack(540, 1120 - u * 10, 0.9 - u * 0.03, t, 0.5);
    redStar(540 - 215 * (0.9 - u * 0.03), 1180 - u * 10, 26, 1, t);
    for (let i = 0; i < 5; i++) smokeLayer(t, i, 80 + i * 240, 1350, 2.4, 0.4, null, 50);
    embers(t, 40, 51, '200,220,255', -1);
  }, text(t) {
    shotTitle(t, 60.8, [{ txt: '¿QUÉ PELÍCULA', px: 118 }, { txt: 'RESUMIMOS AHORA?', px: 118, fill: GOLD }]);
    if (t >= CTA) { const k = backOut((t - CTA) / 0.4), p = 1 + 0.05 * Math.sin((t - CTA) * 6);
      ctx.save(); ctx.translate(540, SUB_Y); ctx.scale(k * p, k * p); outlinedText('COMENTA', -80, 0, 128, '#ffffff', { stroke: 16 });
      ctx.font = `110px "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👇', 350, 6 + 14 * Math.sin((t - CTA) * 7)); ctx.restore(); }
  } },
];

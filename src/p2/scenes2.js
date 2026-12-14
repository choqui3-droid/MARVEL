// ===== Parte 2: escenas (coordenadas del panel 0..770 x 0..620) =====
const PW = PANEL.w, PH = PANEL.h;
let EV = {}, BEATS = [];

function camLayer(c, f, fn) {
  ctx.save();
  const z = 1 + (c.z - 1) * f;
  ctx.translate(PW / 2 + c.x * f + c.sx, PH / 2 + c.y * f + c.sy);
  ctx.scale(z, z); ctx.rotate(c.r * f);
  ctx.translate(-PW / 2, -PH / 2);
  fn(); ctx.restore();
}
// Cámara suave: encuadre por subescena + zoom progresivo + paneo lento
function beatIdx(si, T) { const b = BEATS[si]; let k = 0; for (let i = 0; i < b.length; i++) if (T >= b[i].t) k = i; return k; }
function cam(si, T) {
  const b = BEATS[si], k = beatIdx(si, T), fr = b[k], t1 = k + 1 < b.length ? b[k + 1].t : SCENE_END(si);
  const p = ease((T - fr.t) / Math.max(0.5, t1 - fr.t));
  return { z: fr.z * (1 + 0.06 * p), x: fr.x + (fr.px || 0) * p, y: fr.y + (fr.py || 0) * p, r: 0, sx: 0, sy: 0, k };
}
function softShake(c, T, t0, amp, dur = 0.5) { const q = clamp(1 - (T - t0) / dur); if (T >= t0 && q > 0) { c.sx += Math.sin(T * 60) * amp * q * q; c.sy += Math.cos(T * 53) * amp * q * q; } }

const STARS = (() => { const R = mulberry(42); return Array.from({ length: 220 }, () => [R() * 1100 - 165, R() * 900 - 140, R() * 2 + 0.4, R()]); })();
function stars(T, col = '#fff') { for (const [x, y, r, p] of STARS) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(T * 1.2 + p * 9); circle(x, y, r, col); } ctx.globalAlpha = 1; }
function nebula(x, y, r, col, a = 0.5) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; }
function bgFill(c1, c2) { const g = ctx.createLinearGradient(0, -200, 0, PH + 200); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, PW + 600, PH + 600); }
function motes(T, col, seed, n = 30, a = 0.7) {
  const R = mulberry(seed); ctx.save(); glow(col, 10);
  for (let i = 0; i < n; i++) { const x = R() * PW + Math.sin(T * 0.8 + i) * 14, sp = 15 + R() * 30, y = PH + 40 - ((T * sp + R() * 900) % (PH + 80)); ctx.globalAlpha = a * (0.4 + 0.6 * R()); circle(x, y, 1.5 + R() * 2.5, col); }
  ctx.restore();
}
function caption(s, x, y, bg, fg = INK, size = 34, rot = -0.02, k = 1) {
  const w = measure(s, size) + 34;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(-w / 2, -size * 0.65, w, size * 1.3); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctext(s, x, y + 2, { size, fill: fg, lw: 0, rot, scale: k });
}
function portal(x, y, r, T, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, '#9fd8ff'); g.addColorStop(0.7, '#2a3fb0'); g.addColorStop(1, 'rgba(20,10,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  glow('#7fc8ff', 30); ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.8)' : 'rgba(120,190,255,0.85)'; ctx.lineWidth = 6 - i * 0.6; ctx.beginPath(); ctx.arc(0, 0, r * (0.95 - i * 0.1), T * (0.6 + i * 0.15) + i, T * (0.6 + i * 0.15) + i + Math.PI * 1.2); ctx.stroke(); }
  noGlow(); ctx.lineWidth = 8; ctx.strokeStyle = '#e8f4ff'; circle(0, 0, r, null, 8, '#dff0ff'); circle(0, 0, r + 6, null, 4, INK);
  ctx.restore();
}
function sparksArc(T, cx, cy, n, seed, col = '#7dffc4', spread = 260) {
  const R = mulberry(seed); ctx.save(); glow(col, 12); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const ph = (T * (0.4 + R() * 0.5) + R()) % 1, a = R() * Math.PI * 2, d = ph * spread * (0.4 + R() * 0.6); ctx.globalAlpha = (1 - ph) * 0.9; circle(cx + Math.cos(a + ph) * d, cy + Math.sin(a + ph) * d * 0.7 - ph * 60, 2 + R() * 2.5, col); }
  ctx.restore();
}

// ---------- Escena 1: portada EL NUEVO VILLANO ----------
function scene1(lt, d, T) {
  const c = cam(0, T);
  camLayer(c, 0.3, () => {
    bgFill('#03140c', '#0a2a1a'); stars(T, '#bfffd9');
    // destello de energía esmeralda (respira suavemente)
    const f = 0.55 + 0.25 * Math.sin(T * 1.6) + 0.6 * Math.max(0, 1 - Math.abs(T - 0.35) / 0.5);
    nebula(385, 380, 460, 'rgba(0,255,136,0.75)', clamp(f * 0.6));
    speedLines(385, 380, 80, 900, 60, 'rgba(120,255,190,0.12)', 3, 1, T * 0.3);
  });
  camLayer(c, 0.75, () => {
    ctx.save(); ctx.translate(385, 470); ctx.scale(0.72, 0.72);
    silhouette(() => drawDoom(T, { eyes: 0 }), GRN, 40);
    ctx.save(); ctx.globalAlpha = smooth(0.8, 1.6, T); glow(GRN, 30); fillP('M -70 -40 L -20 -34 L -22 -20 L -66 -26 Z', '#c8ffe0'); fillP('M 70 -40 L 20 -34 L 22 -20 L 66 -26 Z', '#c8ffe0'); ctx.restore();
    ctx.restore();
  });
  camLayer(c, 1.0, () => {
    const k1 = easeOutBack((T - 0.3) / 0.45), k2 = easeOutBack((T - 0.65) / 0.5);
    ctext('EL NUEVO', 385, 88, { size: 76, fill: '#ffffff', scale: k1, rot: -0.04, lw: 12, shadow: '#0b6b3a', sdx: 5, sdy: 6 });
    ctext('VILLANO', 385, 188, { size: 150, fill: GRN, scale: k2, rot: -0.04, lw: 16, shadow: '#05351d', sdx: 8, sdy: 10, ls: 3 });
    // sello verde PARTE 2 / 3
    if (T > EV.parte2) {
      const ks = clamp((T - EV.parte2) / 0.22), sc = lerp(2.2, 1, easeOut(ks));
      ctx.save(); ctx.translate(590, 520); ctx.rotate(-0.18); ctx.scale(sc, sc); ctx.globalAlpha = clamp(ks * 1.5);
      ctx.fillStyle = 'rgba(6,140,72,0.94)'; ctx.strokeStyle = '#d8ffe9'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-140, -54, 280, 108, 14); ctx.fill(); ctx.setLineDash([12, 6]); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(-148, -62, 296, 124, 18); ctx.stroke();
      ctext('PARTE 2 / 3', 0, 4, { size: 70, fill: '#fff', lw: 8 });
      ctx.restore();
    }
    if (T > EV.regreso - 0.2) {
      const k = easeOutBack((T - EV.regreso + 0.2) / 0.4);
      ctx.save(); ctx.translate(lerp(-520, 0, k), 0);
      caption('EL REGRESO QUE ROMPIÓ EL INTERNET', 230, 318, YEL, INK, 30, -0.02);
      ctx.restore();
    }
  });
}

// ---------- Escena 2: Los 4 Fantásticos ----------
function team(T, g, flame, s = 0.52, dy = 0) {
  const R = [['johnny', 488, 292], ['reed', 296, 286]];
  ctx.save(); ctx.translate(150, 318 + dy); ctx.scale(s * 0.96, s * 0.96); drawFF(T, { kind: 'sue', glow: g }); ctx.restore();
  for (const [k, x, y] of R) { ctx.save(); ctx.translate(x, y + dy + Math.sin(T * 1.3 + x) * 2); ctx.scale(s, s); drawFF(T, { kind: k, glow: g, flame }); ctx.restore(); }
  ctx.save(); ctx.translate(646, 300 + dy); ctx.scale(s * 0.95, s * 0.95); drawThing(T, { glow: g }); ctx.restore();
}
function retroCity(T) {
  const g = ctx.createLinearGradient(0, -100, 0, PH); g.addColorStop(0, '#2a1a5e'); g.addColorStop(0.55, '#e0703a'); g.addColorStop(1, '#f6c56a');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, PW + 600, PH + 600);
  circle(560, 170, 70, '#ffe7a8'); circle(560, 170, 70, null, 4);
  // torres "googie", platillos y cohete
  const twr = [[60, 260, 60], [170, 180, 40], [300, 230, 70], [450, 150, 46], [620, 220, 64], [720, 170, 40]];
  for (const [x, top, w] of twr) {
    cel(`M ${x - w / 2} 620 L ${x - w / 4} ${top} L ${x + w / 4} ${top} L ${x + w / 2} 620 Z`, '#2c6f8a', '#174052', '#5fb0c8', { lw: 4 });
    cel(`M ${x - w} ${top + 10} C ${x - w} ${top - 18} ${x + w} ${top - 18} ${x + w} ${top + 10} C ${x + w / 2} ${top + 22} ${x - w / 2} ${top + 22} ${x - w} ${top + 10} Z`, '#f2efe6', '#a9a49a', '#ffffff', { lw: 4 });
    strokeP(`M ${x} ${top - 14} L ${x} ${top - 50}`, INK, 4); circle(x, top - 54, 6, '#ff5a3a', 3);
  }
  strokeP('M -40 420 Q 385 380 820 430', '#e9f2ff', 10); strokeP('M -40 420 Q 385 380 820 430', INK, 3);
  const rx = ((T * 60) % 1100) - 200;
  ctx.save(); ctx.translate(rx, 110 - rx * 0.05); ctx.rotate(-0.25);
  cel('M -40 -12 C -10 -22 40 -12 60 0 C 40 12 -10 22 -40 12 Z', '#d9e2ee', '#8a96a6', '#fff', { lw: 4 }); fillP('M -40 -12 L -60 -26 L -50 0 L -60 26 L -40 12 Z', '#d0352a', 4);
  glow('#ffb347', 20); fillP('M -60 -6 L -95 0 L -60 6 Z', '#ffcf6a'); noGlow(); ctx.restore();
}
function scene2(lt, d, T) {
  const c = cam(1, T), k = c.k;
  const g = smooth(EV.fantasticos - 0.3, EV.fantasticos + 0.4, T);
  if (k === 0) { // el multiverso al borde del colapso
    camLayer(c, 0.3, () => { bgFill('#060818', '#120a2a'); stars(T); nebula(385, 300, 420, 'rgba(90,60,220,0.7)', 0.5); });
    camLayer(c, 0.8, () => {
      const R = mulberry(12);
      for (let i = 0; i < 9; i++) {
        const x = 90 + (i % 3) * 300 + R() * 40 - 20, y = 110 + Math.floor(i / 3) * 200 + R() * 30, r = 55 + R() * 30, cr = smooth(EV.colapso - 1, EV.colapso + 0.5, T);
        const hue = ['#6fc3ff', '#ff7a8a', '#8affc4', '#ffd36b', '#c890ff'][i % 5];
        ctx.save(); glow(hue, 25); circle(x + Math.sin(T + i) * 6, y, r, 'rgba(10,10,30,0.8)', 4, hue); noGlow();
        if (cr > 0) { ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 3; glow('#ff4a3a', 12); ctx.beginPath(); ctx.moveTo(x - r * 0.6 * cr, y - r * 0.3); ctx.lineTo(x - 5, y + 6); ctx.lineTo(x + r * 0.2, y - r * 0.4 * cr); ctx.lineTo(x + r * 0.7 * cr, y + r * 0.3); ctx.stroke(); }
        ctx.restore();
      }
    });
    camLayer(c, 1.0, () => portal(385, 310, lerp(20, 120, smooth(BEATS[1][0].t, BEATS[1][1].t, T)), T, 0.9));
  } else if (k === 1 || k === 3) { // el equipo frente al portal / accidente cósmico
    const acc = k === 3;
    camLayer(c, 0.3, () => {
      bgFill(acc ? '#1a0630' : '#060c26', acc ? '#3a0a2a' : '#0a1838'); stars(T);
      if (acc) { speedLines(385, 240, 60, 900, 80, 'rgba(255,150,80,0.22)', 8, 1, T * 0.4); speedLines(385, 240, 60, 900, 50, 'rgba(180,120,255,0.25)', 9, 1, -T * 0.3); }
    });
    camLayer(c, 0.6, () => portal(385, 230, acc ? 290 : 230, T, 1));
    camLayer(c, 1.0, () => {
      if (acc) { ctx.save(); ctx.translate(385, 300); ctx.rotate(Math.sin(T * 0.8) * 0.03); ctx.translate(-385, -300); }
      team(T, Math.max(g, acc ? 1 : 0), acc ? 1 : 0.0, 0.52, acc ? 10 : 0);
      if (acc) { ctx.restore(); sparksArc(T, 385, 240, 40, 5, '#ffd08a', 360); }
      else motes(T, '#9fd0ff', 4, 26);
    });
  } else { // universo retro-futurista de los años 60
    camLayer(c, 0.3, () => retroCity(T));
    camLayer(c, 1.0, () => {
      ctx.save(); ctx.translate(250, 300); ctx.scale(0.78, 0.78); drawFF(T, { kind: 'reed', glow: 1 }); ctx.restore();
      ctx.save(); ctx.translate(530, 312); ctx.scale(0.74, 0.74); drawFF(T, { kind: 'sue', glow: 1 }); ctx.restore();
      caption('UNIVERSO RETRO · AÑOS 60', 385, 46, '#fff', INK, 30, 0.02, easeOutBack((T - BEATS[1][2].t - 0.3) / 0.4));
    });
  }
}

// ---------- Escena 3: aparición de Doctor Doom ----------
function scene3(lt, d, T) {
  const c = cam(2, T), k = c.k;
  const close = smooth(EV.doom1 - 0.1, EV.doom1 + 0.25, T);
  softShake(c, T, EV.doom1 + 0.2, 7, 0.5);
  camLayer(c, 0.3, () => { bgFill('#020805', '#071a10'); nebula(385, 330, 480, 'rgba(0,150,70,0.8)', 0.35 + 0.15 * Math.sin(T * 1.3)); smoke(T, 8, 3, 'rgba(60,100,75,', 620, 1); });
  camLayer(c, 1.0, () => {
    if (k === 0) {
      ctx.save(); ctx.translate(385, 330); ctx.scale(0.42, 0.42); silhouette(() => drawDoom(T, { eyes: 0 }), GRN, 30); ctx.restore();
      sparksArc(T, 385, 420, 30, 7, '#7dffc4', 300);
    } else {
      const em = ease((T - BEATS[2][1].t) / 1.4), s = lerp(0.78, 0.95, em);
      ctx.save(); ctx.translate(385, lerp(320, 285, em)); ctx.scale(s, s);
      const maskY = lerp(-150, 0, easeOutBack(clamp((T - (EV.doom1 - 0.1)) / 0.35)));
      drawDoom(T, { eyes: smooth(EV.doom1 + 0.2, EV.doom1 + 0.6, T), maskY: T < EV.doom1 - 0.1 ? -150 : maskY });
      ctx.restore();
      sparksArc(T, 385, 320, 46, 9, '#7dffc4', 380);
      if (T > EV.doom1 + 0.15 && T < EV.doom1 + 1.3) { const q = T - EV.doom1 - 0.15; ctext('¡CLANK!', 120, 90, { size: 64, fill: '#d8e2ea', rot: -0.15, scale: easeOutBack(q / 0.2), lw: 10, shadow: '#0b2414', sdx: 4, sdy: 5 }); }
      if (T > EV.villano - 0.1) caption('VICTOR VON DOOM', 385, 566, GRN, INK, 40, -0.02, easeOutBack((T - EV.villano + 0.1) / 0.4));
    }
  });
  camLayer(c, 1.3, () => smoke(T, 5, 11, 'rgba(40,70,55,', 700, 0.9));
}

// ---------- Escena 4: Ciencia vs Magia ----------
function entity(T) { // entidad cósmica colosal
  ctx.save(); ctx.translate(385, 200);
  const p = P('M -260 300 C -300 40 -220 -170 0 -190 C 220 -170 300 40 260 300 Z');
  glow('#b070ff', 50); ctx.fillStyle = '#12052a'; ctx.fill(p); noGlow();
  ctx.save(); ctx.clip(p); const R = mulberry(77); for (let i = 0; i < 90; i++) circle((R() - 0.5) * 560, R() * 500 - 200, R() * 2.5 + 0.5, '#e6d0ff'); nebula(0, 0, 260, 'rgba(160,80,255,0.6)', 0.6); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = '#c99aff'; ctx.stroke(p);
  glow('#fff', 30); fillP('M -120 -40 L -40 -30 L -50 -10 Z', '#fff'); fillP('M 120 -40 L 40 -30 L 50 -10 Z', '#fff'); noGlow();
  ctx.restore();
}
function scene4(lt, d, T) {
  const c = cam(3, T), k = c.k;
  if (k === 0) {
    const sci = 0.55 + 0.45 * smooth(EV.ciencia - 0.2, EV.ciencia + 0.3, T), mag = 0.55 + 0.45 * smooth(EV.magia - 0.2, EV.magia + 0.3, T);
    const left = new Path2D('M -300 -300 L 440 -300 L 330 920 L -300 920 Z');
    ctx.save(); ctx.clip(left);
    camLayer(c, 0.4, () => {
      ctx.fillStyle = '#062452'; ctx.fillRect(-300, -300, PW + 600, PH + 600);
      ctx.strokeStyle = 'rgba(120,200,255,0.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let x = -300; x < 900; x += 32) { ctx.moveTo(x, -300); ctx.lineTo(x, 920); } for (let y = -300; y < 920; y += 32) { ctx.moveTo(-300, y); ctx.lineTo(900, y); } ctx.stroke();
    });
    camLayer(c, 1.0, () => { hologram(215, 300, 0.82, T, sci); });
    ctx.restore();
    ctx.save(); ctx.clip(new Path2D('M 440 -300 L 1100 -300 L 1100 920 L 330 920 Z'));
    camLayer(c, 0.4, () => { bgFill('#020a05', '#062012'); nebula(580, 330, 300, 'rgba(0,255,136,0.6)', 0.3 * mag); });
    camLayer(c, 1.0, () => {
      runeRing(585, 330, 150, T * 0.9, 10, 20, mag);
      doomFist(585, 400, 0.95, T, mag * 0.9);
      runeRing(585, 330, 100, -T * 1.3, 7, 40, mag);
    });
    ctx.restore();
    // canal (gutter) diagonal
    ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(440, -10); ctx.lineTo(330, PH + 10); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    caption('CIENCIA', 140, 42, '#8fdcff', INK, 36, -0.03, easeOutBack((T - EV.ciencia + 0.3) / 0.35));
    caption('MAGIA OSCURA', 610, 42, GRN, INK, 36, 0.03, easeOutBack((T - EV.magia + 0.3) / 0.35));
  } else if (k === 1) { // máscara de acero y armadura verde
    camLayer(c, 0.3, () => { bgFill('#020805', '#0a2214'); nebula(385, 300, 420, 'rgba(0,200,100,0.7)', 0.4); });
    camLayer(c, 1.0, () => {
      ctx.save(); ctx.translate(385, 290); ctx.scale(0.92, 0.92); drawDoom(T, { eyes: 1 }); ctx.restore();
      doomFist(95, 470, 1, T, 0.7); doomFist(675, 470, -1, T, 0.7);
      runeRing(95, 400, 70, T, 6, 60, 0.8); runeRing(675, 400, 70, -T, 6, 70, 0.8);
    });
  } else { // capaz de enfrentar entidades cósmicas
    camLayer(c, 0.3, () => { bgFill('#05020f', '#120428'); stars(T, '#e6d0ff'); });
    camLayer(c, 0.55, () => entity(T));
    camLayer(c, 1.0, () => {
      ctx.save(); ctx.translate(385, 470); ctx.scale(0.58, 0.58); drawDoom(T, { eyes: 1 }); ctx.restore();
      ctx.save(); glow(GRN, 30); ctx.strokeStyle = 'rgba(120,255,190,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(385, 400); ctx.quadraticCurveTo(385 + 40 * Math.sin(T * 3), 300, 385, 230); ctx.stroke(); ctx.restore();
    });
  }
}

// ---------- Escena 5: ¿Variante de Tony Stark? ----------
function splitFace(T, flash) {
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 385 + 300, 1300); ctx.clip();
  bgFill('#2a0608', '#120203'); nebula(200, 300, 300, 'rgba(255,60,40,0.6)', 0.35);
  ctx.translate(385, 270); ctx.scale(0.95, 0.95); drawIronMan(T); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(385, -300, 800, 1300); ctx.clip();
  bgFill('#020805', '#071a10'); nebula(570, 300, 300, 'rgba(0,255,136,0.5)', 0.35);
  ctx.translate(385, 270); ctx.scale(0.95, 0.95); drawDoom(T, { eyes: 1 }); ctx.restore();
  // destello que une ambas mitades
  ctx.save(); glow('#ffffff', 40 * flash);
  const lg = ctx.createLinearGradient(385, -40, 385, PH + 40); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.4, '#ffffff'); lg.addColorStop(0.6, '#ffffff'); lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lg; ctx.fillRect(385 - 4 * flash, -40, 8 * flash, PH + 80);
  nebula(385, 230, 120 * flash, 'rgba(255,255,255,0.9)', 0.7 * flash);
  ctx.restore();
}
function scene5(lt, d, T) {
  const c = cam(4, T), k = c.k;
  if (k === 0) { // el mayor misterio
    camLayer(c, 0.3, () => { bgFill('#030606', '#0b1414'); nebula(385, 260, 300, 'rgba(255,255,255,0.35)', 0.6); });
    camLayer(c, 1.0, () => {
      ctx.save(); ctx.translate(385, 330); ctx.scale(1.15, 1.15); drawDoom(T, { eyes: 0.8 });
      // grieta en la máscara dejando ver rojo y dorado
      ctx.save(); glow('#ff3b2a', 20); ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-20, -150); ctx.lineTo(-6, -110); ctx.lineTo(-24, -80); ctx.lineTo(-4, -60); ctx.stroke(); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      ctx.restore();
      for (const [x, y, s, ph] of [[110, 170, 120, 0], [660, 200, 100, 1.5], [640, 470, 80, 3]]) ctext('?', x, y + Math.sin(T * 1.6 + ph) * 8, { size: s, fill: GRN, lw: 10, shadow: '#05351d', sdx: 5, sdy: 6, rot: 0.1 * Math.sin(T + ph) });
    });
  } else {
    const flash = 0.6 + 0.4 * Math.max(0, 1 - (T - BEATS[4][1].t) / 0.6) + 0.15 * Math.sin(T * 2.2);
    camLayer(c, 1.0, () => splitFace(T, clamp(flash, 0, 1.2)));
    if (k === 2) {
      const q = easeOutBack((T - BEATS[4][2].t - 0.2) / 0.45);
      ctx.save(); ctx.globalAlpha = clamp((T - BEATS[4][2].t - 0.2) / 0.3);
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 500, PW, 100); ctx.restore();
      ctext('¿VARIANTE DE TONY STARK?', 385, 550, { size: 60, fill: YEL, scale: q, lw: 12, shadow: '#5a3a00', sdx: 4, sdy: 5, glow: 'rgba(255,214,10,0.8)', glowBlur: 20 + 8 * Math.sin(T * 2) });
    }
  }
}

// ---------- Escena 6: tarjeta final ----------
function scene6(lt, d, T) {
  const c = cam(5, T), k = c.k;
  camLayer(c, 0.3, () => { bgFill('#05060f', '#0c0f22'); nebula(385, 250, 420, 'rgba(70,90,200,0.6)', 0.35); });
  camLayer(c, 1.0, () => {
    const a1 = 0.25 + 0.75 * smooth(EV.vengadores - 0.2, EV.vengadores + 0.4, T), a2 = 0.25 + 0.75 * smooth(EV.xmen - 0.2, EV.xmen + 0.4, T);
    if (k === 0) { shadowEmblem(245, 215, 110, 'A', '#4aa3ff', a1); shadowEmblem(525, 215, 110, 'X', YEL, a2); }
    else {
      shadowEmblem(150, 150, 70, 'A', '#4aa3ff', 0.9); shadowEmblem(620, 150, 70, 'X', YEL, 0.9);
      ctx.save(); ctx.translate(385, 150); ctx.globalAlpha = smooth(BEATS[5][1].t, BEATS[5][1].t + 0.8, T);
      glow(GRN, 30); fillP('M -70 -40 L -20 -34 L -22 -20 L -66 -26 Z', '#c8ffe0'); fillP('M 70 -40 L 20 -34 L 22 -20 L 66 -26 Z', '#c8ffe0'); ctx.restore();
    }
    // mensaje PARTE 3
    const q = easeOutBack((T - EV.parte3 + 0.1) / 0.45), y = k === 0 ? 470 : 340;
    if (T > EV.parte3 - 0.1) {
      ctx.save(); ctx.translate(385, y); ctx.scale(q, q); ctx.rotate(-0.02);
      ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-300, -62); ctx.lineTo(262, -68); ctx.lineTo(302, 0); ctx.lineTo(262, 66); ctx.lineTo(-300, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctext('PARTE 3:', -16, -28, { size: 44, fill: '#C8102E', lw: 0 });
      ctext('LA BATALLA FINAL ➔', -16, 22, { size: 58, fill: INK, lw: 0 });
      ctx.restore();
    }
    if (k === 1) ctext('CONTINUARÁ...', 385, 520, { size: 72, fill: GRN, rot: -0.03, scale: easeOutBack((T - BEATS[5][1].t - 0.4) / 0.4), lw: 12, shadow: '#000', sdx: 5, sdy: 6 });
  });
}

const SCENES = [
  { fn: scene1, cap: 'EL REGRESO', accent: '#00b862', hl: GRN },
  { fn: scene2, cap: 'LOS 4 FANTÁSTICOS', accent: '#2F6FD8', hl: YEL },
  { fn: scene3, cap: 'VICTOR VON DOOM', accent: '#00b862', hl: GRN },
  { fn: scene4, cap: 'CIENCIA + MAGIA OSCURA', accent: '#00b862', hl: GRN },
  { fn: scene5, cap: 'EL GRAN MISTERIO', accent: '#C8202E', hl: YEL },
  { fn: scene6, cap: 'PRÓXIMAMENTE', accent: '#FFD60A', hl: YEL },
];

// ===== Personajes ilustrados (origen = centro de la cabeza) =====
const SKIN = ['#F0C29E', '#BE8563', '#FFE0C4'];

// Ojo almendrado expresivo con iris brillante
function eye(x, y, w, h, iris, o = {}) {
  const open = o.open ?? 1, look = o.look ?? 0, tilt = o.tilt ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  const hh = h * open;
  const p = new Path2D(); p.moveTo(-w, 0); p.quadraticCurveTo(0, -hh * 1.4, w, 0); p.quadraticCurveTo(0, hh * 1.1, -w, 0); p.closePath();
  ctx.fillStyle = o.white || '#F4F6F8'; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  if (o.glowCol) glow(o.glowCol, o.glowBlur || 18);
  circle(look * w * 0.4, 0, h * 0.75, iris); noGlow();
  circle(look * w * 0.4, 0, h * 0.32, '#08080c');
  circle(look * w * 0.4 - h * 0.25, -h * 0.25, h * 0.2, '#ffffff');
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(p);
  // párpado superior grueso
  ctx.beginPath(); ctx.moveTo(-w - 3, 1); ctx.quadraticCurveTo(0, -hh * 1.45, w + 3, -1); ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}

// ---------------- LOKI ----------------
function drawLoki(t, o = {}) {
  const lit = o.lit ?? 1;           // intensidad de la magia
  const w1 = Math.sin(t * 3.4) * 26, w2 = Math.sin(t * 2.7 + 1.2) * 34, w3 = Math.sin(t * 4.1 + 2) * 20;
  // capa ondeando
  cel(`M -112 105 C -200 190 ${-250 + w1} 360 ${-300 - w2} 600 Q ${-150 + w3} ${560 + w1} 0 610 Q ${150 - w3} ${640 - w1} ${300 + w2} 600 C ${250 - w1} 360 200 190 112 105 Z`,
    '#0F7A43', '#06401F', '#2BBF6A', { dx: -26, dy: 10, hatch: 'rgba(0,0,0,0.25)' });
  // forro interior
  fillP(`M -100 130 C -160 220 ${-190 + w1} 380 ${-210 - w2 * 0.6} 600 L 210 600 C ${190 - w1} 380 160 220 100 130 Z`, '#0a2a18');
  // brazos alzados sosteniendo hilos
  const ha = Math.sin(t * 3) * 12;
  for (const s of [-1, 1]) {
    limb([[s * 108, 150], [s * 200, 215], [s * 262, 75 + ha * s]], 46, '#12854A', '#0A4D2B');
    // brazal dorado
    limb([[s * 218, 186], [s * 246, 116 + ha * s]], 32, '#E3AE2A', '#9C6B0C');
    // mano
    circle(s * 266, 62 + ha * s, 27, SKIN[0], 6);
    ctx.save(); ctx.globalAlpha = 0.9 * lit; glow(GRN, 40 + 20 * Math.sin(t * 11)); circle(s * 266, 58 + ha * s, 16 + 4 * Math.sin(t * 13 + s), '#CFFFE6'); ctx.restore();
  }
  // cabello negro largo (detrás de los hombros)
  cel('M -62 -40 C -86 40 -92 130 -84 190 L -40 150 C -44 86 -46 34 -40 4 L 40 4 C 46 34 44 86 36 136 L 72 158 C 80 110 82 40 62 -40 Z', '#14141c', '#000', '#3a3a52', { lw: 5 });
  // torso
  cel('M -118 108 C -128 210 -104 320 -90 460 L 90 460 C 104 320 128 210 118 108 C 70 92 -70 92 -118 108 Z', '#13824A', '#0A4D2B', '#3BC77A');
  fillP('M -62 150 L 0 280 L 62 150 L 44 330 L 0 460 L -44 330 Z', '#141c18', 5);
  cel('M -98 122 L -16 270 L 0 312 L 16 270 L 98 122 L 72 116 L 0 246 L -72 116 Z', '#E3AE2A', '#9C6B0C', '#FFE58A', { lw: 5 });
  // correas doradas del pecho
  for (const y of [340, 380]) cel(`M -70 ${y} L 70 ${y} L 66 ${y + 14} L -66 ${y + 14} Z`, '#E3AE2A', '#9C6B0C', '#FFE58A', { lw: 4 });
  // hombreras doradas en capas
  for (const s of [1, -1]) {
    const L1 = 'M -160 160 C -168 108 -116 84 -62 100 L -74 140 C -102 132 -134 142 -160 160 Z';
    const L2 = 'M -150 190 C -160 150 -120 128 -80 138 L -86 170 C -110 166 -132 175 -150 190 Z';
    cel(s < 0 ? L1 : mirror(L1), '#E3AE2A', '#9C6B0C', '#FFE58A', { lw: 5 });
    cel(s < 0 ? L2 : mirror(L2), '#C99212', '#80560A', '#FFD86B', { lw: 5 });
  }
  // cuello alto
  cel('M -42 70 L -58 122 L 58 122 L 42 70 Z', '#0E6B3A', '#06401F', '#2BBF6A', { lw: 5 });
  cel('M -18 60 L -20 104 L 20 104 L 18 60 Z', ...SKIN, { lw: 4 });
  // rostro
  cel('M -48 -40 C -50 -84 50 -84 48 -40 L 44 18 C 40 54 18 80 0 84 C -18 80 -40 54 -44 18 Z', ...SKIN, { dx: -14, dy: 10 });
  // pómulos
  strokeP('M -34 24 Q -24 38 -12 40', 'rgba(120,60,40,0.55)', 3); strokeP('M 34 24 Q 24 38 12 40', 'rgba(120,60,40,0.55)', 3);
  // ojos verdes brillantes
  eye(-20, -4, 15, 7, '#19C46B', { glowCol: lit > 0.3 ? GRN : null, glowBlur: 25 * lit, tilt: 0.08 });
  eye(20, -4, 15, 7, '#19C46B', { glowCol: lit > 0.3 ? GRN : null, glowBlur: 25 * lit, tilt: -0.08 });
  // cejas malvadas
  fillP('M -40 -18 Q -24 -26 -6 -14 L -8 -10 Q -24 -18 -40 -13 Z', '#111', 0);
  fillP('M 40 -18 Q 24 -26 6 -14 L 8 -10 Q 24 -18 40 -13 Z', '#111', 0);
  strokeP('M 2 2 Q 8 22 2 30 L -6 30', '#7a4630', 3.5);
  // sonrisa ladina
  strokeP('M -16 50 Q 4 58 22 44', INK, 4.5); strokeP('M 22 44 L 26 40', INK, 3);
  // casco dorado con guardas de mejilla
  cel('M -60 -28 C -62 -100 62 -100 60 -28 L 54 30 L 40 26 L 42 -18 C 30 -36 -30 -36 -42 -18 L -40 26 L -54 30 Z', '#E8B528', '#A0700C', '#FFF0A0', { dx: -12, dy: 10 });
  strokeP('M -44 -52 Q 0 -66 44 -52', '#9C6B0C', 4);
  // cuernos largos curvados
  const horn = 'M -42 -74 C -84 -124 -118 -196 -70 -286 C -78 -214 -62 -142 -14 -90 Z';
  cel(horn, '#E8B528', '#A0700C', '#FFF4B0', { dx: 14, dy: 8 }); cel(mirror(horn), '#E8B528', '#A0700C', '#FFF4B0', { dx: -14, dy: 8 });
  // brillo pulsante que recorre los cuernos
  if (lit > 0.05) {
    ctx.save(); ctx.globalAlpha = lit * (0.55 + 0.45 * Math.sin(t * 9)); glow(GRN, 28); strokeP(horn, 'rgba(160,255,200,0.9)', 4); strokeP(mirror(horn), 'rgba(160,255,200,0.9)', 4); ctx.restore();
    const u = (t * 1.6) % 1, hx = -50 + (-74 + 50) * u - 40 * Math.sin(u * Math.PI), hy = -100 + (-250 + 100) * u;
    ctx.save(); ctx.globalAlpha = lit; glow('#fff', 25); circle(hx, hy, 7, '#fff'); circle(-hx, hy, 7, '#fff'); ctx.restore();
  }
  strokeP('M -50 -100 C -80 -140 -92 -190 -74 -250', 'rgba(255,255,220,0.7)', 3);
  strokeP('M 50 -100 C 80 -140 92 -190 74 -250', 'rgba(255,255,220,0.7)', 3);
}

// ---------------- DOCTOR STRANGE ----------------
function drawStrange(t, o = {}) {
  const eye3 = o.eye3 ?? 0, f = Math.sin(t * 3.6) * 20, g = Math.sin(t * 2.8 + 1) * 26;
  // capa roja de levitación (detrás)
  cel(`M -118 118 C -210 200 ${-250 + f} 380 ${-290 - g} 620 L ${290 + g} 620 C ${250 - f} 380 210 200 118 118 Z`, '#C0182A', '#6E0814', '#FF5560', { dx: -22, dy: 8, hatch: 'rgba(0,0,0,0.25)' });
  // brazos al frente conjurando
  for (const s of [-1, 1]) {
    limb([[s * 104, 150], [s * 190, 250], [s * 236, 200]], 44, '#1E3F8F', '#0F2152');
    limb([[s * 200, 238], [s * 232, 206]], 40, '#8A5A2B', '#5a3818');
    // mano en mudra
    ctx.save(); ctx.translate(s * 246, 186); ctx.rotate(s * -0.5);
    cel('M -18 -10 C -20 -40 -8 -46 -4 -30 L -2 -44 C 0 -56 12 -54 10 -40 L 12 -30 C 16 -44 28 -40 24 -24 L 22 8 C 20 24 -16 26 -18 8 Z', ...SKIN, { lw: 4, dx: -6, dy: 4 });
    ctx.restore();
  }
  // túnica azul
  cel('M -110 112 C -122 220 -102 350 -92 620 L 92 620 C 102 350 122 220 110 112 C 60 92 -60 92 -110 112 Z', '#1E3F8F', '#0F2152', '#4A72D0');
  fillP('M -96 130 L 50 420 L 30 430 L -104 160 Z', '#183476', 0);
  strokeP('M -96 130 L 44 424', INK, 4);
  cel('M -100 420 L 100 420 L 98 452 L -98 452 Z', '#8A5A2B', '#5a3818', '#C08850', { lw: 5 });
  // cuello alto de la capa
  const col = 'M -66 96 C -126 40 -136 -40 -108 -104 C -94 -26 -70 28 -34 66 Z';
  cel(col, '#C0182A', '#6E0814', '#FF5560', { dx: 10, dy: 6 }); cel(mirror(col), '#C0182A', '#6E0814', '#FF5560', { dx: -10, dy: 6 });
  cel('M -120 118 C -100 96 -70 92 -40 100 L -60 150 Z', '#C0182A', '#6E0814', '#FF5560', { lw: 5 });
  cel('M 120 118 C 100 96 70 92 40 100 L 60 150 Z', '#C0182A', '#6E0814', '#FF5560', { lw: 5 });
  // Ojo de Agamotto
  ctx.save(); ctx.translate(0, 190);
  cel('M -34 0 C -20 -26 20 -26 34 0 C 20 26 -20 26 -34 0 Z', '#E3AE2A', '#9C6B0C', '#FFE58A', { lw: 5 });
  glow(GRN, 20); circle(0, 0, 11, '#38E08A'); noGlow(); circle(0, 0, 11, null, 3);
  ctx.restore();
  strokeP('M -60 120 L -24 172', '#E3AE2A', 5); strokeP('M 60 120 L 24 172', '#E3AE2A', 5);
  // cuello y rostro
  cel('M -20 60 L -22 108 L 22 108 L 20 60 Z', ...SKIN, { lw: 4 });
  cel('M -46 -40 C -48 -86 48 -86 46 -40 L 44 16 C 42 52 26 80 0 88 C -26 80 -42 52 -44 16 Z', ...SKIN, { dx: -14, dy: 10 });
  strokeP('M -36 24 Q -28 40 -18 44', 'rgba(120,60,40,0.55)', 3); strokeP('M 36 24 Q 28 40 18 44', 'rgba(120,60,40,0.55)', 3);
  // ojos penetrantes
  eye(-19, -6, 14, 6.5, '#7FA6C8', { tilt: 0.05 }); eye(19, -6, 14, 6.5, '#7FA6C8', { tilt: -0.05 });
  fillP('M -42 -20 Q -24 -32 -6 -22 L -7 -16 Q -24 -24 -42 -14 Z', '#2b1c12');
  fillP('M 42 -20 Q 24 -32 6 -22 L 7 -16 Q 24 -24 42 -14 Z', '#2b1c12');
  strokeP('M 0 0 Q 6 22 0 32 L -8 32', '#8a5038', 3.5);
  // bigote y perilla característica
  fillP('M -28 46 C -12 36 12 36 28 46 L 26 54 C 12 48 -12 48 -26 54 Z', '#2B1D14', 3);
  fillP('M -26 50 L -18 76 L -10 72 L -16 52 Z', '#2B1D14', 3); fillP('M 26 50 L 18 76 L 10 72 L 16 52 Z', '#2B1D14', 3);
  fillP('M -12 60 L 12 60 C 15 78 9 96 0 102 C -9 96 -15 78 -12 60 Z', '#2B1D14', 3);
  strokeP('M -4 70 L -2 92', '#9aa0a8', 2.5); strokeP('M 5 68 L 4 90', '#9aa0a8', 2.5);
  strokeP('M -12 58 Q 0 63 12 58', '#5a2a20', 3);
  // cabello peinado hacia atrás con sienes plateadas
  cel('M -54 -28 C -64 -104 -10 -130 32 -116 C 64 -106 66 -70 54 -28 L 46 -50 C 32 -78 -30 -80 -46 -50 Z', '#3A2618', '#1a0f08', '#6a4a30', { lw: 5 });
  strokeP('M -30 -100 Q 0 -112 36 -96', '#5c3e28', 3); strokeP('M -38 -84 Q 0 -100 44 -80', '#5c3e28', 3);
  const tem = 'M -54 -28 L -46 -50 C -48 -30 -48 -6 -46 10 L -54 6 Z';
  cel(tem, '#D5D8DE', '#8d939b', '#ffffff', { lw: 4 }); cel(mirror(tem), '#D5D8DE', '#8d939b', '#ffffff', { lw: 4 });
  strokeP('M -50 -40 Q -60 -60 -54 -80', '#D5D8DE', 4); strokeP('M 50 -40 Q 60 -60 54 -80', '#D5D8DE', 4);
  // tercer ojo
  if (eye3 > 0.01) {
    ctx.save(); ctx.translate(0, -44);
    glow('#FFB020', 30 * eye3);
    const h = 16 * eye3;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(h, 0, 0, 20); ctx.quadraticCurveTo(-h, 0, 0, -20); ctx.closePath();
    ctx.fillStyle = '#FFF2C0'; ctx.fill(); noGlow(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.clip(); circle(0, 0, 8 * eye3, '#FF9A1F'); circle(0, 0, 3.5 * eye3, '#000'); ctx.restore();
    ctx.restore();
  }
}

// Mandala mágico naranja
function mandala(x, y, r, rot, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  glow('#FF6A00', 30); ctx.strokeStyle = '#FFA42B'; ctx.lineWidth = 4;
  circle(0, 0, r, null, 5, '#FFB347'); circle(0, 0, r * 0.82, null, 3, '#FFA42B'); circle(0, 0, r * 0.48, null, 4, '#FFC870');
  ctx.rotate(rot);
  for (let i = 0; i < 36; i++) { ctx.save(); ctx.rotate(i / 36 * Math.PI * 2); ctx.fillStyle = '#FFB347'; ctx.fillRect(r * 0.84, -3, r * 0.12, i % 3 ? 4 : 8); ctx.restore(); }
  for (const k of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(k - rot * 2); ctx.strokeStyle = '#FFC870'; ctx.lineWidth = 3; ctx.strokeRect(-r * 0.58, -r * 0.58, r * 1.16, r * 1.16); ctx.restore(); }
  ctx.rotate(-rot * 1.5);
  ctx.beginPath(); for (let i = 0; i <= 10; i++) { const ang = i / 10 * Math.PI * 2 * 3; ctx.lineTo(Math.cos(ang) * r * 0.46, Math.sin(ang) * r * 0.46); } ctx.strokeStyle = '#FFE0A0'; ctx.lineWidth = 2.5; ctx.stroke();
  circle(0, 0, r * 0.12, 'rgba(255,230,170,0.9)');
  ctx.restore();
}

// ---------------- DEADPOOL ----------------
function drawDeadpool(t, o = {}) {
  const blink = (t % 3.7) < 0.12 ? 0.15 : 1, turn = o.turn ?? 0, kat = o.katana ?? 0;
  // empuñaduras de katanas cruzadas tras la espalda
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 60, 60); ctx.rotate(s * -0.62);
    cel('M -11 -230 L 11 -230 L 11 -40 L -11 -40 Z', '#1a1a22', '#000', '#4a4a58', { lw: 5 });
    ctx.strokeStyle = '#8a1020'; ctx.lineWidth = 3; ctx.beginPath(); for (let y = -225; y < -45; y += 16) { ctx.moveTo(-10, y); ctx.lineTo(10, y + 8); ctx.moveTo(10, y); ctx.lineTo(-10, y + 8); } ctx.stroke();
    cel('M -26 -44 L 26 -44 L 26 -30 L -26 -30 Z', '#C9A227', '#7d6212', '#FFE07a', { lw: 4 });
    cel('M -13 -246 L 13 -246 L 13 -228 L -13 -228 Z', '#C9A227', '#7d6212', '#FFE07a', { lw: 4 });
    ctx.restore();
  }
  // brazo exterior con katana desenvainada
  const ka = lerp(0.9, -0.15, easeOutBack(kat));
  limb([[-104, 150], [-190, 250], [-226, 160]], 46, '#B50E28', '#6d0616');
  ctx.save(); ctx.translate(-232, 150); ctx.rotate(ka);
  cel('M -9 0 L 9 0 L 9 70 L -9 70 Z', '#1a1a22', '#000', '#4a4a58', { lw: 4 });
  cel('M -22 -8 L 22 -8 L 22 4 L -22 4 Z', '#C9A227', '#7d6212', '#FFE07a', { lw: 4 });
  const bl = new Path2D('M -7 -8 L 7 -8 L 8 -300 C 4 -320 -2 -326 -8 -330 Z');
  ctx.fillStyle = '#cfd6de'; ctx.fill(bl); ctx.fillStyle = '#ffffff'; ctx.fillRect(-2, -300, 4, 290); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(bl);
  const sh = ((t * 2.4) % 1.2) / 1.2; if (kat > 0.5) { glow('#fff', 30); circle(0, -20 - sh * 280, 7, '#fff'); noGlow(); }
  ctx.restore();
  circle(-228, 162, 26, '#1a1a22', 6);
  // torso rojo con paneles negros
  cel('M -116 110 C -126 220 -104 340 -92 600 L 92 600 C 104 340 126 220 116 110 C 70 92 -70 92 -116 110 Z', '#C8102E', '#7D0618', '#FF4D5E');
  fillP('M -116 110 C -126 220 -110 300 -104 420 L -70 420 C -80 300 -84 200 -70 120 Z', '#15151c', 5);
  fillP('M 116 110 C 126 220 110 300 104 420 L 70 420 C 80 300 84 200 70 120 Z', '#15151c', 5);
  strokeP('M -40 180 Q 0 200 40 180', '#7D0618', 4); strokeP('M -30 260 Q 0 276 30 260', '#7D0618', 4);
  // cinturón y correas
  cel('M -104 420 L 104 420 L 102 454 L -102 454 Z', '#2a2a32', '#000', '#55556a', { lw: 5 });
  circle(0, 437, 24, '#C8102E', 5); fillP('M -3 414 L 3 414 L 3 460 L -3 460 Z', INK);
  strokeP('M -100 120 L 100 400', '#2a2a32', 14); strokeP('M -100 120 L 100 400', INK, 3);
  // cuello
  cel('M -26 58 L -30 108 L 30 108 L 26 58 Z', '#C8102E', '#7D0618', '#FF4D5E', { lw: 4 });
  // cabeza: máscara roja
  ctx.save(); ctx.translate(turn * 6, 0);
  cel('M -56 -20 C -60 -98 60 -98 56 -20 C 56 42 30 86 0 92 C -30 86 -56 42 -56 -20 Z', '#C8102E', '#7D0618', '#FF4D5E', { dx: 14, dy: 10 });
  strokeP('M 0 -94 L 0 -54', '#7D0618', 3);
  // parches negros y ojos expresivos
  const tx = turn * 10;
  const pL = `M ${-50 + tx} -34 C ${-42 + tx} -62 ${-8 + tx} -56 ${-4 + tx} -22 C ${-6 + tx} 10 ${-38 + tx} 16 ${-52 + tx} -4 Z`;
  const pR = `M ${50 + tx} -34 C ${42 + tx} -62 ${8 + tx} -56 ${4 + tx} -22 C ${6 + tx} 10 ${38 + tx} 16 ${52 + tx} -4 Z`;
  fillP(pL, '#0d0d12', 4); fillP(pR, '#0d0d12', 4);
  const eL = `M ${-40 + tx} -22 C ${-32 + tx} ${-22 - 14 * blink} ${-16 + tx} ${-22 - 12 * blink} ${-12 + tx} -20 C ${-18 + tx} ${-20 + 8 * blink} ${-32 + tx} ${-20 + 8 * blink} ${-40 + tx} -22 Z`;
  const eR = `M ${40 + tx} -26 C ${32 + tx} ${-26 - 8 * blink} ${16 + tx} ${-26 - 10 * blink} ${12 + tx} -20 C ${18 + tx} ${-20 + 10 * blink} ${32 + tx} ${-20 + 10 * blink} ${40 + tx} -26 Z`;
  glow('#ffffff', 10); fillP(eL, '#F7F7F7', 0); fillP(eR, '#F7F7F7', 0); noGlow();
  strokeP(eL, INK, 3); strokeP(eR, INK, 3);
  strokeP(`M ${-20 + tx} 52 Q ${0 + tx} 62 ${22 + tx} 48`, '#7D0618', 4);
  ctx.restore();
}

// ---------------- WOLVERINE ----------------
function drawWolverine(t, o = {}) {
  const claws = o.claws ?? 0, turn = o.turn ?? 0;
  // brazo exterior alzado con 3 garras de adamantium
  limb([[104, 150], [200, 250], [236, 150]], 50, '#1F4FB5', '#102a66');
  limb([[214, 218], [234, 166]], 48, '#F5C518', '#B8860B');
  ctx.save(); ctx.translate(240, 132); ctx.rotate(0.12);
  const L = 190 * easeOutBack(claws);
  if (L > 2) {
    for (const k of [-1, 0, 1]) {
      ctx.save(); ctx.translate(k * 16, -10); ctx.rotate(k * 0.06);
      const c = new Path2D(`M -6 0 L 6 0 L 4 ${-L} L 0 ${-L - 22} L -4 ${-L} Z`);
      const gr = ctx.createLinearGradient(-6, 0, 6, 0); gr.addColorStop(0, '#8b96a3'); gr.addColorStop(0.45, '#ffffff'); gr.addColorStop(1, '#5d6670');
      glow('#cfe8ff', 16 * claws); ctx.fillStyle = gr; ctx.fill(c); noGlow(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(c);
      ctx.restore();
    }
  }
  cel('M -32 -26 C -36 -46 36 -46 32 -26 L 30 22 C 20 34 -20 34 -30 22 Z', '#F5C518', '#B8860B', '#FFE680', { lw: 5 });
  for (const k of [-1, 0, 1]) strokeP(`M ${k * 16 - 8} -20 L ${k * 16 + 8} -20`, INK, 4);
  ctx.restore();
  // torso amarillo con hombros azules y franjas negras
  cel('M -116 110 C -126 220 -104 340 -92 600 L 92 600 C 104 340 126 220 116 110 C 70 92 -70 92 -116 110 Z', '#F5C518', '#B8860B', '#FFE680');
  fillP('M -118 110 C -126 200 -112 270 -104 340 L -60 160 C -50 128 -40 112 -30 100 Z', '#1F4FB5', 5);
  fillP('M 118 110 C 126 200 112 270 104 340 L 60 160 C 50 128 40 112 30 100 Z', '#1F4FB5', 5);
  for (const y of [360, 395]) { fillP(`M -100 ${y} L -56 ${y + 6} L -98 ${y + 18} Z`, INK); fillP(`M 100 ${y} L 56 ${y + 6} L 98 ${y + 18} Z`, INK); }
  cel('M -104 430 L 104 430 L 102 462 L -102 462 Z', '#C21E25', '#7a0a10', '#ff5a5a', { lw: 5 });
  cel('M -22 424 L 22 424 L 22 468 L -22 468 Z', '#d9d9d9', '#888', '#fff', { lw: 4 });
  // cuello
  cel('M -28 58 L -32 108 L 32 108 L 28 58 Z', '#F5C518', '#B8860B', '#FFE680', { lw: 4 });
  ctx.save(); ctx.translate(turn * 6, 0);
  const tx = turn * 10;
  // cabeza con máscara amarilla
  cel('M -56 -20 C -60 -98 60 -98 56 -20 C 56 42 32 88 0 94 C -32 88 -56 42 -56 -20 Z', '#F5C518', '#B8860B', '#FFE680', { dx: -14, dy: 10 });
  // mitad inferior: piel con patillas
  cel('M -54 8 C -54 50 -30 88 0 94 C 30 88 54 50 54 8 C 30 20 -30 20 -54 8 Z', ...SKIN, { lw: 5 });
  fillP('M -56 6 C -56 40 -44 70 -24 84 L -18 64 C -32 50 -38 30 -38 12 Z', '#2a1a10', 4);
  fillP('M 56 6 C 56 40 44 70 24 84 L 18 64 C 32 50 38 30 38 12 Z', '#2a1a10', 4);
  // gruñido con dientes
  const m = new Path2D(`M ${-18 + tx} 50 L ${20 + tx} 50 L ${18 + tx} 66 L ${-16 + tx} 66 Z`);
  ctx.fillStyle = '#fff'; ctx.fill(m); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(m);
  ctx.lineWidth = 2; ctx.beginPath(); for (let x = -12; x < 20; x += 7) { ctx.moveTo(x + tx, 50); ctx.lineTo(x + tx, 66); } ctx.moveTo(-17 + tx, 58); ctx.lineTo(19 + tx, 58); ctx.stroke();
  // aletas negras de la máscara
  const fin = `M ${-6 + tx} -22 L ${-56} -26 C -64 -60 -70 -110 -84 -160 C -60 -120 -42 -92 -22 -66 Z`;
  const finR = `M ${6 + tx} -22 L 56 -26 C 64 -60 70 -110 84 -160 C 60 -120 42 -92 22 -66 Z`;
  cel(fin, '#121218', '#000', '#4a4a60', { lw: 5 }); cel(finR, '#121218', '#000', '#4a4a60', { lw: 5 });
  // ojos blancos enojados
  glow('#ffffff', 12);
  fillP(`M ${-44 + tx} -30 L ${-12 + tx} -20 L ${-16 + tx} -8 L ${-42 + tx} -16 Z`, '#ffffff', 0);
  fillP(`M ${44 + tx} -30 L ${12 + tx} -20 L ${16 + tx} -8 L ${42 + tx} -16 Z`, '#ffffff', 0);
  noGlow();
  strokeP(`M ${-44 + tx} -30 L ${-12 + tx} -20 L ${-16 + tx} -8 L ${-42 + tx} -16 Z`, INK, 3);
  strokeP(`M ${44 + tx} -30 L ${12 + tx} -20 L ${16 + tx} -8 L ${42 + tx} -16 Z`, INK, 3);
  ctx.restore();
}

// ---------------- DOCTOR DOOM ----------------
function drawDoom(t, o = {}) {
  const eyes = (o.eyes ?? 1) * (0.85 + 0.15 * Math.sin(t * 12));
  // capucha y manto
  cel('M -330 620 C -300 360 -220 260 -150 200 L 150 200 C 220 260 300 360 330 620 Z', '#1D4A2A', '#0B2414', '#3E7A4C', { dx: -20, dy: 10, hatch: 'rgba(0,0,0,0.3)' });
  // hombreras metálicas
  for (const s of [-1, 1]) {
    const sp = 'M -250 330 C -250 250 -190 210 -120 220 L -110 300 C -160 296 -210 310 -250 330 Z';
    cel(s < 0 ? sp : mirror(sp), '#8C96A0', '#3e464f', '#E1E8EE', { dx: -s * 12, dy: 10 });
  }
  cel('M -175 -40 C -180 -250 180 -250 175 -40 L 190 230 C 120 280 -120 280 -190 230 Z', '#1D4A2A', '#0B2414', '#3E7A4C', { dx: -16, dy: 12 });
  fillP('M -128 -60 C -128 -200 128 -200 128 -60 L 136 200 C 90 236 -90 236 -136 200 Z', '#06120a', 0);
  // broche dorado
  for (const s of [-1, 1]) { circle(s * 110, 236, 20, '#C9A227', 5); circle(s * 110, 236, 8, '#7d6212'); }
  strokeP('M -90 240 Q 0 270 90 240', '#C9A227', 6);
  // máscara de acero (o.maskY: desplazamiento para la animación de cierre)
  ctx.save(); ctx.translate(0, o.maskY || 0);
  const mask = P('M -88 -120 C -82 -152 82 -152 88 -120 L 94 30 C 90 92 60 138 0 148 C -60 138 -90 92 -94 30 Z');
  ctx.save(); ctx.clip(mask);
  const g = ctx.createLinearGradient(-90, -150, 90, 150); g.addColorStop(0, '#E8EEF3'); g.addColorStop(0.35, '#A5AFB9'); g.addColorStop(0.7, '#66707B'); g.addColorStop(1, '#2C333A');
  ctx.fillStyle = g; ctx.fillRect(-100, -160, 200, 320);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(P('M 20 -150 L 100 -150 L 100 160 L 40 160 C 50 80 40 -40 20 -150 Z'));
  ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(mask);
  // placa frontal y nariz
  cel('M -86 -74 L 86 -74 L 84 -58 L -84 -58 Z', '#B9C2CB', '#59626c', '#F2F6F9', { lw: 4 });
  cel('M -10 -58 L 10 -58 L 14 30 L 0 40 L -14 30 Z', '#B9C2CB', '#59626c', '#F2F6F9', { lw: 4 });
  // ranuras de los ojos con brillo verde
  for (const s of [-1, 1]) {
    const ey = s < 0 ? 'M -70 -40 L -20 -34 L -22 -20 L -66 -26 Z' : 'M 70 -40 L 20 -34 L 22 -20 L 66 -26 Z';
    fillP(ey, '#000', 5);
    if (eyes > 0.01) { ctx.save(); ctx.globalAlpha = eyes; glow(GRN, 30 * eyes); fillP(ey, '#3BFF9B', 0); ctx.globalAlpha = eyes * 0.9; fillP(ey, '#D8FFE9', 0); ctx.restore(); }
  }
  // mejillas y boca rejilla
  strokeP('M -80 0 Q -50 20 -40 60', '#3a424b', 4); strokeP('M 80 0 Q 50 20 40 60', '#3a424b', 4);
  fillP('M -48 72 L 48 72 L 44 86 L -44 86 Z', '#000', 4);
  ctx.strokeStyle = '#5b646e'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -36; x <= 36; x += 12) { ctx.moveTo(x, 73); ctx.lineTo(x, 85); } ctx.stroke();
  // remaches
  for (const [x, y] of [[-78, -100], [78, -100], [-84, -10], [84, -10], [-80, 50], [80, 50], [-56, 110], [56, 110], [0, -100]]) { circle(x, y, 5, '#D6DCE2', 2.5); }
  ctx.restore();
}

// Puño metálico con energía verde
function doomFist(x, y, s, t, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, 1);
  limb([[-40, 200], [0, 40]], 70, '#1D4A2A', '#0B2414');
  cel('M -46 -40 C -50 -70 40 -74 46 -40 L 50 30 C 40 60 -40 60 -50 30 Z', '#8C96A0', '#3e464f', '#E1E8EE', { lw: 6 });
  for (const k of [-30, -10, 10, 30]) strokeP(`M ${k} -50 L ${k} -22`, INK, 4);
  if (a > 0) {
    ctx.globalAlpha = a; glow(GRN, 60); circle(0, -20, 50 + Math.sin(t * 20) * 6, 'rgba(0,255,136,0.35)'); circle(0, -20, 26, 'rgba(200,255,225,0.8)'); noGlow();
    for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + (i - 1) * 0.6 + Math.sin(t * 9 + i) * 0.3; bolt(0, -20, Math.cos(an) * 170, -20 + Math.sin(an) * 170, Math.floor(t * 15) * 7 + i, GRN, 3, 4, 50); }
  }
  ctx.restore();
}

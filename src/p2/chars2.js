// ===== Parte 2: personajes nuevos (origen = centro de la cabeza) =====
const FF_BLUE = ['#2F6FD8', '#173E88', '#77A8FF'];
const FF_WHITE = ['#F2F5FA', '#A9B4C6', '#FFFFFF'];

// Emblema circular del 4 (brilla con o.glow 0..1)
function emblem4(x, y, r, g = 0, t = 0) {
  ctx.save(); ctx.translate(x, y);
  if (g > 0) { ctx.save(); ctx.globalAlpha = g; glow('#9fd0ff', 30 * g); circle(0, 0, r * (1.15 + 0.05 * Math.sin(t * 4)), 'rgba(140,200,255,0.55)'); ctx.restore(); }
  circle(0, 0, r, '#F7F9FC', 4);
  circle(0, 0, r * 0.8, null, 3, '#173E88');
  // el "4" geométrico
  const s = r / 34;
  const four = new Path2D(`M ${6 * s} ${-24 * s} L ${14 * s} ${-24 * s} L ${14 * s} ${4 * s} L ${20 * s} ${4 * s} L ${20 * s} ${11 * s} L ${14 * s} ${11 * s} L ${14 * s} ${22 * s} L ${6 * s} ${22 * s} L ${6 * s} ${11 * s} L ${-20 * s} ${11 * s} L ${-20 * s} ${4 * s} Z M ${6 * s} ${-10 * s} L ${-9 * s} ${4 * s} L ${6 * s} ${4 * s} Z`);
  if (g > 0) glow('#5fb0ff', 18 * g);
  ctx.fillStyle = '#1E57C0'; ctx.fill(four, 'evenodd'); noGlow();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(four);
  ctx.restore();
}

// Traje retro-futurista años 60 (torso + hombros)
function ffSuit(t, g, wide = 1) {
  const W1 = 116 * wide, W2 = 96 * wide;
  cel(`M ${-W1} 110 C ${-W1 - 10} 220 ${-W2 - 8} 340 ${-W2} 620 L ${W2} 620 C ${W2 + 8} 340 ${W1 + 10} 220 ${W1} 110 C ${70 * wide} 92 ${-70 * wide} 92 ${-W1} 110 Z`, ...FF_BLUE);
  // paneles blancos laterales y cuello redondo blanco
  fillP(`M ${-W1} 112 C ${-W1 - 8} 220 ${-W2 - 6} 330 ${-W2} 620 L ${-W2 + 26} 620 C ${-W2 + 22} 330 ${-W1 + 20} 220 ${-W1 + 26} 118 Z`, '#E9EEF6', 4);
  fillP(`M ${W1} 112 C ${W1 + 8} 220 ${W2 + 6} 330 ${W2} 620 L ${W2 - 26} 620 C ${W2 - 22} 330 ${W1 - 20} 220 ${W1 - 26} 118 Z`, '#E9EEF6', 4);
  cel('M -48 92 C -40 122 40 122 48 92 L 40 84 C 30 104 -30 104 -40 84 Z', ...FF_WHITE, { lw: 4 });
  // cinturón blanco
  cel(`M ${-W2 - 2} 430 L ${W2 + 2} 430 L ${W2} 452 L ${-W2} 452 Z`, ...FF_WHITE, { lw: 4 });
  circle(0, 441, 12, '#1E57C0', 3);
  emblem4(0, 200, 36, g, t);
}

// Miembro de los 4 Fantásticos: o.kind = 'reed' | 'sue' | 'johnny'
function drawFF(t, o = {}) {
  const kind = o.kind || 'reed', g = o.glow ?? 0;
  if (kind === 'johnny' && (o.flame ?? 0) > 0) { // aura de fuego (Antorcha Humana)
    ctx.save(); ctx.globalAlpha = o.flame; glow('#ff7a1a', 50);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32, L = 150 + 40 * Math.sin(t * 9 + i * 1.7); ctx.fillStyle = i % 2 ? 'rgba(255,140,30,0.55)' : 'rgba(255,210,80,0.5)'; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.25) * 70, Math.sin(a - 0.25) * 70); ctx.quadraticCurveTo(Math.cos(a) * L * 0.8 + 10 * Math.sin(t * 7 + i), Math.sin(a) * L * 0.8, Math.cos(a) * L, Math.sin(a) * L); ctx.quadraticCurveTo(Math.cos(a) * L * 0.6, Math.sin(a) * L * 0.6, Math.cos(a + 0.25) * 70, Math.sin(a + 0.25) * 70); ctx.fill(); }
    ctx.restore();
  }
  if (kind === 'sue') cel('M -66 -50 C -96 30 -96 100 -60 132 C -40 120 -46 60 -44 0 L 44 0 C 46 60 40 120 60 132 C 96 100 96 30 66 -50 Z', '#F4D06F', '#B8902C', '#FFF0B0', { lw: 5 });
  ffSuit(t, g);
  cel('M -20 58 L -22 106 L 22 106 L 20 58 Z', ...SKIN, { lw: 4 });
  const fem = kind === 'sue';
  const face = fem ? 'M -44 -40 C -46 -84 44 -84 44 -40 L 42 14 C 38 50 18 76 0 80 C -18 76 -38 50 -42 14 Z'
    : 'M -47 -40 C -49 -86 47 -86 47 -40 L 45 16 C 42 52 24 80 0 86 C -24 80 -42 52 -45 16 Z';
  cel(face, ...SKIN, { dx: -14, dy: 10 });
  strokeP('M -34 24 Q -26 38 -16 42', 'rgba(120,60,40,0.45)', 3); strokeP('M 34 24 Q 26 38 16 42', 'rgba(120,60,40,0.45)', 3);
  const iris = { reed: '#6b4a2a', sue: '#3f8fd8', johnny: '#3f8fd8' }[kind];
  const blink = (t + (fem ? 1.3 : kind === 'johnny' ? 2.1 : 0)) % 4.2 < 0.12 ? 0.15 : 1;
  eye(-19, -6, fem ? 15 : 14, fem ? 7.5 : 6.5, iris, { open: blink }); eye(19, -6, fem ? 15 : 14, fem ? 7.5 : 6.5, iris, { open: blink });
  if (fem) { strokeP('M -34 -14 L -38 -18 M -30 -16 L -32 -21', INK, 2.5); strokeP('M 34 -14 L 38 -18 M 30 -16 L 32 -21', INK, 2.5); }
  const brow = { reed: '#4a3220', sue: '#a07a2a', johnny: '#b08a2a' }[kind];
  fillP('M -38 -22 Q -22 -30 -6 -22 L -7 -17 Q -22 -24 -38 -17 Z', brow); fillP('M 38 -22 Q 22 -30 6 -22 L 7 -17 Q 22 -24 38 -17 Z', brow);
  strokeP('M 1 0 Q 6 20 0 28 L -7 28', '#8a5038', 3);
  if (fem) { fillP('M -16 46 Q 0 40 16 46 Q 0 58 -16 46 Z', '#d0455a', 2.5); }
  else if (kind === 'johnny') { strokeP('M -18 44 Q 2 60 22 42', INK, 4.5); fillP('M -12 47 Q 2 56 16 46 L 14 44 Q 2 50 -10 45 Z', '#fff'); }
  else strokeP('M -16 48 Q 0 56 16 48', INK, 4);
  if (kind === 'reed') {
    cel('M -52 -30 C -60 -100 -4 -124 36 -112 C 62 -104 64 -70 52 -30 L 46 -52 C 20 -84 -6 -80 -22 -70 C -30 -60 -40 -56 -46 -50 Z', '#5a3c22', '#2e1d0e', '#8a6440', { lw: 5 });
    strokeP('M -22 -70 Q 10 -96 46 -76', '#3a2614', 3);
    const tem = 'M -52 -30 L -46 -50 C -48 -30 -48 -8 -46 6 L -53 2 Z';
    cel(tem, '#D5D8DE', '#8d939b', '#ffffff', { lw: 4 }); cel(mirror(tem), '#D5D8DE', '#8d939b', '#ffffff', { lw: 4 });
  } else if (kind === 'sue') {
    cel('M -54 -24 C -66 -104 66 -104 54 -24 C 40 -60 10 -70 -10 -62 C -30 -56 -44 -44 -54 -24 Z', '#F4D06F', '#B8902C', '#FFF0B0', { lw: 5 });
    strokeP('M -30 -78 Q 0 -94 34 -74', '#c9a040', 3); fillP('M -24 -90 C -10 -106 20 -104 30 -90 C 10 -96 -6 -96 -24 -90 Z', '#fff4c8');
  } else {
    cel('M -52 -28 C -62 -88 -40 -118 -10 -116 L -2 -132 L 10 -114 L 26 -128 L 30 -110 L 48 -118 L 46 -98 C 62 -84 60 -56 52 -28 L 44 -50 C 30 -70 -30 -72 -44 -50 Z', '#F0C24A', '#A8801C', '#FFE89A', { lw: 5 });
  }
}

// La Mole: piel de roca naranja
function rocks(x0, y0, x1, y1, seed) {
  const R = mulberry(seed); ctx.save(); ctx.strokeStyle = 'rgba(90,35,5,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 10 + R() * 14; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + R() * 0.4; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}
function drawThing(t, o = {}) {
  const g = o.glow ?? 0;
  // brazos enormes de roca
  for (const s of [-1, 1]) limb([[s * 150, 150], [s * 210, 330], [s * 190, 520]], 90, '#E07B2A', '#9A4A12');
  ffSuit(t, g, 1.45);
  for (const s of [-1, 1]) { const sh = 'M -220 180 C -230 110 -170 80 -110 100 L -120 170 Z'; cel(s < 0 ? sh : mirror(sh), '#E07B2A', '#9A4A12', '#FFB070', { lw: 6 }); }
  const head = P('M -70 -50 C -76 -110 76 -110 70 -50 L 78 40 C 74 90 40 110 0 112 C -40 110 -74 90 -78 40 Z');
  cel(head, '#E07B2A', '#9A4A12', '#FFB070', { dx: -18, dy: 12 });
  ctx.save(); ctx.clip(head); rocks(-80, -110, 80, 112, 3); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(head);
  // ceja pesada y ojos azules
  cel('M -62 -30 C -40 -52 40 -52 62 -30 L 58 -14 C 30 -30 -30 -30 -58 -14 Z', '#C9651E', '#7a3408', '#F29A50', { lw: 5 });
  eye(-24, -4, 14, 6, '#4aa3ff', { glowCol: g > 0.3 ? '#4aa3ff' : null }); eye(24, -4, 14, 6, '#4aa3ff', { glowCol: g > 0.3 ? '#4aa3ff' : null });
  strokeP('M -30 62 Q 0 74 30 60', INK, 6); strokeP('M -40 54 L -30 62 M 40 52 L 30 60', INK, 4);
}

// Casco de Iron Man (mismas proporciones que la máscara de Doom)
function drawIronMan(t, o = {}) {
  const eyes = (o.eyes ?? 1) * (0.88 + 0.12 * Math.sin(t * 10));
  // hombros y cuello de armadura
  cel('M -300 620 C -290 380 -230 270 -140 230 L 140 230 C 230 270 290 380 300 620 Z', '#C8202E', '#6e0a12', '#FF6A6A', { dx: 20, dy: 10 });
  cel('M -120 400 L 120 400 L 100 620 L -100 620 Z', '#E7B43A', '#9c6b10', '#FFF0A0', { lw: 5 });
  glow('#9fe8ff', 40); circle(0, 470, 40, '#dff8ff'); noGlow(); circle(0, 470, 40, null, 6); circle(0, 470, 22, '#9fe8ff', 3);
  for (const s of [-1, 1]) cel(s < 0 ? 'M -250 330 C -250 250 -190 210 -120 220 L -110 300 C -160 296 -210 310 -250 330 Z' : mirror('M -250 330 C -250 250 -190 210 -120 220 L -110 300 C -160 296 -210 310 -250 330 Z'), '#C8202E', '#6e0a12', '#FF6A6A', { dx: -s * 12, dy: 10 });
  cel('M -70 120 L 70 120 L 80 240 L -80 240 Z', '#9a1520', '#5a0810', '#d84050', { lw: 5 });
  // casco rojo
  cel('M -94 -118 C -90 -164 90 -164 94 -118 L 100 36 C 96 100 62 148 0 156 C -62 148 -96 100 -100 36 Z', '#C8202E', '#6e0a12', '#FF6A6A', { dx: 18, dy: 12 });
  // placa facial dorada
  cel('M -72 -84 L -26 -84 L -18 -126 L 18 -126 L 26 -84 L 72 -84 L 74 36 C 68 92 42 130 0 138 C -42 130 -68 92 -74 36 Z', '#E7B43A', '#9c6b10', '#FFF0A0', { dx: 12, dy: 10 });
  strokeP('M -74 0 L -50 16 L -46 70', '#8a5a0a', 3.5); strokeP('M 74 0 L 50 16 L 46 70', '#8a5a0a', 3.5);
  strokeP('M -36 92 L 36 92', '#6a4206', 4); strokeP('M -20 112 L 20 112', '#6a4206', 3);
  for (const s of [-1, 1]) {
    const ey = s < 0 ? 'M -62 -42 L -18 -34 L -20 -20 L -58 -26 Z' : 'M 62 -42 L 18 -34 L 20 -20 L 58 -26 Z';
    fillP(ey, '#000', 5);
    ctx.save(); ctx.globalAlpha = eyes; glow('#bff4ff', 30); fillP(ey, '#eaffff', 0); ctx.restore();
  }
}

// Runas arcanas verdes (glifos de trazos)
function rune(x, y, s, seed, a = 1) {
  const R = mulberry(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  glow(GRN, 16); ctx.strokeStyle = '#9dffcf'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14);
  for (let i = 0; i < 3; i++) { const y0 = -12 + R() * 24, dir = R() > 0.5 ? 1 : -1; ctx.moveTo(0, y0); ctx.lineTo(dir * (6 + R() * 8), y0 + (R() - 0.5) * 14); }
  if (R() > 0.5) { ctx.moveTo(-8, -14); ctx.lineTo(8, -14); }
  ctx.stroke(); ctx.restore(); noGlow();
}
function runeRing(x, y, r, t, n, seed, a = 1) {
  for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + t; rune(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.55, 1.1, seed + i, a * (0.6 + 0.4 * Math.sin(t * 3 + i))); }
}

// Plano holográfico azul (lado Ciencia)
function hologram(x, y, s, t, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  glow('#4fc3ff', 14); ctx.strokeStyle = '#8fdcff'; ctx.lineWidth = 2;
  // máscara en alambre girando (compresión horizontal)
  ctx.save(); ctx.scale(Math.cos(t * 0.8) * 0.4 + 0.6, 1);
  ctx.stroke(P('M -88 -120 C -82 -152 82 -152 88 -120 L 94 30 C 90 92 60 138 0 148 C -60 138 -90 92 -94 30 Z'));
  for (let yy = -120; yy <= 130; yy += 25) { ctx.beginPath(); ctx.moveTo(-90, yy); ctx.lineTo(90, yy); ctx.globalAlpha = a * 0.35; ctx.stroke(); }
  ctx.globalAlpha = a; ctx.stroke(P('M -70 -40 L -20 -34 L -22 -20 L -66 -26 Z')); ctx.stroke(P('M 70 -40 L 20 -34 L 22 -20 L 66 -26 Z'));
  ctx.restore();
  // anillos y cotas
  ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(0, 170, 150, 36, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(0, 170); ctx.rotate(t * 1.2); ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 1.3); ctx.stroke(); ctx.restore();
  ctx.font = '16px DejaVu Sans Mono, monospace'; ctx.fillStyle = '#bfeaff'; ctx.textAlign = 'left';
  ['Δψ = 7.41e-3', 'Σ E·t → ∞', 'v.Doom-MK1', 'ARC: 98.2%'].forEach((s2, i) => ctx.fillText(s2, 110, -110 + i * 26));
  strokeP('M 100 -60 L 60 -60 L 40 -40', '#8fdcff', 2);
  ctx.restore(); noGlow();
}

// Emblemas en sombra para la tarjeta final (letras genéricas, retroiluminadas)
function shadowEmblem(x, y, r, letter, rim, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  glow(rim, 40); circle(0, 0, r, '#07070c'); noGlow();
  circle(0, 0, r, null, 6, rim); circle(0, 0, r * 0.86, null, 3, 'rgba(255,255,255,0.25)');
  ctx.font = `${r * 1.45}px Bangers`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 6; ctx.strokeStyle = rim; glow(rim, 25); ctx.strokeText(letter, 0, r * 0.08); noGlow();
  ctx.fillStyle = '#0d0d16'; ctx.fillText(letter, 0, r * 0.08);
  ctx.restore();
}

// Humo verdoso
function smoke(T, n, seed, col = 'rgba(70,110,85,', y0 = 520, a = 1) {
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const x = R() * 900 - 60, sp = 8 + R() * 18, r = 70 + R() * 110, ph = R() * 10;
    const y = y0 - ((T * sp + ph * 30) % 380);
    const g = ctx.createRadialGradient(x + Math.sin(T * 0.5 + i) * 30, y, 0, x, y, r);
    g.addColorStop(0, col + (0.28 * a) + ')'); g.addColorStop(1, col + '0)');
    ctx.fillStyle = g; ctx.fillRect(x - r - 40, y - r, 2 * r + 80, 2 * r);
  }
}

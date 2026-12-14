// ===== Composición del cuadro completo =====
let DATA = null, BOUNDS = [], GROUPS = [], TOTAL = 86;

function wordTime(w, n = 1) { let c = 0; for (const x of DATA.words) if (x.w.toLowerCase() === w.toLowerCase() && ++c === n) return x.s; throw new Error('word ' + w); }

function setup(data, total) {
  DATA = data; TOTAL = total;
  const A = data.acts;
  EV = {
    partes: wordTime('3 partes'), parte1: wordTime('Parte'), loki: wordTime('Loki'), destruir: wordTime('destruir'),
    sost: wordTime('sosteniendo'), vivir: wordTime('vivir'), colisionan: wordTime('colisionan'), incursion: wordTime('Incursión'),
    destruye: wordTime('destruye'), magia: wordTime('magia'), grieta: wordTime('grieta'), deadpool: wordTime('Deadpool'),
    wolverine: wordTime('Wolverine'), desde: wordTime('desde'), notar: wordTime('notar'), grieta2: wordTime('grieta', 2),
    guarda: wordTime('Guarda'), iron: wordTime('Iron'), porque: wordTime('Porque'),
  };
  EV.porqueEnd = data.words.at(-1).e + 0.25;
  // límites de escena alineados con los actos de la narración
  BOUNDS = [0, A[2].start - 0.2, A[4].start - 0.2, A[5].start - 0.2, A[6].start - 0.2, A[7].start - 0.2, TOTAL];
  EV.scene3 = BOUNDS[2]; EV.scene4 = BOUNDS[3]; EV.scene6 = BOUNDS[5];
  HITS = buildHits(data.words, TOTAL); POPS = buildPops();
  // grupos de subtítulos (máx. 3 palabras / 16 caracteres, corte en pausas)
  let g = null;
  data.words.forEach((w, i) => {
    const prev = data.words[i - 1];
    const brk = !g || g.words.length >= 3 || (g.words.map(x => x.w).join(' ').length + w.w.length > 16) || (prev && w.s - prev.e > 0.22) || (prev && prev.act !== w.act);
    if (brk) { g = { words: [] }; GROUPS.push(g); }
    g.words.push(w);
  });
  GROUPS.forEach((g, i) => { g.s = g.words[0].s - 0.05; const nx = GROUPS[i + 1]; g.e = nx && nx.words[0].s - g.words.at(-1).e < 0.7 ? nx.words[0].s - 0.05 : g.words.at(-1).e + 0.35; });
  return { bounds: BOUNDS, ev: EV, groups: GROUPS.length, total: TOTAL, hits: HITS, pops: POPS.map(p => ({ type: p.type, t: p.t, scene: p.scene, word: p.word || null })) };
}

function sceneAt(t) { for (let i = 0; i < 6; i++) if (t < BOUNDS[i + 1]) return i; return 5; }

function drawPanelScene(i, T) {
  const lt = T - BOUNDS[i], d = BOUNDS[i + 1] - BOUNDS[i];
  ctx.save(); ctx.translate(PANEL.x, PANEL.y);
  ctx.beginPath(); ctx.rect(0, 0, PW, PH); ctx.clip();
  SCENES[i].fn(lt, d, T);
  crossBolts(i, T);
  drawPops(i, T);
  // flash de impacto blanco/verde al entrar en la escena y en golpes fuertes
  const fl = T - BOUNDS[i];
  if (i > 0 && fl >= 0 && fl < 0.22) { ctx.fillStyle = (i % 2 ? 'rgba(0,255,136,' : 'rgba(255,255,255,') + (0.85 * (1 - fl / 0.22)) + ')'; ctx.fillRect(0, 0, PW, PH); }
  for (const h of HITS) { const k = T - h.t; if (h.a >= 1 && k >= 0 && k < 0.12) { ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - k / 0.12)})`; ctx.fillRect(0, 0, PW, PH); } }
  // trama halftone + viñeta
  ctx.fillStyle = halftonePattern(); ctx.fillRect(0, 0, PW, PH);
  const v = ctx.createRadialGradient(PW / 2, PH / 2, PH * 0.35, PW / 2, PH / 2, PH * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, PW, PH);
  ctx.restore();
}

function panelFrame(rot) {
  ctx.save(); ctx.translate(PANEL.x + PW / 2, PANEL.y + PH / 2); ctx.rotate(rot); ctx.translate(-PW / 2, -PH / 2);
  ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.strokeRect(-5, -5, PW + 10, PH + 10);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-12, -12, PW + 24, PH + 24);
  ctx.restore();
}

function header(T, si) {
  // Etiqueta superior centrada en Y = 350
  const s = 'ANTES DE DOOMSDAY  ·  PARTE 1 / 3', size = 46, w = measure(s, size) + 60;
  const k = easeOutBack(T / 0.5);
  ctx.save(); ctx.translate(CX, 350); ctx.rotate(-0.015); ctx.scale(k, k);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -30 + 7, w, 60, 12); ctx.fill();
  ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-w / 2, -30, w, 60, 12); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctext(s, CX, 352, { size, fill: INK, lw: 0, rot: -0.015, scale: k });
  // Caja de narración de la escena (Y ≈ 425)
  const lt = T - BOUNDS[si], cap = SCENES[si].cap, cs = 40, cw = measure(cap, cs) + 50;
  const kc = easeOutBack((lt - 0.15) / 0.4);
  ctx.save(); ctx.translate(CX + lerp(-700, 0, kc), 428); ctx.rotate(0.012);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(-cw / 2, -26, cw, 52); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SCENES[si].accent; ctx.fillRect(-cw / 2 + 3, 18, cw - 6, 6);
  ctext(cap, 0, 1, { size: cs, fill: INK, lw: 0 });
  ctx.restore();
}

function subtitles(T, si) {
  const g = GROUPS.find(g => T >= g.s && T < g.e); if (!g) return;
  const hl = SCENES[si].hl, Y = 1220;
  let size = 92; const space = 26;
  const words = g.words.map(w => w.w.toUpperCase());
  let widths = words.map(w => measure(w, size, 'Anton'));
  let total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  const maxW = 690; if (total > maxW) { const f = maxW / total; size *= f; widths = widths.map(x => x * f); total = maxW; }
  const ke = lerp(0.82, 1, easeOut((T - g.s) / 0.16)); // entrada sin sobrepaso: nunca excede el ancho
  const act = g.words.map((w, i) => T >= w.s - 0.03 && (T < w.e + 0.08 || (i === g.words.length - 1 && T < g.e)) && !(g.words[i + 1] && T >= g.words[i + 1].s - 0.03));
  const sc = g.words.map((w, i) => act[i] ? 1.08 + 0.14 * Math.max(0, 1 - (T - w.s) / 0.16) : 1);
  const ws = widths.map((w, i) => w * sc[i]);
  const tot = ws.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  const fit = Math.min(1, 680 / tot);
  ctx.save(); ctx.translate(CX, Y + lerp(24, 0, easeOut((T - g.s) / 0.16))); ctx.scale(ke * fit, ke * fit);
  let x = -tot / 2;
  g.words.forEach((w, i) => {
    const cx = x + ws[i] / 2;
    ctext(words[i], cx, 0, {
      font: 'Anton', size, fill: act[i] ? hl : '#ffffff', stroke: '#000', lw: 16, scale: sc[i],
      shadow: 'rgba(0,0,0,0.85)', sdx: 0, sdy: 7, glow: act[i] ? (hl === GRN ? 'rgba(0,255,136,0.6)' : 'rgba(255,214,10,0.45)') : null, glowBlur: 20,
    });
    x += ws[i] + space;
  });
  ctx.restore();
}

function renderFrame(T) {
  CUR_T = T;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; noGlow();
  const si = sceneAt(T);
  // fondo general (sin contenido fuera de la zona segura)
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#07070c'); bg.addColorStop(0.5, '#0d0d16'); bg.addColorStop(1, '#07070c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // TODO el contenido queda recortado a la zona segura (X 120..930, Y 300..1380)
  ctx.save(); ctx.beginPath(); ctx.rect(SAFE.x0, SAFE.y0, SAFE.x1 - SAFE.x0, SAFE.y1 - SAFE.y0); ctx.clip();
  // página cómic dentro de la zona segura
  ctx.save(); ctx.beginPath(); ctx.roundRect(SAFE.x0, SAFE.y0, SAFE.x1 - SAFE.x0, SAFE.y1 - SAFE.y0, 22); ctx.clip();
  const pg = ctx.createRadialGradient(CX, 800, 50, CX, 800, 800); pg.addColorStop(0, SCENES[si].accent + '40'); pg.addColorStop(1, '#0d0d16');
  ctx.fillStyle = pg; ctx.fillRect(SAFE.x0, SAFE.y0, 810, 1080);
  ctx.fillStyle = halftonePattern(); ctx.globalAlpha = 0.9; ctx.fillRect(SAFE.x0, SAFE.y0, 810, 1080); ctx.globalAlpha = 1;
  ctx.restore();

  // panel principal con transición de página
  const rot = [-0.012, 0.01, -0.008, 0.012, -0.01, 0.008][si];
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.translate(14, 16); ctx.fillRect(PANEL.x - 12, PANEL.y - 12, PW + 24, PH + 24); ctx.restore();
  const TR = 0.3; let flip = null;
  ctx.save(); ctx.beginPath(); ctx.rect(PANEL.x - 24, PANEL.y - 24, PW + 48, PH + 48); ctx.clip();
  for (let b = 1; b < 6; b++) { const tb = BOUNDS[b]; if (T >= tb - 0.05 && T < tb - 0.05 + TR) flip = { from: b - 1, k: (T - (tb - 0.05)) / TR }; }
  ctx.save(); ctx.translate(PANEL.x + PW / 2, PANEL.y + PH / 2); ctx.rotate(rot); ctx.translate(-PANEL.x - PW / 2, -PANEL.y - PH / 2);
  drawPanelScene(si, T);
  if (flip) {
    // la página anterior gira como hoja de cómic revelando la nueva
    const k = ease(flip.k), sx = Math.cos(k * Math.PI / 2);
    ctx.save(); ctx.translate(PANEL.x, 0); ctx.transform(sx, -0.12 * Math.sin(k * Math.PI), 0, 1, 0, 0); ctx.translate(-PANEL.x, 0);
    drawPanelScene(flip.from, BOUNDS[flip.from + 1] - 0.06);
    ctx.fillStyle = `rgba(255,255,255,${0.5 * k})`; ctx.fillRect(PANEL.x, PANEL.y, PW, PH);
    ctx.restore();
    speedLines(PANEL.x + PW * sx, PANEL.y + PH / 2, 20, 500, 30, 'rgba(255,255,255,0.5)', 3, 1 - flip.k);
  }
  ctx.restore(); ctx.restore();
  panelFrame(rot);

  header(T, si);
  subtitles(T, si);

  // barra de progreso (dentro de la zona segura)
  const px0 = 170, px1 = 880, py = 1345;
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(px0, py, px1 - px0, 10, 5); ctx.fill();
  ctx.fillStyle = SCENES[si].hl; ctx.beginPath(); ctx.roundRect(px0, py, (px1 - px0) * clamp(T / TOTAL), 10, 5); ctx.fill();
  ctx.restore(); // fin del recorte de zona segura
  // fundido final
  if (T > TOTAL - 0.6) { ctx.fillStyle = `rgba(0,0,0,${clamp((T - TOTAL + 0.6) / 0.6)})`; ctx.fillRect(0, 0, W, H); }
}

window.setup = setup;
window.renderFrame = renderFrame;
window.fontsReady = async () => { await document.fonts.load('80px Bangers'); await document.fonts.load('80px Anton'); return document.fonts.check('80px Bangers') && document.fonts.check('80px Anton'); };

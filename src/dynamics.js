// ===== Dinamismo v2: golpes de cámara, viñetas pop-up, onomatopeyas y rayos =====
let CUR_T = 0, HITS = [], POPS = [];

// Palabras clave que disparan zoom-punch + sacudida
const KEYWORDS = ['avengers', 'doomsday', 'marvel', 'quédate', '3 partes', 'absolutamente', 'parte', 'multiverso', 'endgame', 'vengadores', 'separaron',
  'líderes', 'caos', 'tierra', 'loki', 'destruir', 'telar', 'tiempo', 'sacrificó', 'dios', 'historias', 'manos', 'árbol', 'gigante', 'infinitas', 'vivir',
  'problema', 'universos', 'control', 'chocar', 'colisionan', 'incursión', 'catastrófico', 'destruye', 'completo', 'strange', 'cruzar', 'magia', 'oscura',
  'grieta', 'mundo', 'deadpool', 'wolverine', 'tejido', 'salvar', 'destrucción', 'fracturado', 'equipo', 'proteja', 'realidad', 'alguien', 'notar', 'guarda',
  '2', 'villano', 'rostro', 'iron', 'man', 'porque'];
const BIG = ['doomsday', 'loki', 'incursión', 'destruye', 'strange', 'grieta', 'deadpool', 'wolverine', 'fracturado', 'iron', 'porque', 'multiverso'];

function buildHits(words, total) {
  const h = [];
  for (const w of words) { const k = w.w.toLowerCase(); if (KEYWORDS.includes(k)) h.push({ t: w.s, a: BIG.includes(k) ? 1 : 0.55 }); }
  BOUNDS.slice(1, 6).forEach(b => h.push({ t: b, a: 0.9 }));
  h.sort((a, b) => a.t - b.t);
  // regla: nunca más de 1.5 s sin un golpe de cámara
  const out = []; let last = 0;
  for (const x of h.concat([{ t: total, a: 0 }])) {
    while (x.t - last > 1.5) { last += 1.35; out.push({ t: last, a: 0.35 }); }
    if (x.a > 0) { if (out.length && x.t - out.at(-1).t < 0.18) out.at(-1).a = Math.max(out.at(-1).a, x.a); else out.push(x); }
    last = Math.max(last, x.t);
  }
  out.forEach((x, i) => x.dir = i % 2 ? 1 : -1);
  return out;
}
function punch(T) {
  const p = { z: 0, sx: 0, sy: 0, r: 0 };
  for (let i = HITS.length - 1; i >= 0; i--) {
    const k = T - HITS[i].t; if (k < 0) continue; if (k > 0.9) break;
    const a = HITS[i].a;
    p.z += 0.075 * a * Math.exp(-k * 7) * (k < 0.05 ? k / 0.05 : 1);
    const s = 16 * a * Math.exp(-k * 9);
    p.sx += Math.sin(k * 70 + i) * s; p.sy += Math.cos(k * 63 + i) * s;
    p.r += 0.014 * a * HITS[i].dir * Math.exp(-k * 6);
  }
  return p;
}

// ---- Viñetas secundarias (pop-ups cada 3 s) y onomatopeyas entre ellas ----
const SLOT = { TL: [18, 18], TR: [500, 18], BL: [18, 410], BR: [500, 410] };
const IW = 252, IH = 192;
function insetFace(fn, opt, s, fx, fy, bg1, bg2, sil) {
  return (w, h, T) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w); g.addColorStop(0, bg1); g.addColorStop(1, bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    speedLines(w / 2, h / 2, 40, 300, 40, 'rgba(255,255,255,0.18)', 5, 1, T * 4);
    ctx.save(); ctx.translate(w / 2, h / 2 + 6); const zz = s * (1 + 0.04 * Math.sin(T * 6)); ctx.scale(zz, zz); ctx.translate(-fx, -fy);
    if (sil) silhouette(() => fn(T, opt), sil, 22); else fn(T, typeof opt === 'function' ? opt(T) : opt);
    ctx.restore();
  };
}
function insetFx(draw, bg) { return (w, h, T) => { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); draw(w, h, T); }; }

const SCENE_POP = [
  { slots: ['BL'], onoPos: [[640, 330], [130, 330]], onos: ['¡BOOM!', '¡KRAK!', '¡ZAP!'],
    insets: [insetFace(drawLoki, { lit: 1 }, 1.25, 0, -20, '#6a3ab0', '#0a0614'), insetFace(drawStrange, {}, 1.4, 0, 0, '#6a3ab0', '#0a0614'), insetFace(drawWolverine, {}, 1.4, 0, -10, '#6a3ab0', '#0a0614'), insetFace(drawDeadpool, {}, 1.4, 0, -10, '#6a3ab0', '#0a0614')] },
  { slots: ['TL', 'TR', 'BR', 'BL'], onos: ['¡FWOOSH!', '¡CRACK!', '¡ZAAAP!', '¡KRAK!'],
    insets: [insetFace(drawLoki, { lit: 1 }, 1.6, 0, 5, '#0f5a3a', '#03100a'),
      insetFx((w, h, T) => { ctx.save(); ctx.translate(w / 2, h * 1.25); ctx.scale(0.55, 0.55); ctx.translate(-385, -700); cosmicTree(1, T); ctx.restore(); }, '#041a10'),
      insetFace(drawLoki, { lit: 1 }, 1.5, 250, 70, '#0f5a3a', '#03100a'),
      insetFace(drawLoki, { lit: 1 }, 1.7, -40, -170, '#5a4a0f', '#100c03')] },
  { slots: ['TL', 'TR'], onoPos: [[120, 300], [650, 300]], onos: ['¡KRAKOOM!', '¡CRACK!', '¡BOOM!'],
    insets: [insetFx((w, h, T) => planet(w / 2 + 40, h / 2 + 30, 150, T, { ocean: '#1b5fbf', ocean2: '#4aa3ff', land: '#3fa34d', atm: '#6fc3ff' }, smooth(EV.colisionan - 0.4, EV.incursion + 0.8, T), 1, -1), '#0a0410'),
      insetFx((w, h, T) => planet(w / 2 - 40, h / 2 + 30, 150, T, { ocean: '#0f7f86', ocean2: '#45d1c7', land: '#c9a24a', atm: '#ff9a6a' }, smooth(EV.colisionan - 0.4, EV.incursion + 0.8, T), 2, 1), '#100404')] },
  { slots: ['TL', 'TR'], onoPos: [[150, 520], [620, 520]], onos: ['¡ZWAAM!', '¡FZZT!', '¡CRACK!'],
    insets: [insetFace(drawStrange, () => ({ eye3: smooth(EV.magia - 0.2, EV.magia + 0.6, CUR_T) }), 1.55, 0, 5, '#3a1460', '#0a0414'),
      insetFx((w, h, T) => mandala(w / 2, h / 2, 82, T * 7, 1), '#1a0828')] },
  { slots: ['BL', 'BR'], onoPos: [[385, 545]], onos: ['¡SLASH!', '¡BAM!', '¡SNIKT!'],
    insets: [insetFace(drawDeadpool, { katana: 1, turn: -1 }, 2.1, 0, -10, '#ff4d5e', '#5a0612'),
      insetFace(drawWolverine, { claws: 1, turn: 1 }, 2.1, 0, -10, '#ffe680', '#5a4206'),
      insetFace(drawWolverine, { claws: 1 }, 1.2, 240, 40, '#9ab8ff', '#0a1440')] },
  { slots: ['TL', 'TR'], onoPos: [[120, 300], [650, 300]], onos: ['¡CRACK!', '¡BZZZT!', '¡BOOM!', '¡KRAKOOM!'],
    insets: [insetFace(drawDoom, { eyes: 1 }, 1.9, 0, -30, '#0a4a2a', '#010402'),
      insetFx((w, h, T) => { rift(w / 2, h / 2, 260, 60, T, '#18ff8c', '#0a7a44', 3); bolt(0, h * 0.3, w, h * 0.7, Math.floor(T * 12), GRN, 3, 5, 60); }, '#010805'),
      insetFace(drawDoom, { eyes: 1 }, 1.4, 0, 30, '#0a4a2a', '#010402')] },
];

// Programa de eventos pop (determinista; también se exporta para el audio)
function buildPops() {
  const P = [];
  for (let i = 0; i < 6; i++) {
    const a = BOUNDS[i], b = i === 5 ? EV.porqueEnd + 0.3 : BOUNDS[i + 1], sp = SCENE_POP[i]; let k = 0, ni = 0, no = 0;
    for (let t = a + 0.8; t < b - 0.9; t += 1.5, k++) {
      if (k % 2 === 0) {
        const slot = sp.slots[ni % sp.slots.length];
        P.push({ type: 'inset', t, end: Math.min(t + 2.6, b - 0.1), scene: i, slot, idx: ni % sp.insets.length, rot: (ni % 2 ? 1 : -1) * 0.05 }); ni++;
      } else {
        const prev = P.at(-1); let pos;
        if (sp.onoPos) pos = sp.onoPos[no % sp.onoPos.length];
        else { const s = prev && prev.slot ? prev.slot : 'TL'; pos = [s[1] === 'L' ? 620 : 150, s[0] === 'T' ? 500 : 110]; }
        P.push({ type: 'ono', t, end: t + 1.35, scene: i, word: sp.onos[no % sp.onos.length], x: pos[0], y: pos[1], rot: (no % 2 ? 0.14 : -0.14) }); no++;
      }
    }
  }
  return P;
}

function drawInset(p, T) {
  const k = T - p.t, out = clamp((p.end - T) / 0.2);
  const sc = easeOutBack(k / 0.28) * (0.3 + 0.7 * out) * (1 + 0.02 * Math.sin(T * 9));
  const [x, y] = SLOT[p.slot];
  ctx.save(); ctx.globalAlpha = clamp(out * 2);
  ctx.translate(x + IW / 2, y + IH / 2 + Math.sin(T * 5) * 3); ctx.rotate(p.rot + 0.03 * Math.sin(T * 4)); ctx.scale(sc, sc); ctx.translate(-IW / 2, -IH / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(10, 12, IW, IH);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, IW, IH); ctx.clip();
  SCENE_POP[p.scene].insets[p.idx](IW, IH, T);
  ctx.fillStyle = halftonePattern(); ctx.fillRect(0, 0, IW, IH);
  if (k < 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - k / 0.15})`; ctx.fillRect(0, 0, IW, IH); }
  ctx.restore();
  ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.strokeRect(0, 0, IW, IH);
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-6, -6, IW + 12, IH + 12);
  ctx.restore();
}
function drawOno(p, T) {
  const k = T - p.t; if (k < 0 || T > p.end) return;
  const out = clamp((p.end - T) / 0.25);
  const bounce = Math.abs(Math.sin(k * 9)) * Math.exp(-k * 4) * 26;
  const sc = easeOutBack(k / 0.22) * (0.6 + 0.4 * out) * (1 + 0.05 * Math.sin(T * 22));
  const cols = [[YEL, '#C8102E'], ['#fff', '#111'], ['#00FF88', '#073'], ['#ff6a1f', '#111']];
  const [f, s] = cols[(p.word.length + p.scene) % cols.length];
  const hw = measure(p.word, Math.min(72, 72 * 250 / measure(p.word, 72))) / 2 + 30;
  ctx.save(); ctx.globalAlpha = out; ctx.translate(clamp(p.x, hw, PW - hw), p.y - bounce); ctx.rotate(p.rot); ctx.scale(sc, sc);
  burst(0, 0, 70, 150, 12, 'rgba(255,255,255,0.9)', p.word.length * 7 + p.scene, 5);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = out;
  const size = Math.min(72, 72 * 250 / measure(p.word, 72));
  const half = measure(p.word, size) / 2 + 30, px = clamp(p.x, half, PW - half);
  ctext(p.word, px, p.y - bounce, { size, fill: f, rot: p.rot, scale: sc, lw: 12, shadow: s, sdx: 5, sdy: 6 });
  ctx.restore();
}
function drawPops(si, T) {
  for (const p of POPS) {
    if (p.scene !== si || T < p.t || T > p.end) continue;
    if (p.type === 'inset') drawInset(p, T); else drawOno(p, T);
  }
}

// Rayos eléctricos que cruzan la viñeta
const BOLT_COL = ['#bcd4ff', '#00FF88', '#ff7a3a', '#d070ff', '#fff3b0', '#00FF88'];
function crossBolts(si, T) {
  const slot = Math.floor(T / 0.8), ph = T - slot * 0.8, R = mulberry(slot * 31 + 7);
  if (R() < 0.45 || ph > 0.16) return;
  const y1 = R() * PH, y2 = R() * PH, l2r = R() > 0.5;
  ctx.save(); ctx.globalAlpha = 1 - ph / 0.16;
  bolt(l2r ? -20 : PW + 20, y1, l2r ? PW + 20 : -20, y2, slot, BOLT_COL[si], 3.5, 6, 120);
  ctx.restore();
}

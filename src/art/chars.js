// ===== Personajes: rostros y piezas reutilizables (estilo cómic, cel-shading) =====

// Rostro genérico en coordenadas locales (centro de la cara ≈ 0,0; barbilla ≈ y 160)
function facePath(o) {
  const c = o.turn * 34, soft = o.soft ? 1 : 0;
  const jw = o.soft ? 86 : 100, chinW = o.soft ? 30 : 46, chinY = o.soft ? 150 : 162;
  const top = o.top ?? -150;
  return P(`M ${-108 + c * 0.25},${top + 70}
    C ${-118 + c * 0.2},${-10} ${-114 + c * 0.3},${40} ${-jw + c * 0.45},${o.soft ? 92 : 86}
    C ${-80 + c * 0.6},${120} ${-chinW + c * 0.9},${chinY - 4} ${c},${chinY}
    C ${chinW + c * 0.9},${chinY - 4} ${80 + c * 0.6},${120} ${jw + c * 0.45},${o.soft ? 92 : 86}
    C ${114 + c * 0.3},${40} ${118 + c * 0.2},${-10} ${108 + c * 0.25},${top + 70}
    C ${104},${top - 10} ${60},${top - 40} ${0},${top - 42}
    C ${-60},${top - 40} ${-104},${top - 10} ${-108 + c * 0.25},${top + 70} Z`);
}
function eye(x, y, w, o, side) {
  const h = w * 0.42 * (o.open ?? 1);
  const p = P(`M ${x - w / 2},${y} C ${x - w / 4},${y - h} ${x + w / 4},${y - h * 1.05} ${x + w / 2},${y - 2} C ${x + w / 4},${y + h * 0.55} ${x - w / 4},${y + h * 0.6} ${x - w / 2},${y} Z`);
  fillP(p, o.sclera || '#ece6dc');
  clipped(p, () => {
    const ix = x + (o.lookX || 0) * w * 0.28, iy = y + (o.lookY || 0) * h * 0.5 - h * 0.05;
    circle(ix, iy, w * 0.27, o.iris || '#4a7fb5');
    circle(ix, iy, w * 0.27, null, 2, 'rgba(0,0,0,.6)');
    circle(ix, iy, w * 0.13, '#05070a');
    circle(ix - w * 0.08, iy - w * 0.09, w * 0.06, 'rgba(255,255,255,.95)');
    fillP(P(`M ${x - w},${y - h * 2} L ${x + w},${y - h * 2} L ${x + w},${y - h * 0.25} C ${x},${y - h * 0.65} ${x},${y - h * 0.65} ${x - w},${y - h * 0.25} Z`), 'rgba(0,0,0,.28)');
  });
  // párpado superior grueso
  const lid = P(`M ${x - w / 2 - 4},${y + 1} C ${x - w / 4},${y - h - 2} ${x + w / 4},${y - h * 1.1 - 2} ${x + w / 2 + 3},${y - 3}`);
  ink(lid, 6); ink(P(`M ${x - w / 2 + 6},${y + 3} C ${x - w / 4},${y + h * 0.62} ${x + w / 4},${y + h * 0.58} ${x + w / 2 - 4},${y + 1}`), 2.4, 'rgba(5,7,12,.8)');
  if (o.lashes) { for (let i = 0; i < 4; i++) { const xx = x + side * (w / 2 - 2 - i * 5); line(xx, y - h * 0.7 + i * 2 - 4, xx + side * 9, y - h * 0.95 + i * 3 - 10, 2.6, INK); } }
}
function brow(x, y, w, ang, side, col = INK, thick = 11) {
  // ang>0 => ceño fruncido (extremo interior abajo)
  const xi = x - side * w / 2, xo = x + side * w / 2;
  const p = P(`M ${xi},${y + ang * 10} C ${x},${y - 8 + ang * 2} ${x},${y - 10} ${xo},${y - 2} L ${xo},${y - 2 + thick * 0.4} C ${x},${y - 10 + thick} ${x},${y + thick - 6} ${xi},${y + ang * 10 + thick} Z`);
  fillP(p, col); ink(p, 2);
}
function drawFace(o) {
  const c = o.turn * 34, ld = o.lightDir ?? 1;
  const f = facePath(o);
  fillP(f, o.skin);
  // luz de contorno (rim light)
  clipped(f, () => {
    ctx.fillStyle = o.rim || 'rgba(120,200,255,.9)'; ctx.fillRect(-200, -300, 400, 520);
    ctx.save(); ctx.translate(-ld * (o.rimW ?? 10), 4); fillP(f, o.skin); ctx.restore();
    // sombra cel (lado opuesto a la luz)
    const sx = -ld * 20 + c * 0.6;
    fillP(P(`M ${-ld * 200},-260 L ${sx + ld * 4},-260 C ${sx - ld * 30},-120 ${sx + ld * 18},-40 ${sx - ld * 6},10 C ${sx - ld * 22},60 ${sx + ld * 30},110 ${c + ld * 8},200 L ${-ld * 200},200 Z`), o.shadow);
    // sombra bajo las cejas / casco
    fillP(P(`M -130,-70 C -60,-48 60,-48 130,-70 L 130,-36 C 60,-40 -60,-40 -130,-36 Z`), o.shadow);
    // mejillas / pómulos
    fillP(P(`M ${-82 + c * 0.5},${30} C ${-66 + c * 0.5},${62} ${-56 + c * 0.6},${70} ${-40 + c * 0.7},${76} C ${-60 + c * 0.5},${60} ${-70 + c * 0.5},${44} ${-82 + c * 0.5},${30} Z`), o.shadow);
    fillP(P(`M ${82 + c * 0.5},${30} C ${66 + c * 0.5},${62} ${56 + c * 0.6},${70} ${40 + c * 0.7},${76} C ${60 + c * 0.5},${60} ${70 + c * 0.5},${44} ${82 + c * 0.5},${30} Z`), o.shadow);
    // sombra del cuello bajo barbilla
    fillP(P(`M ${-60 + c},${140} C ${-30 + c},${170} ${30 + c},${170} ${60 + c},${140} L 80,240 L -80,240 Z`), o.shadow);
    if (o.extraShade) o.extraShade();
  });
  ink(f, 6);
  // ojos y cejas
  const ey = o.eyeY ?? -18, wL = 42 * (1 + 0.22 * o.turn), wR = 42 * (1 - 0.22 * o.turn);
  const exL = -46 + c * 1.05, exR = 46 + c * 1.05;
  if (o.patch !== 'L') eye(exL, ey, wL, o, -1);
  if (o.patch !== 'R') eye(exR, ey, wR, o, 1);
  const ang = o.anger ?? 0.6, by = ey - 30 - (o.browUp || 0);
  if (!o.noBrows) { brow(exL, by, wL + 16, ang, -1, o.browCol, o.browThick); brow(exR, by, wR + 16, ang, 1, o.browCol, o.browThick); }
  // nariz
  const nx = c * 1.15;
  ink(P(`M ${nx - 6 * ld},${-8} C ${nx - 10 * ld},${18} ${nx + o.turn * 12 - 2},${36} ${nx + o.turn * 16},${48}`), 3.5, 'rgba(5,7,12,.85)');
  fillP(P(`M ${nx - 22},${48} C ${nx - 12},${58} ${nx + 12},${58} ${nx + 22},${48} C ${nx + 14},${54} ${nx - 14},${54} ${nx - 22},${48} Z`), o.shadow);
  ink(P(`M ${nx - 20 + o.turn * 6},${46} C ${nx - 14},${56} ${nx - 6},${52} ${nx - 2},${54}`), 3, INK);
  ink(P(`M ${nx + 20 + o.turn * 6},${46} C ${nx + 14},${56} ${nx + 6},${52} ${nx + 2},${54}`), 3, INK);
  // boca
  const my = o.mouthY ?? 92, mx = c * 1.1, mw = o.soft ? 30 : 36, dn = o.mouthDown ?? 3;
  if (o.lips) {
    fillP(P(`M ${mx - mw},${my} C ${mx - 14},${my - 9} ${mx - 4},${my - 6} ${mx},${my - 4} C ${mx + 4},${my - 6} ${mx + 14},${my - 9} ${mx + mw},${my} C ${mx + 14},${my + 15} ${mx - 14},${my + 15} ${mx - mw},${my} Z`), o.lips);
    fillP(P(`M ${mx - mw},${my} C ${mx - 10},${my + 13} ${mx + 10},${my + 13} ${mx + mw},${my} C ${mx + 10},${my + 6} ${mx - 10},${my + 6} ${mx - mw},${my} Z`), 'rgba(0,0,0,.25)');
  }
  if (o.mouthOpen) {
    const mo = P(`M ${mx - mw + 6},${my} C ${mx - 10},${my - 6} ${mx + 10},${my - 6} ${mx + mw - 6},${my} C ${mx + 10},${my + o.mouthOpen} ${mx - 10},${my + o.mouthOpen} ${mx - mw + 6},${my} Z`);
    fillP(mo, '#2a0c0c'); fillP(P(`M ${mx - mw + 10},${my - 1} L ${mx + mw - 10},${my - 1} L ${mx + mw - 14},${my + 5} L ${mx - mw + 14},${my + 5} Z`), '#e8e0d4'); ink(mo, 3);
  } else ink(P(`M ${mx - mw},${my + dn} C ${mx - 12},${my - 2} ${mx + 12},${my - 2} ${mx + mw},${my + dn}`), 4.5);
  if (!o.soft) ink(P(`M ${mx - 12},${my + 26} C ${mx - 4},${my + 30} ${mx + 4},${my + 30} ${mx + 12},${my + 26}`), 3, 'rgba(5,7,12,.6)');
  if (!o.soft && o.cleft) ink(P(`M ${c},${150} L ${c},${136}`), 3, 'rgba(5,7,12,.7)');
  return f;
}
function ear(x, y, s, skin, shadow) {
  const p = P(`M ${x},${y - 34 * s} C ${x + 26 * s},${y - 40 * s} ${x + 30 * s},${y + 10 * s} ${x + 6 * s},${y + 38 * s} C ${x},${y + 30 * s} ${x - 4 * s},${y} ${x},${y - 34 * s} Z`);
  fillP(p, skin); clipped(p, () => fillP(P(`M ${x + 4 * s},${y - 20 * s} C ${x + 18 * s},${y - 16 * s} ${x + 16 * s},${y + 14 * s} ${x + 6 * s},${y + 24 * s} Z`), shadow)); ink(p, 5);
}

// ---------- Steve Rogers (traje sigiloso de SHIELD) ----------
const STEVE = { skin: '#e2b28c', shadow: '#a36e50', navy: '#1b2a4a', navyD: '#0c1428', navyL: '#3a5687', silver: '#c9d0da' };
function steveHead(o = {}) {
  const turn = o.turn ?? 0, c = turn * 34, ld = o.lightDir ?? 1, rim = o.rim || 'rgba(140,215,255,.95)';
  // cuello
  shape(`M -62,90 L -70,230 L 70,230 L 62,90 Z`, STEVE.navyD, 5);
  drawFace({ turn, skin: STEVE.skin, shadow: STEVE.shadow, rim, lightDir: ld, iris: '#3f7cc0', anger: o.anger ?? 0.7, lookX: o.lookX ?? 0, lookY: o.lookY ?? 0, cleft: true, browUp: o.browUp, top: -150, ...(o.face || {}) });
  // casco
  const hp = P(`M -128,80 L -126,-50 C -124,-150 -74,-200 ${c * 0.3},-204 C 74,-200 124,-150 126,-50 L 128,80 C 120,94 104,94 98,80 L 94,-30 C 88,-54 60,-66 ${c * 0.8},-68 C -60,-66 -88,-54 -94,-30 L -98,80 C -104,94 -120,94 -128,80 Z`);
  fillP(hp, lg(-120, -200, 120, 80, [[0, STEVE.navyL], [0.45, STEVE.navy], [1, STEVE.navyD]]));
  clipped(hp, () => {
    fillP(P(`M ${-ld * 140},-260 L ${-ld * 20 + c},-260 C ${-ld * 40 + c},-120 ${-ld * 60},0 ${-ld * 70},120 L ${-ld * 140},120 Z`), 'rgba(4,8,20,.6)');
    ctx.globalCompositeOperation = 'screen';
    fillP(P(`M ${ld * 60},-190 C ${ld * 110},-160 ${ld * 126},-100 ${ld * 124},-40 L ${ld * 112},-40 C ${ld * 112},-100 ${ld * 96},-150 ${ld * 54},-180 Z`), rim);
    ctx.globalCompositeOperation = 'source-over';
    // costura central y paneles
    ink(P(`M ${c * 0.3},-204 C ${c * 0.5},-170 ${c * 0.7},-140 ${c * 0.8},-150`), 2, 'rgba(160,190,230,.35)');
    ink(P(`M -118,-60 C -110,-10 -108,30 -112,80`), 3, 'rgba(160,190,230,.35)');
    ink(P(`M 118,-60 C 110,-10 108,30 112,80`), 3, 'rgba(160,190,230,.35)');
  });
  ink(hp, 6);
  // protector de oreja
  [-1, 1].forEach(s => { const e = circle(s * 116 + c * 0.2, 0, 22, lg(0, -22, 0, 22, [[0, '#5d77a6'], [1, '#18233c']]), 4); });
  // la "A" blanca
  withT(c * 0.75, -128, 1, 0, () => {
    const A = P('M -26,30 L -6,-34 L 6,-34 L 26,30 L 12,30 L 7,14 L -7,14 L -12,30 Z M -4,2 L 4,2 L 0,-14 Z');
    fillP(A, '#eef2f7'); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(P('M 0,-34 L 6,-34 L 26,30 L 12,30 Z')); ink(A, 4);
  });
}
function steveTorso(o = {}) {
  // origen: base del cuello (0,0). Hombros ~ ±250
  const ld = o.lightDir ?? 1, rim = o.rim || 'rgba(140,215,255,.9)';
  const body = P(`M -70,-10 C -140,0 -230,10 -262,60 C -290,110 -292,200 -280,320 L -250,900 L 250,900 L 280,320 C 292,200 290,110 262,60 C 230,10 140,0 70,-10 Z`);
  fillP(body, lg(-260, 0, 260, 600, [[0, STEVE.navyL], [0.35, STEVE.navy], [1, STEVE.navyD]]));
  clipped(body, () => {
    fillP(P(`M ${-ld * 400},-50 L ${-ld * 150},-50 C ${-ld * 120},200 ${-ld * 160},500 ${-ld * 120},950 L ${-ld * 400},950 Z`), 'rgba(3,6,16,.55)');
    // paneles del traje: hombreras y franjas
    [-1, 1].forEach(s => {
      shape(`M ${s * 80},10 C ${s * 170},12 ${s * 240},40 ${s * 268},90 C ${s * 240},84 ${s * 180},70 ${s * 110},74 Z`, s === ld ? '#4a6798' : '#22355a', 4);
      ink(P(`M ${s * 150},120 C ${s * 160},300 ${s * 150},500 ${s * 130},900`), 10, 'rgba(10,16,32,.9)');
      ink(P(`M ${s * 150},120 C ${s * 160},300 ${s * 150},500 ${s * 130},900`), 4, 'rgba(170,190,220,.55)');
    });
    // costuras horizontales (abdomen)
    for (let i = 0; i < 4; i++) ink(P(`M -150,${470 + i * 80} C -60,${482 + i * 80} 60,${482 + i * 80} 150,${470 + i * 80}`), 4, 'rgba(5,8,18,.7)');
    // cinturones / correas
    ink(P(`M -260,640 C -100,664 100,664 260,640`), 26, '#2a3448'); ink(P(`M -260,640 C -100,664 100,664 260,640`), 3, 'rgba(180,200,230,.45)');
    ctx.globalCompositeOperation = 'screen';
    ink(P(`M ${ld * 250},70 C ${ld * 286},150 ${ld * 282},300 ${ld * 262},600`), 12, rim);
    ctx.globalCompositeOperation = 'source-over';
  });
  ink(body, 6);
  // estrella plateada
  const st = starPath(0, 230, 112, 46);
  fillP(st, lg(-100, 130, 100, 330, [[0, '#ffffff'], [0.45, '#cfd6e0'], [0.55, '#8c96a6'], [1, '#e6ebf2']]));
  clipped(st, () => fillP(P('M -120,230 L 0,120 L 0,350 Z'), 'rgba(40,50,70,.25)'));
  ink(st, 6);
  ink(P('M 0,130 L 0,330'), 2, 'rgba(60,70,90,.5)');
}

// ---------- Escudo de vibranio ----------
function shield(R, o = {}) {
  const t = o.t || 0, ld = o.lightDir ?? 1;
  const rings = [[1, '#b5121f', '#6d0710', '#ff5a5a'], [0.8, '#d6dbe3', '#7f8896', '#ffffff'], [0.62, '#b5121f', '#6d0710', '#ff5a5a'], [0.44, '#183c8c', '#0a1d4d', '#6f9dff']];
  const outer = new Path2D(); outer.arc(0, 0, R, 0, Math.PI * 2);
  rings.forEach(([k, base, dark, hi]) => {
    const p = new Path2D(); p.arc(0, 0, R * k, 0, Math.PI * 2);
    fillP(p, rg(-R * k * 0.35 * ld, -R * k * 0.4, R * k * 0.1, R * k * 1.05, [[0, hi], [0.35, base], [1, dark]]));
    clipped(p, () => { ctx.globalAlpha = 0.55; fillP(P(`M ${-R},${R * 0.2} L ${R},${-R * 0.55} L ${R},${R} L ${-R},${R} Z`), dark); ctx.globalAlpha = 1; });
    ink(p, Math.max(3, R * 0.012));
  });
  // estrella
  const st = starPath(0, 0, R * 0.42, R * 0.17);
  fillP(st, lg(-R * 0.4, -R * 0.4, R * 0.4, R * 0.4, [[0, '#ffffff'], [0.5, '#d5dbe4'], [1, '#8d97a7']]));
  clipped(st, () => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; fillP(P(`M 0,0 L ${Math.cos(a) * R * 0.42},${Math.sin(a) * R * 0.42} L ${Math.cos(a + 0.63) * R * 0.17},${Math.sin(a + 0.63) * R * 0.17} Z`), 'rgba(60,70,90,.32)'); } });
  ink(st, Math.max(3, R * 0.011));
  // rasguños
  if (o.scratches !== false) {
    const r = rng(o.seed || 31); ctx.save(); ctx.clip(outer); ctx.lineCap = 'round';
    for (let i = 0; i < (o.nScr || 60); i++) {
      const a = r() * Math.PI * 2, d = R * (0.15 + r() * 0.83), L = R * (0.03 + r() * 0.16), aa = a + 1.2 + r();
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1 + r() * 2.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(aa) * L * .6 + r() * 6, y + Math.sin(aa) * L * .6, x + Math.cos(aa) * L, y + Math.sin(aa) * L); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 1.5, y + 1.5); ctx.quadraticCurveTo(x + Math.cos(aa) * L * .6 + 1.5, y + Math.sin(aa) * L * .6 + 1.5, x + Math.cos(aa) * L + 1.5, y + Math.sin(aa) * L + 1.5); ctx.stroke();
    }
    ctx.restore();
  }
  // brillo especular que barre + reflejo azul
  clipped(outer, () => {
    ctx.globalCompositeOperation = 'screen';
    const sx = (o.sweep ?? ((t * 0.35) % 1.6 - 0.3)) * R * 2.6 - R * 1.3;
    fillP(P(`M ${sx - R * 0.25},${-R} L ${sx + R * 0.05},${-R} L ${sx - R * 0.45},${R} L ${sx - R * 0.75},${R} Z`), 'rgba(150,200,255,.30)');
    fillP(P(`M ${sx + R * 0.12},${-R} L ${sx + R * 0.2},${-R} L ${sx - R * 0.3},${R} L ${sx - R * 0.38},${R} Z`), 'rgba(220,240,255,.35)');
    ctx.lineWidth = R * 0.05; ctx.strokeStyle = o.rim || 'rgba(90,170,255,.75)';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.975, -Math.PI * 0.45 + (ld < 0 ? Math.PI : 0), Math.PI * 0.2 + (ld < 0 ? Math.PI : 0)); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  });
  ink(outer, Math.max(4, R * 0.016));
}

// ---------- Nick Fury ----------
const FURY = { skin: '#6e4632', shadow: '#3a2219', coat: '#121318', coatL: '#2a2d36' };
function furyHead(o = {}) {
  const turn = o.turn ?? 0, c = turn * 34, ld = o.lightDir ?? 1;
  shape(`M -60,90 L -66,240 L 66,240 L 60,90 Z`, FURY.shadow, 5);
  ear(-112 + c * 0.2, 0, 1, FURY.skin, FURY.shadow); withT(0, 0, 1, 0, () => { ctx.scale(-1, 1); ear(-112 - c * 0.2, 0, 1, FURY.skin, FURY.shadow); });
  const f = drawFace({ turn, skin: FURY.skin, shadow: FURY.shadow, rim: o.rim || 'rgba(255,70,60,.9)', rimW: 12, lightDir: ld, iris: '#3a2416', anger: o.anger ?? 0.9, lookX: o.lookX ?? -0.6, lookY: o.lookY ?? 0, patch: 'R', top: -168, mouthDown: o.mouthDown ?? 6, mouthOpen: o.mouthOpen, browUp: o.browUp });
  // brillo en la calva
  clipped(f, () => { ctx.globalCompositeOperation = 'screen'; fillP(P(`M ${ld * 10},-205 C ${ld * 60},-200 ${ld * 90},-170 ${ld * 96},-130 C ${ld * 70},-160 ${ld * 40},-180 ${ld * 6},-190 Z`), o.rim2 || 'rgba(120,170,255,.55)'); ctx.globalCompositeOperation = 'source-over'; });
  // bigote y barba
  const mx = c * 1.1;
  shape(`M ${mx - 46},${100} C ${mx - 44},${70} ${mx - 20},${66} ${mx},${74} C ${mx + 20},${66} ${mx + 44},${70} ${mx + 46},${100} C ${mx + 40},${86} ${mx + 20},${84} ${mx},${88} C ${mx - 20},${84} ${mx - 40},${86} ${mx - 46},${100} Z`, '#17100c', 3);
  shape(`M ${mx - 46},${100} C ${mx - 40},${140} ${mx - 20},${168} ${mx},${170} C ${mx + 20},${168} ${mx + 40},${140} ${mx + 46},${100} C ${mx + 30},${126} ${mx + 20},${118} ${mx},${120} C ${mx - 20},${118} ${mx - 30},${126} ${mx - 46},${100} Z`, '#17100c', 3);
  ink(P(`M ${mx - 26},${102} C ${mx - 10},${98} ${mx + 10},${98} ${mx + 26},${102}`), 4);
  // parche en ojo izquierdo (lado derecho de la imagen) + correa
  const px = 46 + c * 1.05, py = -16;
  ink(P(`M ${px - 30},${py - 20} C ${px - 60},${-110} ${-40},${-170} ${-96},${-150}`), 9);
  ink(P(`M ${px + 26},${py - 12} C ${px + 50},${-30} ${100},${-40} ${116},${-36}`), 9);
  const pp = P(`M ${px - 34},${py - 22} C ${px - 10},${py - 34} ${px + 24},${py - 30} ${px + 32},${py - 10} C ${px + 34},${py + 14} ${px + 10},${py + 30} ${px - 10},${py + 28} C ${px - 32},${py + 24} ${px - 40},${py} ${px - 34},${py - 22} Z`);
  fillP(pp, lg(px - 30, py - 30, px + 30, py + 30, [[0, '#3a3d45'], [0.4, '#121318'], [1, '#050507']])); ink(pp, 5);
  ink(P(`M ${px - 20},${py - 22} C ${px},${py - 26} ${px + 16},${py - 20} ${px + 22},${py - 10}`), 2.5, 'rgba(255,255,255,.35)');
  // cicatrices
  ink(P(`M ${px - 6},${py - 64} L ${px + 6},${py - 36}`), 3, 'rgba(30,15,10,.8)'); ink(P(`M ${px + 8},${py + 30} L ${px + 18},${py + 62}`), 3, 'rgba(30,15,10,.8)');
}
function coat(o = {}) {
  // gabardina negra de cuello alto. origen base del cuello
  const ld = o.lightDir ?? 1;
  const b = P(`M -80,-30 C -160,-10 -250,10 -280,70 C -300,140 -300,260 -290,420 L -270,980 L 270,980 L 290,420 C 300,260 300,140 280,70 C 250,10 160,-10 80,-30 Z`);
  fillP(b, lg(-280, 0, 280, 800, [[0, FURY.coatL], [0.5, FURY.coat], [1, '#050507']]));
  clipped(b, () => {
    // solapas
    shape(`M -78,-20 L -150,160 L -40,420 L 0,180 Z`, '#1b1d24', 5); shape(`M 78,-20 L 150,160 L 40,420 L 0,180 Z`, '#1b1d24', 5);
    shape(`M -58,-80 L -86,40 L 0,150 L 86,40 L 58,-80 Z`, '#0c0d10', 5); // cuello alto (suéter)
    ctx.globalCompositeOperation = 'screen';
    ink(P(`M ${ld * 260},60 C ${ld * 292},160 ${ld * 290},320 ${ld * 276},700`), 14, o.rim || 'rgba(255,60,50,.7)');
    ink(P(`M ${-ld * 260},60 C ${-ld * 292},160 ${-ld * 290},320 ${-ld * 276},700`), 8, o.rim2 || 'rgba(80,130,255,.5)');
    ctx.globalCompositeOperation = 'source-over';
    if (o.blood) { fillP(P('M 60,300 C 120,280 170,320 160,400 C 150,470 90,500 60,460 C 30,420 20,320 60,300 Z'), 'rgba(110,8,12,.85)'); fillP(P('M -90,420 C -60,400 -30,430 -40,480 C -50,520 -100,520 -104,480 C -108,450 -110,430 -90,420 Z'), 'rgba(110,8,12,.75)'); }
  });
  ink(b, 6);
}

// ---------- Soldado del Invierno ----------
const BUCKY = { skin: '#d8b8a0', shadow: '#8a6b5c', hair: '#1a1411', hairL: '#4a3a30' };
function buckyHair(back, t = 0) {
  const sway = Math.sin(t * 1.3) * 4;
  if (back) {
    shape(`M -150,-120 C -170,-40 -175,90 -168,${280 + sway} C -150,${300 + sway} -120,${295} -100,${282} L -110,40 Z`, BUCKY.hair, 5);
    shape(`M 150,-120 C 170,-40 175,90 168,${280 - sway} C 150,${300 - sway} 120,${295} 100,${282} L 110,40 Z`, BUCKY.hair, 5);
    return;
  }
  // coronilla con raya al medio
  const crown = P('M -146,-90 C -150,-170 -90,-226 0,-228 C 90,-226 150,-170 146,-90 C 120,-140 60,-176 0,-178 C -60,-176 -120,-140 -146,-90 Z');
  fillP(crown, lg(0, -228, 0, -90, [[0, '#5a4638'], [0.5, '#2a201a'], [1, BUCKY.hair]])); ink(crown, 5);
  // mechones frontales con raya al medio, hechos de varios mechones con puntas irregulares
  const locks = [
    [0, -206, -150, -150, -158, 40, -150, 262, -118, 240, -112, 60, -104, -40, -8, -160],
    [0, -206, 150, -150, 158, 40, 150, 262, 118, 240, 112, 60, 104, -40, 8, -160],
  ];
  locks.forEach((L, k) => {
    const s = k ? 1 : -1;
    const p = P(`M ${L[0]},${L[1]} C ${L[2]},${L[3] - 40} ${L[4]},${L[5] - 120} ${L[4]},${L[5]}
      C ${L[4] + s * 4},${L[7] - 60} ${L[6]},${L[7] - 10 + sway * s} ${L[6] - s * 6},${L[7] + 6}
      L ${L[6] - s * 18},${L[7] - 30} L ${L[6] - s * 26},${L[7] + 4} L ${L[8] - s * 4},${L[9] - 34} L ${L[8] + s * 2},${L[9] + 6}
      C ${L[10]},${L[11] + 60} ${L[10]},${L[11]} ${L[12]},${L[13]}
      C ${L[12] + s * 14},${L[13] - 26} ${s * 26},${-78} ${L[14]},${L[15]} Z`);
    fillP(p, lg(s * 40, -210, s * 150, 220, [[0, '#6b5444'], [0.18, '#3a2c24'], [0.5, BUCKY.hair], [1, '#060504']]));
    clipped(p, () => {
      const r = rng(5 + k); for (let i = 0; i < 22; i++) { const x = s * (20 + r() * 140); ink(P(`M ${x * 0.25},-196 C ${x * 0.75},-130 ${x * 1.02},${-20 + r() * 40} ${x * 1.04 + s * 6},${170 + r() * 60}`), 1.5 + r() * 2.5, r() > 0.5 ? 'rgba(160,130,110,.45)' : 'rgba(0,0,0,.65)'); }
      ctx.globalCompositeOperation = 'screen'; ink(P(`M ${s * 30},-196 C ${s * 100},-176 ${s * 130},-120 ${s * 140},-60`), 14, 'rgba(255,170,110,.28)'); ctx.globalCompositeOperation = 'source-over';
    });
    ink(p, 5);
  });
  // mechón suelto sobre la frente
  ink(P('M -10,-170 C -40,-120 -66,-80 -70,-30'), 7, '#0b0908'); ink(P('M 14,-168 C 30,-130 52,-96 58,-56'), 6, '#0b0908');
}
function buckyHead(o = {}) {
  const t = o.t || 0, ld = o.lightDir ?? 1;
  buckyHair(true, t);
  shape(`M -58,90 L -64,240 L 64,240 L 58,90 Z`, '#15171c', 5);
  drawFace({ turn: 0, skin: BUCKY.skin, shadow: BUCKY.shadow, rim: o.rim || 'rgba(255,150,70,.95)', lightDir: ld, iris: '#6b8aa3', anger: o.anger ?? 1.25, lookX: o.lookX ?? 0, lookY: o.lookY ?? 0.1, mouthOpen: o.mouthOpen, mouthDown: o.mouthDown, browCol: '#16110e', browThick: 13, top: -150, open: o.open ?? 0.82,
    extraShade: () => { // pintura negra alrededor de los ojos
      ctx.globalAlpha = 0.92 * (o.paint ?? 1); fillP(P(`M -120,-52 C -60,-62 60,-62 120,-52 C 126,-20 118,10 100,14 C 60,18 30,6 0,10 C -30,6 -60,18 -100,14 C -118,10 -126,-20 -120,-52 Z`), '#14100e'); ctx.globalAlpha = 1;
      ctx.globalAlpha = 0.5 * (o.paint ?? 1); fillP(P(`M -110,10 C -104,36 -96,44 -88,60 L -76,14 Z M 110,10 C 104,36 96,44 88,60 L 76,14 Z`), '#14100e'); ctx.globalAlpha = 1;
    } });
  // brillo intimidante en los ojos
  if (o.eyeGlow) { glow(-46, -18, 40, 'rgba(180,220,255,.5)', o.eyeGlow); glow(46, -18, 40, 'rgba(180,220,255,.5)', o.eyeGlow); }
  if (o.mask !== false) {
  // máscara táctica
  const m = P(`M -104,18 C -70,6 -30,4 0,4 C 30,4 70,6 104,18 C 110,60 100,110 70,140 C 46,164 20,172 0,172 C -20,172 -46,164 -70,140 C -100,110 -110,60 -104,18 Z`);
  fillP(m, lg(-100, 0, 100, 170, [[0, '#3a3e48'], [0.4, '#16181e'], [1, '#050608']]));
  clipped(m, () => {
    shape(`M -54,40 C -30,30 30,30 54,40 C 62,80 56,120 30,140 C 14,150 -14,150 -30,140 C -56,120 -62,80 -54,40 Z`, '#0b0c10', 4);
    for (let i = 0; i < 5; i++) ink(P(`M -40,${60 + i * 17} C -14,${66 + i * 17} 14,${66 + i * 17} 40,${60 + i * 17}`), 4, 'rgba(120,130,150,.5)');
    ctx.globalCompositeOperation = 'screen'; ink(P(`M ${ld * 98},30 C ${ld * 104},70 ${ld * 94},110 ${ld * 64},140`), 10, o.rim || 'rgba(255,150,70,.8)'); ctx.globalCompositeOperation = 'source-over';
  });
  ink(m, 6);
  [-1, 1].forEach(s => { ink(P(`M ${s * 104},30 L ${s * 132},10`), 12); ink(P(`M ${s * 100},110 L ${s * 130},90`), 10); });
  }
  buckyHair(false, t);
}
function metalArmSeg(d, lightX = 1) {
  const p = P(d);
  fillP(p, lg(-120, 0, 120, 0, [[0, '#4a525e'], [0.35, '#dfe4ea'], [0.55, '#9aa3af'], [1, '#2d333b']]));
  return p;
}
function buckyBody(o = {}) {
  // torso táctico negro, origen base del cuello
  const ld = o.lightDir ?? 1;
  const b = P(`M -70,-10 C -150,0 -240,20 -272,80 C -296,140 -296,260 -286,400 L -270,980 L 270,980 L 286,400 C 296,260 296,140 272,80 C 240,20 150,0 70,-10 Z`);
  fillP(b, lg(-280, 0, 280, 900, [[0, '#2a2d34'], [0.5, '#121418'], [1, '#050506']]));
  clipped(b, () => {
    shape(`M -150,120 L 150,120 L 170,620 L -170,620 Z`, '#1b1d22', 5); // chaleco
    for (let i = 0; i < 4; i++) { shape(`M ${-130 + i * 66},180 L ${-80 + i * 66},180 L ${-80 + i * 66},300 L ${-130 + i * 66},300 Z`, '#24272e', 3); }
    ink(P('M -160,360 L 160,360'), 18, '#0a0b0e'); ink(P('M -160,520 L 160,520'), 18, '#0a0b0e');
    [-90, 90].forEach(x => { shape(`M ${x - 20},346 L ${x + 20},346 L ${x + 20},374 L ${x - 20},374 Z`, '#6d737d', 3); shape(`M ${x - 20},506 L ${x + 20},506 L ${x + 20},534 L ${x - 20},534 Z`, '#6d737d', 3); });
    ink(P('M -200,40 L 120,620'), 22, '#0a0b0e'); // correa cruzada
    ctx.globalCompositeOperation = 'screen'; ink(P(`M ${-ld * 262},80 C ${-ld * 292},200 ${-ld * 290},360 ${-ld * 278},700`), 12, o.rim || 'rgba(255,140,60,.75)'); ctx.globalCompositeOperation = 'source-over';
  });
  ink(b, 6);
}
function redStar(x, y, R, glowA = 1, t = 0) {
  const pulse = 0.8 + 0.2 * Math.sin(t * 6);
  glow(x, y, R * 4.2, `rgba(255,30,30,${0.55 * glowA * pulse})`);
  const st = starPath(x, y, R, R * 0.42);
  fillP(st, rg(x, y, 0, R, [[0, '#ffd0c0'], [0.35, '#ff2a2a'], [1, '#9a0000']])); ink(st, 4);
  glow(x, y, R * 1.6, `rgba(255,120,90,${0.6 * glowA * pulse})`);
}

// ---------- Natasha Romanoff ----------
const NAT = { skin: '#f0cbb2', shadow: '#b48572', hair: '#b4261c', hairL: '#ef5a3a', hairD: '#5e0f0b' };
function natHead(o = {}) {
  const turn = o.turn ?? 0, c = turn * 34, ld = o.lightDir ?? 1, t = o.t || 0;
  // cabello trasero
  shape(`M -150,-100 C -175,0 -172,120 -160,${210} C -100,${236} 100,${236} 160,210 C 172,120 175,0 150,-100 Z`, NAT.hairD, 5);
  shape(`M -52,90 L -58,240 L 58,240 L 52,90 Z`, NAT.shadow, 5);
  drawFace({ turn, soft: true, skin: NAT.skin, shadow: NAT.shadow, rim: o.rim || 'rgba(255,70,70,.9)', lightDir: ld, iris: '#4f7d52', anger: o.anger ?? 0.55, lookX: o.lookX ?? 0, lookY: 0, lashes: true, lips: '#a8463f', browCol: '#6e1a12', browThick: 8, top: -150, eyeY: -16 });
  // cabello rojo lacio con raya lateral
  const hp = P(`M ${-20 + c},-196 C -110,-205 -160,-150 -158,-60 C -156,40 -160,140 -150,${222} C -130,${226} -112,200 -108,170 C -116,90 -110,0 -94,-50 C -70,-110 -30,-140 ${10 + c},-156 C 60,-150 96,-110 108,-50 C 118,10 116,100 110,170 C 116,200 132,${226} 152,${222} C 162,140 158,40 158,-60 C 160,-150 90,-210 ${-20 + c},-196 Z`);
  fillP(hp, lg(-150, -200, 150, 220, [[0, NAT.hairL], [0.4, NAT.hair], [1, NAT.hairD]]));
  clipped(hp, () => {
    const r = rng(12); for (let i = 0; i < 30; i++) { const x = -160 + r() * 320; ink(P(`M ${c + x * 0.2},-190 C ${x * 0.7},-120 ${x * 1.02},${-10 + r() * 40} ${x * 1.04},${200 + r() * 30}`), 2 + r() * 2.5, r() > 0.45 ? 'rgba(255,150,110,.5)' : 'rgba(60,5,5,.55)'); }
    ctx.globalCompositeOperation = 'screen'; ink(P(`M ${ld * 120},-130 C ${ld * 156},-60 ${ld * 158},80 ${ld * 150},210`), 12, o.rim || 'rgba(255,80,80,.7)'); ctx.globalCompositeOperation = 'source-over';
  });
  ink(hp, 6);
}
function natBody(o = {}) {
  const ld = o.lightDir ?? 1;
  const b = P(`M -54,-10 C -120,0 -190,16 -214,70 C -236,130 -236,240 -226,380 C -220,520 -206,700 -200,980 L 200,980 C 206,700 220,520 226,380 C 236,240 236,130 214,70 C 190,16 120,0 54,-10 Z`);
  fillP(b, lg(-220, 0, 220, 900, [[0, '#2e3038'], [0.45, '#121318'], [1, '#040405']]));
  clipped(b, () => {
    ink(P('M 0,-10 C 6,200 0,500 4,980'), 9, '#050506'); ink(P('M 0,-10 C 6,200 0,500 4,980'), 3, 'rgba(220,225,235,.85)'); // cierre
    shape('M -8,40 L 8,40 L 10,78 L -10,78 Z', '#c9ced6', 3);
    ink(P('M -200,560 C -80,590 80,590 200,560'), 22, '#0a0a0c'); shape('M -24,560 L 24,560 L 24,594 L -24,594 Z', '#b31b1b', 3); // cinturón con hebilla roja
    ink(P('M -150,90 C -120,200 -120,330 -140,460'), 4, 'rgba(120,130,150,.5)'); ink(P('M 150,90 C 120,200 120,330 140,460'), 4, 'rgba(120,130,150,.5)');
    ctx.globalCompositeOperation = 'screen'; ink(P(`M ${ld * 206},70 C ${ld * 232},170 ${ld * 230},330 ${ld * 218},600`), 12, o.rim || 'rgba(255,70,70,.7)'); ctx.globalCompositeOperation = 'source-over';
  });
  ink(b, 6);
}
function bracelet(x, y, ang, t, s = 1) {
  withT(x, y, s, ang, () => {
    const p = P('M -46,-22 L 46,-22 L 50,22 L -50,22 Z'); fillP(p, '#15171c'); ink(p, 5);
    const pulse = 0.75 + 0.25 * Math.sin(t * 9) + (Math.sin(t * 23) > 0.9 ? 0.4 : 0);
    for (let i = -1; i <= 1; i++) { const q = P(`M ${i * 30 - 9},-12 L ${i * 30 + 9},-12 L ${i * 30 + 9},12 L ${i * 30 - 9},12 Z`); fillP(q, '#bff3ff'); ink(q, 2); }
    glow(0, 0, 130, `rgba(40,160,255,${0.75 * pulse})`); glow(0, 0, 50, `rgba(200,245,255,${0.8 * pulse})`);
  });
}
function glove(x, y, s, ang, col = '#1a1c22', fist = true) {
  withT(x, y, s, ang, () => {
    const p = fist ? P('M -50,-40 C -20,-58 30,-58 52,-36 C 64,-10 62,30 44,50 C 20,64 -24,62 -48,44 C -62,20 -64,-20 -50,-40 Z') : P('M -40,-60 L 40,-60 L 50,40 L -46,46 Z');
    fillP(p, lg(-50, -50, 50, 50, [[0, '#4a4f5a'], [0.4, col], [1, '#050506']])); ink(p, 5);
    if (fist) for (let i = 0; i < 3; i++) ink(P(`M ${-30 + i * 24},-40 C ${-34 + i * 24},-10 ${-34 + i * 24},10 ${-30 + i * 24},30`), 3, 'rgba(0,0,0,.8)');
  });
}

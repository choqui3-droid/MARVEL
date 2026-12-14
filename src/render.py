"""Compositor del video: escenas de cómic animadas, encabezado, barra de
progreso y subtítulos palabra por palabra. Renderiza frames con cairo y los
envía a ffmpeg en paralelo (un segmento por proceso).

Uso:
  python3 render.py video  build/timeline.json build/video_noaudio.mp4
  python3 render.py stills build/timeline.json build/shots t1 t2 ...
"""
import json, math, os, random, subprocess, sys
import cairocffi as cairo
from gfx import *
from characters import *

W, H, FPS = 1080, 1920, 30
# zona segura: x 120..930, y 300..1380
PX0, PX1, PY0, PY1 = 128, 912, 480, 1100          # viñeta principal (Y 480..1100)
PCX, PCY = (PX0 + PX1) / 2, (PY0 + PY1) / 2
PW, PH = PX1 - PX0, PY1 - PY0
HEADER_Y, PROGRESS_Y, SUB_Y = 350, 432, 1220
SUB_MAXW = 770

YELLOW, RED = hexc("FFD60A"), hexc("FF3B30")
DANGER = {"DOOM", "DESTRUIR", "GUERRA", "ENEMIGO", "BATALLA", "DEBILIDAD", "CHOCAR", "AMENAZANDO"}

TL = None


def word_time(raw, nth=0):
    hits = [w for w in TL["words"] if w["raw"].strip(".,:") == raw]
    return hits[min(nth, len(hits) - 1)]["start"]


# ======================================================================= FONDOS
def bg_burst(ctx, lt, c_in, c_out, ray_col, ray_a=0.12, rot_speed=0.04, cx=0, cy=0):
    g = cairo.RadialGradient(cx, cy, 20, cx, cy, 620)
    g.add_color_stop_rgb(0, *c_in)
    g.add_color_stop_rgb(1, *c_out)
    ctx.set_source(g)
    ctx.paint()
    rays(ctx, cx, cy, 28, 30, 900, ray_col, ray_a, rot=lt * rot_speed)


def ht_overlay(ctx, col=(0, 0, 0), a=0.18, step=16, rad=3.6):
    ctx.save()
    ctx.set_source(halftone_pattern(col, step, rad))
    ctx.paint_with_alpha(a)
    ctx.restore()


def speed_lines(ctx, lt, col, a=0.18, n=26, seed=3):
    rnd = random.Random(seed)
    for i in range(n):
        y = rnd.uniform(-320, 320)
        L = rnd.uniform(120, 360)
        x = ((rnd.uniform(-600, 600) + lt * rnd.uniform(140, 260)) % 1300) - 650
        line(ctx, [(x, y), (x + L, y)], col, rnd.uniform(2, 5), a)


def skyline(ctx, base_y, col, seed=1, a=1.0):
    rnd = random.Random(seed)
    x = -460
    ctx.new_path()
    ctx.move_to(-460, 400)
    while x < 460:
        w = rnd.uniform(40, 90)
        h = rnd.uniform(60, 210)
        ctx.line_to(x, base_y - h)
        ctx.line_to(x + w, base_y - h)
        x += w
    ctx.line_to(460, 400)
    ctx.close_path()
    src(ctx, col, a)
    ctx.fill()


OVERLAY = []


def caption(ctx, *a, **kw):
    """Las etiquetas se dibujan fuera de la cámara (sin zoom) para no recortarse."""
    OVERLAY.append((a, kw))


def _caption(ctx, s, x, y, size=24, fill=YELLOW, txt=OUT, anchor="l", alpha=1.0):
    xb, yb, ew, eh, _, _ = text_extent(ctx, s, size)
    pad = 12
    bw, bh = ew + pad * 2, size + pad * 1.2
    bx = x if anchor == "l" else (x - bw / 2 if anchor == "c" else x - bw)
    ctx.new_path()
    poly(ctx, [(bx, y - bh / 2), (bx + bw, y - bh / 2), (bx + bw, y + bh / 2), (bx, y + bh / 2)])
    src(ctx, fill, alpha)
    ctx.fill_preserve()
    src(ctx, OUT, alpha)
    ctx.set_line_width(4)
    ctx.stroke()
    outlined_text(ctx, s, bx + bw / 2, y, size, txt, txt, 0, alpha=alpha)


def place(ctx, x, y, s, fn, *a, **kw):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    r = fn(ctx, *a, **kw)
    ctx.restore()
    return r


# ======================================================================= ESCENAS
def scene_cover(ctx, lt, dur):
    bg_burst(ctx, lt, hexc("b3121d"), hexc("2a0508"), hexc("ffcc33"), 0.13)
    # Doom acechando al fondo
    glow(ctx, 0, -140, 330, hexc("2bff6a"), 0.22 + 0.06 * math.sin(lt * 2))
    ctx.save()
    ctx.push_group()
    place(ctx, 0, 560, 1.25, doctor_doom, lt, 0.4)
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(0.22)
    ctx.restore()
    ht_overlay(ctx, (0, 0, 0), 0.22)
    # cabecera de la portada
    k0 = ease_out(lt / 0.5)
    ctx.new_path(); poly(ctx, [(-392, -310), (392, -310), (392, -238), (-392, -238)]); src(ctx, OUT, 0.92); ctx.fill()
    outlined_text(ctx, "AVENGERS: DOOMSDAY", 0, -274, 40, (1, 1, 1), OUT, 0, font=FONT_TITLE, alpha=k0)
    # título
    grad = cairo.LinearGradient(0, -140, 0, 140)
    grad.add_color_stop_rgb(0, *hexc("fff27a"))
    grad.add_color_stop_rgb(0.55, *hexc("ffd60a"))
    grad.add_color_stop_rgb(1, *hexc("ff9f0a"))
    for i, (txt, y, size, t0) in enumerate((("LA GUERRA", -105, 118, 0.25), ("FINAL", 20, 176, 0.55))):
        k = back_out((lt - t0) / 0.55)
        if k <= 0:
            continue
        ctx.save()
        ctx.translate(0, y)
        ctx.scale(k, k)
        ctx.rotate(-0.04)
        outlined_text(ctx, txt, 0, 0, size, grad, OUT, 14, font=FONT_TITLE, extrude=16, extrude_col=hexc("b0121c"))
        ctx.restore()
    # destello épico (barrido de luz)
    fk = (lt - 1.1) / 0.9
    if 0 < fk < 1:
        x = -600 + fk * 1200
        ctx.save()
        ctx.new_path(); poly(ctx, [(x - 40, -320), (x + 40, -320), (x + 160, 320), (x + 80, 320)])
        src(ctx, (1, 1, 1), 0.35 * math.sin(math.pi * fk)); ctx.fill()
        ctx.restore()
        glow(ctx, 260, -110, 140, (1, 1, 0.85), 0.7 * math.sin(math.pi * fk))
    # sello PARTE 3/3
    sk = (lt - 1.7) / 0.35
    if sk > 0:
        s = 1 + 1.4 * (1 - ease_out(sk))
        a = clamp01(sk * 2)
        ctx.save()
        ctx.translate(238, 200)
        ctx.rotate(-0.22)
        ctx.scale(s, s)
        ctx.push_group()
        circ(ctx, 0, 0, 96, hexc("ffc21a"), lw=7, shade=0.2, hi=0.3)
        circ(ctx, 0, 0, 80, hexc("d81e28"), lw=5, shade=0.25, hi=0.3)
        ctx.new_path(); ctx.arc(0, 0, 70, 0, 2 * math.pi); src(ctx, hexc("ffd60a")); ctx.set_line_width(3); ctx.stroke()
        outlined_text(ctx, "PARTE", 0, -26, 30, (1, 1, 1), OUT, 6)
        outlined_text(ctx, "3 / 3", 0, 18, 54, hexc("ffd60a"), OUT, 9, font=FONT_TITLE)
        ctx.pop_group_to_source()
        ctx.paint_with_alpha(a)
        ctx.restore()
        if sk < 1.5:
            glow(ctx, 238, 200, 260, (1, 0.9, 0.5), 0.6 * (1 - sk / 1.5))
    # mini emblemas en la esquina inferior izquierda
    for i, fn in enumerate((emblem_avengers, emblem_f4, emblem_x)):
        k = back_out((lt - 2.3 - i * 0.18) / 0.4)
        if k > 0:
            ctx.save(); ctx.translate(-330 + i * 92, 236); ctx.scale(k, k); fn(ctx, 0, 0, 38); ctx.restore()


def planet(ctx, x, y, r, base, land, crack_k, seed):
    rnd = random.Random(seed)
    circ(ctx, x, y, r, base, lw=5, shade=0.45, hi=0.3)
    ctx.save()
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.clip()
    for i in range(5):
        cx, cy = x + rnd.uniform(-r, r) * 0.7, y + rnd.uniform(-r, r) * 0.7
        pts = [(cx + math.cos(a) * r * rnd.uniform(0.2, 0.42), cy + math.sin(a) * r * rnd.uniform(0.2, 0.42))
               for a in [j * math.pi / 3 for j in range(6)]]
        ctx.new_path(); smooth(ctx, pts); src(ctx, land); ctx.fill()
    ctx.new_path(); halfplane(ctx, (x, y), LIGHT, -0.15 * r); src(ctx, (0, 0, 0.1), 0.35); ctx.fill()
    if crack_k > 0:
        pts = [(x - r * 0.9, y - r * 0.2)]
        for j in range(1, 7):
            pts.append((x - r * 0.9 + j * r * 0.3, y - r * 0.2 + rnd.uniform(-0.25, 0.25) * r))
        n = max(2, int(len(pts) * crack_k))
        line(ctx, pts[:n], hexc("39ff6a"), 12, 0.35)
        line(ctx, pts[:n], hexc("c8ffd2"), 4, 1.0)
    ctx.restore()
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); src(ctx, OUT); ctx.set_line_width(5); ctx.stroke()


def scene_multiverse(ctx, lt, dur, t0):
    g = cairo.LinearGradient(0, -310, 0, 310)
    g.add_color_stop_rgb(0, *hexc("0b0a24"))
    g.add_color_stop_rgb(1, *hexc("1c0b2e"))
    ctx.set_source(g); ctx.paint()
    rnd = random.Random(7)
    for i in range(90):
        x, y = rnd.uniform(-400, 400), rnd.uniform(-320, 320)
        a = 0.4 + 0.4 * math.sin(lt * 2 + i)
        ctx.new_path(); ctx.arc(x, y, rnd.uniform(1, 2.6), 0, 2 * math.pi); src(ctx, (1, 1, 1), a); ctx.fill()
    # máscara de Doom gigante, translúcida
    glow(ctx, 0, -150, 380, hexc("1fff5a"), 0.28)
    ctx.save(); ctx.push_group()
    place(ctx, 0, -130, 3.3 + 0.1 * math.sin(lt * 0.8), doom_head, 0, 0)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(0.32); ctx.restore()
    # tierras del multiverso en arco
    crack = clamp01((lt - 1.0) / 3.0)
    specs = [(-270, 40, 72, hexc("2a6fd6"), hexc("3cb371")), (-95, -10, 88, hexc("7a3fd1"), hexc("c38b52")),
             (95, -10, 88, hexc("d1463f"), hexc("e2b15b")), (270, 40, 72, hexc("1f9aa8"), hexc("a5d36b"))]
    for i, (x, y, r, b, l) in enumerate(specs):
        bob = math.sin(lt * 1.3 + i) * 6
        planet(ctx, x, y + bob, r, b, l, clamp01(crack * 1.4 - i * 0.12), seed=i + 3)
    if crack > 0.2:
        for i in range(3):
            a, b = specs[i], specs[i + 1]
            bolt(ctx, (a[0], a[1]), (b[0], b[1]), seed=int(lt * 8) * 5 + i, segs=7, jag=20,
                 col=hexc("3dff6e"), w=3.2)
    # los 3 frentes
    tf = word_time("tres") - t0
    labels = (("1", "VENGADORES", hexc("1d3f9e")), ("2", "THUNDERBOLTS", hexc("3a3f4b")), ("3", "X-MEN", hexc("d4a400")))
    for i, (n, lab, col) in enumerate(labels):
        k = back_out((lt - tf - i * 0.28) / 0.45)
        if k <= 0:
            continue
        x = -262 + i * 262
        ctx.save(); ctx.translate(x, 210); ctx.scale(k, k)
        circ(ctx, 0, 0, 52, col, lw=6, shade=0.3, hi=0.35)
        outlined_text(ctx, n, 0, 2, 64, YELLOW, OUT, 8, font=FONT_TITLE)
        ctx.restore()
        if k > 0.6:
            caption(ctx, lab, x, 280, 22, (1, 1, 1), OUT, "c", alpha=clamp01((k - 0.6) * 2.5))


def scene_sam(ctx, lt, dur):
    g = cairo.LinearGradient(0, -310, 0, 310)
    g.add_color_stop_rgb(0, *hexc("15275e"))
    g.add_color_stop_rgb(0.65, *hexc("d9572b"))
    g.add_color_stop_rgb(1, *hexc("ffb347"))
    ctx.set_source(g); ctx.paint()
    rays(ctx, 0, -60, 24, 40, 900, hexc("fff1c4"), 0.10, rot=lt * 0.05)
    glow(ctx, 0, -60, 360, hexc("fff1c4"), 0.35)
    skyline(ctx, 250, hexc("2a1530"), seed=4, a=0.9)
    ht_overlay(ctx, hexc("3b0f1a"), 0.18)
    # siluetas de Spider-Man y Thor
    place(ctx, -265, 300, 0.6, spider_silhouette, lt, hexc("ff5a5a"))
    place(ctx, 268, 300, 0.6, thor_silhouette, lt, hexc("8fd8ff"))
    # Sam con alas desplegándose
    open_k = back_out((lt - 0.15) / 1.3, 1.2)
    glow(ctx, 0, -40, 260, hexc("9fc6ff"), 0.25)
    place(ctx, 0, 300, 0.86, sam_wilson, lt, open_k)
    caption(ctx, "SAM WILSON · CAPITÁN AMÉRICA", -372, -276, 22, YELLOW)
    caption(ctx, "SPIDER-MAN", -265, 282, 18, (1, 1, 1), anchor="c", alpha=clamp01((lt - 2.5) * 2))
    caption(ctx, "THOR", 268, 282, 18, (1, 1, 1), anchor="c", alpha=clamp01((lt - 3.5) * 2))


def scene_thunderbolts(ctx, lt, dur, t0):
    g = cairo.LinearGradient(0, -310, 0, 310)
    g.add_color_stop_rgb(0, *hexc("0b1220"))
    g.add_color_stop_rgb(1, *hexc("27142c"))
    ctx.set_source(g); ctx.paint()
    skyline(ctx, 200, hexc("101827"), seed=9)
    rnd = random.Random(5)
    for i in range(40):
        x, y = rnd.uniform(-400, 400), rnd.uniform(40, 190)
        ctx.new_path(); poly(ctx, [(x, y), (x + 5, y), (x + 5, y + 7), (x, y + 7)]); src(ctx, hexc("ffcf6b"), 0.5); ctx.fill()
    # Sentry: aura dorada que crece cuando se le menciona
    ts = word_time("Sentry") - t0
    pw = 0.55 + 0.45 * ease((lt - ts + 0.4) / 1.0)
    rays(ctx, 0, -150, 30, 40, 700, hexc("ffd84d"), 0.10 + 0.12 * pw, rot=lt * 0.08)
    glow(ctx, 0, -150, 300 + 80 * pw, hexc("ffcf3a"), 0.45 + 0.3 * pw)
    rise = math.sin(lt * 1.4) * 8
    place(ctx, 0, 110 + rise, 0.6, sentry, lt)
    # formación de siluetas al fondo
    for x, fem in ((-330, False), (330, True)):
        place(ctx, x, 250, 0.5, generic_silhouette, lt, hexc("7fd3ff"), fem)
    ht_overlay(ctx, (0, 0, 0), 0.15)
    place(ctx, -175, 305, 0.74, bucky, lt)
    place(ctx, 180, 305, 0.72, yelena, lt)
    caption(ctx, "BUCKY BARNES", -175, 282, 20, YELLOW, anchor="c")
    caption(ctx, "YELENA BELOVA", 180, 282, 20, YELLOW, anchor="c")
    caption(ctx, "SENTRY", 0, -276, 20, hexc("ffe9a0"), anchor="c", alpha=clamp01((lt - ts) * 2.5))


def giant_x(ctx, lt):
    ctx.save()
    ctx.translate(0, -60)
    glow(ctx, 0, 0, 380, hexc("2f7bff"), 0.45)
    ctx.new_path(); ctx.arc(0, 0, 250, 0, 2 * math.pi); src(ctx, hexc("1d2b55")); ctx.fill()
    g = cairo.LinearGradient(-250, -250, 250, 250)
    g.add_color_stop_rgb(0, *hexc("c7d3e6"))
    g.add_color_stop_rgb(0.5, *hexc("6f7f99"))
    g.add_color_stop_rgb(1, *hexc("dfe7f3"))
    ctx.new_path(); ctx.arc(0, 0, 250, 0, 2 * math.pi); ctx.set_source(g); ctx.set_line_width(26); ctx.stroke()
    ctx.new_path(); ctx.arc(0, 0, 263, 0, 2 * math.pi); src(ctx, OUT); ctx.set_line_width(4); ctx.stroke()
    for sgn in (-1, 1):
        shape(ctx, lambda c: capsule(c, (-170, -170 * sgn), (170, 170 * sgn), 42, 42), hexc("ffd21f"),
              (0, 0), 120, lw=6, shade=0.35, hi=0.45)
    # barrido de luz azul/amarillo
    k = (lt * 0.35) % 1.0
    ctx.new_path(); ctx.arc(0, 0, 250, 0, 2 * math.pi); ctx.clip()
    x = -400 + k * 800
    ctx.new_path(); poly(ctx, [(x - 30, -300), (x + 30, -300), (x + 120, 300), (x + 60, 300)])
    src(ctx, (1, 1, 1), 0.35); ctx.fill()
    ctx.restore()


def scene_xmen(ctx, lt, dur):
    bg_burst(ctx, lt, hexc("1f3f9a"), hexc("070b22"), hexc("ffd21f"), 0.08, cx=0, cy=-60)
    giant_x(ctx, lt)
    ht_overlay(ctx, (0, 0, 0.1), 0.2)
    # Profesor X con ondas psíquicas
    head = place(ctx, 190, 290, 0.66, professor_x, lt)
    hx, hy = 190 + head[0] * 0.66, 290 + head[1] * 0.66
    psychic_waves(ctx, hx, hy, lt, n=4, maxr=420)
    place(ctx, 190, 290, 0.66, professor_x, lt)
    # Wolverine: garras salen al inicio
    claw = ease_out((lt - 0.45) / 0.25)
    place(ctx, -175, 305, 0.74, wolverine, lt, claw)
    caption(ctx, "WOLVERINE", -175, 282, 20, YELLOW, anchor="c")
    caption(ctx, "PROFESOR X", 190, 282, 20, YELLOW, anchor="c")


def scene_clash(ctx, lt, dur):
    bg_burst(ctx, lt, hexc("164d2a"), hexc("05100a"), hexc("6bff8f"), 0.10, cx=0, cy=-120)
    ht_overlay(ctx, (0, 0, 0), 0.2)
    rise = math.sin(lt * 1.2) * 8
    dscale, dy = 0.56, 75 + rise
    hands = [(-250 * dscale, dy - 330 * dscale), (250 * dscale, dy - 330 * dscale)]
    targets = [(-262, 205), (0, 225), (262, 205)]
    fns = (emblem_avengers, emblem_f4, emblem_x)
    cols = (hexc("ff5a5a"), hexc("5aa0ff"), hexc("ffd21f"))
    # escudos de energía de cada equipo
    for (x, y), c in zip(targets, cols):
        glow(ctx, x, y, 150, c, 0.5)
        ctx.new_path(); ctx.arc(x, y, 98, math.pi * 1.05, math.pi * 1.95); src(ctx, c, 0.9); ctx.set_line_width(7); ctx.stroke()
        ctx.new_path(); ctx.arc(x, y, 98, math.pi * 1.05, math.pi * 1.95); src(ctx, (1, 1, 1), 0.8); ctx.set_line_width(2.5); ctx.stroke()
    place(ctx, 0, dy, dscale, doctor_doom, lt, 1.0)
    # rayos arcanos (cambian cada ~0.13 s: fluido, no frenético)
    on = lt > 0.4
    if on:
        step = int(lt * 7.5)
        for i, (x, y) in enumerate(targets):
            hnd = hands[0] if x < 0 else (hands[1] if x > 0 else (0, dy - 300 * dscale))
            hit = (x, y - 98)
            bolt(ctx, hnd, hit, seed=step * 11 + i, segs=10, jag=30, col=hexc("3dff6e"), w=5)
            glow(ctx, hit[0], hit[1], 70, (0.85, 1, 0.85), 0.8)
    for (x, y), fn in zip(targets, fns):
        fn(ctx, x, y, 64)
    caption(ctx, "DOCTOR DOOM", -372, -276, 22, hexc("7dff8a"), OUT, "l")
    outlined_text(ctx, "VS", 0, 120, 48, YELLOW, OUT, 9, font=FONT_TITLE, alpha=clamp01((lt - 1.0) * 2))


def scene_final(ctx, lt, dur, t0):
    bg_burst(ctx, lt, hexc("8d0f18"), hexc("1a0306"), hexc("ffcc33"), 0.10)
    ht_overlay(ctx, (0, 0, 0), 0.22)
    for i, fn in enumerate((emblem_avengers, emblem_f4, emblem_x)):
        k = back_out((lt - 0.2 - i * 0.15) / 0.45)
        if k > 0:
            ctx.save(); ctx.translate(-150 + i * 150, -215); ctx.scale(k, k); fn(ctx, 0, 0, 52); ctx.restore()
    grad = cairo.LinearGradient(0, -80, 0, 90)
    grad.add_color_stop_rgb(0, *hexc("fff27a"))
    grad.add_color_stop_rgb(1, *hexc("ff9f0a"))
    for txt, y, size, tt in (("¡LISTO PARA", -60, 84, 0.35), ("DOOMSDAY!", 50, 108, 0.6)):
        k = back_out((lt - tt) / 0.5)
        if k > 0:
            ctx.save(); ctx.translate(0, y); ctx.scale(k, k)
            outlined_text(ctx, txt, 0, 0, size, grad, OUT, 13, font=FONT_TITLE, extrude=12, extrude_col=hexc("a10f19"))
            ctx.restore()
    # CTA: aparece con "Sígueme"
    tc = word_time("Sígueme") - t0 - 0.1
    k = ease_out((lt - tc) / 0.45)
    if k > 0:
        y = 205 + (1 - k) * 40
        bw, bh = 700, 120
        ctx.save()
        ctx.push_group()
        ctx.new_path(); poly(ctx, [(-bw / 2, y - bh / 2), (bw / 2, y - bh / 2), (bw / 2, y + bh / 2), (-bw / 2, y + bh / 2)])
        src(ctx, (1, 1, 1)); ctx.fill_preserve(); src(ctx, OUT); ctx.set_line_width(7); ctx.stroke()
        outlined_text(ctx, "SÍGUEME PARA LOS", -40, y - 24, 38, OUT, OUT, 0)
        outlined_text(ctx, "RESÚMENES DE MARVEL", -40, y + 24, 38, hexc("d81e28"), OUT, 0)
        bob = math.sin(lt * 5) * 6
        arrow(ctx, 238 + bob, y, 86, 66, YELLOW, lw=6)
        ctx.pop_group_to_source(); ctx.paint_with_alpha(k)
        ctx.restore()


# ======================================================================= MONTAJE
def build_beats():
    sc = TL["scenes"]
    words = TL["words"]
    e = next(w["end"] for w in words if w["raw"] == "cine.")
    s = next(w["start"] for w in words if w["start"] > e)
    t_cover = (e + s) / 2
    beats = [
        (0.0, t_cover, 0, lambda c, lt, d: scene_cover(c, lt, d)),
        (t_cover, sc[1]["start"], 0, lambda c, lt, d: scene_multiverse(c, lt, d, t_cover)),
        (sc[1]["start"], sc[2]["start"], 1, lambda c, lt, d: scene_sam(c, lt, d)),
        (sc[2]["start"], sc[3]["start"], 2, lambda c, lt, d: scene_thunderbolts(c, lt, d, sc[2]["start"])),
        (sc[3]["start"], sc[4]["start"], 3, lambda c, lt, d: scene_xmen(c, lt, d)),
        (sc[4]["start"], sc[5]["start"], 4, lambda c, lt, d: scene_clash(c, lt, d)),
        (sc[5]["start"], TL["total"] + 1, 5, lambda c, lt, d: scene_final(c, lt, d, sc[5]["start"])),
    ]
    return beats


HEADERS = ["AVENGERS: DOOMSDAY · PARTE 3/3", "FRENTE 1 · NUEVOS VENGADORES", "FRENTE 2 · THUNDERBOLTS",
           "FRENTE 3 · X-MEN CLÁSICOS", "LA BATALLA FINAL", "RESUMEN COMPLETO · 3/3"]
TRANS = 0.5


def draw_beat(ctx, beat, t):
    b0, b1, _, fn = beat
    lt = t - b0
    dur = b1 - b0
    ctx.save()
    ctx.translate(PCX, PCY)
    amp = 0.025 if beat is BEATS[-1] else 0.06
    z = 1.0 + amp * ease(lt / max(dur, 1))            # zoom progresivo suave
    pan = -10 + 20 * ease(lt / max(dur, 1))
    ctx.translate(pan, 0)
    ctx.scale(z, z)
    OVERLAY.clear()
    fn(ctx, lt, dur)
    ctx.restore()
    ctx.save()
    ctx.translate(PCX, PCY)
    for a, kw in OVERLAY:
        _caption(ctx, *a, **kw)
    ctx.restore()
    OVERLAY.clear()


def panel_path(ctx):
    poly(ctx, [(PX0, PY0), (PX1, PY0), (PX1, PY1), (PX0, PY1)])


def draw_panel(ctx, t, beats):
    # sombra de la viñeta
    ctx.new_path(); poly(ctx, [(PX0 + 10, PY0 + 10), (PX1 + 10, PY0 + 10), (PX1 + 10, PY1 + 10), (PX0 + 10, PY1 + 10)])
    src(ctx, (0, 0, 0), 0.55); ctx.fill()
    idx = max(i for i, b in enumerate(beats) if t >= b[0])
    ctx.save()
    ctx.new_path(); panel_path(ctx); ctx.clip()
    nxt = beats[idx]
    tk = (t - nxt[0]) / TRANS
    if idx > 0 and tk < 1:
        # transición tipo página de cómic: la nueva viñeta entra en diagonal
        draw_beat(ctx, beats[idx - 1], t)
        k = ease(tk)
        edge = PX1 + 140 - k * (PW + 420)
        slant = 140
        poly_pts = [(edge, PY0), (PX1 + 200, PY0), (PX1 + 200, PY1), (edge - slant, PY1)]
        ctx.save()
        ctx.new_path(); poly(ctx, poly_pts); ctx.clip()
        draw_beat(ctx, nxt, t)
        ctx.restore()
        ctx.new_path(); poly(ctx, [(edge - 12, PY0), (edge, PY0), (edge - slant, PY1), (edge - slant - 12, PY1)])
        src(ctx, (1, 1, 1)); ctx.fill()
        line(ctx, [(edge, PY0), (edge - slant, PY1)], OUT, 6)
        line(ctx, [(edge - 12, PY0), (edge - slant - 12, PY1)], OUT, 4)
    else:
        draw_beat(ctx, nxt, t)
    ctx.restore()
    ctx.new_path(); panel_path(ctx); src(ctx, OUT); ctx.set_line_width(10); ctx.stroke()
    ctx.new_path(); poly(ctx, [(PX0 + 9, PY0 + 9), (PX1 - 9, PY0 + 9), (PX1 - 9, PY1 - 9), (PX0 + 9, PY1 - 9)])
    src(ctx, (1, 1, 1), 0.85); ctx.set_line_width(3); ctx.stroke()
    return beats[idx][2]


def draw_header(ctx, t, scene_idx):
    sc = TL["scenes"]
    lt = t - sc[scene_idx]["start"]
    k = ease_out(lt / 0.45) if scene_idx > 0 else ease_out((t - 0.1) / 0.5)
    txt = HEADERS[scene_idx]
    size = 36
    xb, yb, ew, eh, _, _ = text_extent(ctx, txt, size)
    bw, bh = min(ew + 64, 790), 72
    cx = (120 + 930) / 2
    ctx.save()
    ctx.translate(cx, HEADER_Y)
    ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k)
    ctx.push_group()
    ctx.new_path(); poly(ctx, [(-bw / 2 + 6 + 8, -bh / 2 + 8), (bw / 2 + 8, -bh / 2 + 8), (bw / 2 - 6 + 8, bh / 2 + 8), (-bw / 2 + 8, bh / 2 + 8)])
    src(ctx, (0, 0, 0), 0.6); ctx.fill()
    ctx.new_path(); poly(ctx, [(-bw / 2 + 6, -bh / 2), (bw / 2, -bh / 2), (bw / 2 - 6, bh / 2), (-bw / 2, bh / 2)])
    src(ctx, hexc("d81e28")); ctx.fill_preserve(); src(ctx, OUT); ctx.set_line_width(5); ctx.stroke()
    outlined_text(ctx, txt, 0, 1, size, (1, 1, 1), OUT, 6)
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(k)
    ctx.restore()


def draw_progress(ctx, t, scene_idx):
    n, seg, gap = 6, 62, 12
    total = n * seg + (n - 1) * gap
    x0 = (120 + 930) / 2 - total / 2
    sc = TL["scenes"]
    for i in range(n):
        x = x0 + i * (seg + gap)
        ctx.new_path(); poly(ctx, [(x, PROGRESS_Y - 5), (x + seg, PROGRESS_Y - 5), (x + seg, PROGRESS_Y + 5), (x, PROGRESS_Y + 5)])
        src(ctx, (1, 1, 1), 0.18); ctx.fill()
        if i < scene_idx:
            f = 1.0
        elif i == scene_idx:
            f = clamp01((t - sc[i]["start"]) / (sc[i]["end"] - sc[i]["start"]))
        else:
            f = 0
        if f > 0:
            ctx.new_path(); poly(ctx, [(x, PROGRESS_Y - 5), (x + seg * f, PROGRESS_Y - 5), (x + seg * f, PROGRESS_Y + 5), (x, PROGRESS_Y + 5)])
            src(ctx, YELLOW); ctx.fill()


# ---------------------------------------------------------------- subtítulos
SUB_SIZE = 76


def disp(raw):
    s = raw.upper()
    if s.endswith("..."):
        return s
    return s.rstrip(".,:")


def build_chunks(ctx):
    words = TL["words"]
    chunks, cur = [], []
    space = text_extent(ctx, " ", SUB_SIZE)[4]
    for w in words:
        d = disp(w["raw"])
        width = sum(text_extent(ctx, disp(x["raw"]), SUB_SIZE)[4] for x in cur + [w]) + space * len(cur)
        if cur and (len(cur) >= 3 or width > SUB_MAXW):
            chunks.append(cur); cur = []
        cur.append(w)
        if w["raw"][-1] in ".,:":
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    out = []
    for i, ch in enumerate(chunks):
        start = ch[0]["start"]
        nxt = chunks[i + 1][0]["start"] if i + 1 < len(chunks) else 1e9
        end = min(nxt, ch[-1]["end"] + 0.45)
        out.append(dict(words=ch, start=start, end=end))
    return out


CHUNKS = None


def draw_subs(ctx, t):
    ch = next((c for c in CHUNKS if c["start"] - 0.03 <= t < c["end"]), None)
    if ch is None:
        return
    lt = t - ch["start"]
    pop = 0.86 + 0.14 * back_out(lt / 0.16)
    a = clamp01((ch["end"] - t) / 0.08)
    items = [disp(w["raw"]) for w in ch["words"]]
    space = text_extent(ctx, " ", SUB_SIZE)[4]
    widths = [text_extent(ctx, s, SUB_SIZE)[4] for s in items]
    total = sum(widths) + space * (len(items) - 1)
    scale = min(1.0, SUB_MAXW / total)
    cx = (120 + 930) / 2
    ctx.save()
    ctx.translate(cx, SUB_Y)
    ctx.scale(pop * scale, pop * scale)
    x = -total / 2
    started = [w for w in ch["words"] if w["start"] - 0.02 <= t]
    cur = started[-1] if started else None              # una sola palabra activa
    for w, s, wd in zip(ch["words"], items, widths):
        active = w is cur
        col = (1, 1, 1)
        sc = 1.0
        if active:
            col = RED if s.strip("¡!¿?.") in DANGER else YELLOW
            sc = 1.0 + 0.1 * (1 - clamp01((t - w["start"]) / 0.18))
        ctx.save()
        ctx.translate(x + wd / 2, 0)
        ctx.scale(sc, sc)
        outlined_text(ctx, s, 0, 0, SUB_SIZE, col, OUT, 16, alpha=a)
        ctx.restore()
        x += wd + space
    ctx.restore()


# ---------------------------------------------------------------- frame
BEATS = None


def background(ctx):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hexc("0d0f1c"))
    g.add_color_stop_rgb(0.5, *hexc("161226"))
    g.add_color_stop_rgb(1, *hexc("0d0f1c"))
    ctx.set_source(g)
    ctx.paint()


def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    background(ctx)
    idx = draw_panel(ctx, t, BEATS)
    sidx = max(i for i, s in enumerate(TL["scenes"]) if t >= s["start"])
    draw_header(ctx, t, sidx)
    draw_progress(ctx, t, sidx)
    draw_subs(ctx, t)
    # fundido de entrada/salida
    if t < 0.35 or t > TL["total"] - 0.5:
        a = 1 - clamp01(t / 0.35) if t < 0.35 else clamp01((t - (TL["total"] - 0.5)) / 0.5)
        ctx.set_source_rgba(0, 0, 0, a); ctx.paint()
    surf.flush()
    return surf


def init(tl_path):
    global TL, BEATS, CHUNKS
    TL = json.load(open(tl_path))
    BEATS = build_beats()
    tmp = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 4, 4))
    CHUNKS = build_chunks(tmp)


def encode_segment(args):
    tl_path, f0, f1, out = args
    init(tl_path)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                          "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", "60", out], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        s = render_frame(f / FPS)
        p.stdin.write(bytes(s.get_data()))
    p.stdin.close()
    p.wait()
    return out


if __name__ == "__main__":
    mode, tl_path = sys.argv[1], sys.argv[2]
    init(tl_path)
    if mode == "stills":
        outdir = sys.argv[3]
        os.makedirs(outdir, exist_ok=True)
        for ts in sys.argv[4:]:
            render_frame(float(ts)).write_to_png(os.path.join(outdir, f"t{float(ts):05.2f}.png"))
    else:
        out = sys.argv[3]
        nf = int(math.ceil(TL["total"] * FPS))
        nproc = os.cpu_count() or 4
        bounds = [round(nf * i / nproc) for i in range(nproc + 1)]
        segs = [(tl_path, bounds[i], bounds[i + 1], f"{out}.part{i}.mp4") for i in range(nproc)]
        from multiprocessing import Pool
        with Pool(nproc) as pool:
            parts = pool.map(encode_segment, segs)
        lst = out + ".txt"
        with open(lst, "w") as f:
            for p in parts:
                f.write(f"file '{os.path.abspath(p)}'\n")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)
        for p in parts:
            os.remove(p)
        os.remove(lst)
        print("frames:", nf)

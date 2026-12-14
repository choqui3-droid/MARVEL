"""Personajes vectoriales estilo cómic (cel-shading + tinta).
Cada personaje se dibuja con los pies en (0, 0) y ~540 px de alto a escala 1."""
import math
import cairocffi as cairo
from gfx import *

SKIN_LIGHT = hexc("f1c7a3")
SKIN_TAN = hexc("e0a982")
SKIN_BROWN = hexc("8a5a3c")


def base_pose(fem=False, stocky=False):
    sw = 86 if fem else (112 if stocky else 102)
    P = dict(
        head=(0, -472), neck=(0, -428),
        shL=(-sw, -398), shR=(sw, -398),
        elL=(-sw - 34, -305), elR=(sw + 34, -305),
        wrL=(-sw - 44, -212), wrR=(sw + 44, -212),
        hipL=(-38, -232), hipR=(38, -232),
        knL=(-60, -122), knR=(60, -122),
        anL=(-74, -22), anR=(74, -22),
    )
    if stocky:
        P["head"] = (0, -462)
    return P


def offset_pose(P, **kw):
    Q = dict(P)
    for k, v in kw.items():
        Q[k] = v
    return Q


def head_pts(hx, hy, s=1.0, fem=False):
    w = 0.9 if fem else 1.0
    rel = [(0, -56), (34, -49), (45, -20), (41, 10), (27, 38), (0, 50), (-27, 38), (-41, 10), (-45, -20), (-34, -49)]
    return [(hx + x * s * w, hy + y * s) for x, y in rel]


def face(ctx, hx, hy, fem=False, brow=OUT, eyes="dark", mouth=True, skin=SKIN_LIGHT):
    # ojos
    for sx in (-1, 1):
        ex = hx + sx * 16
        if eyes == "dark":
            ctx.new_path()
            poly(ctx, [(ex - 10 * sx, hy - 6), (ex + 9 * sx, hy - 9), (ex + 7 * sx, hy - 2), (ex - 8 * sx, hy - 1)])
            src(ctx, OUT)
            ctx.fill()
            ctx.new_path()
            ellipse(ctx, ex + 1 * sx, hy - 5, 3, 2.4)
            src(ctx, (1, 1, 1))
            ctx.fill()
        line(ctx, [(ex - 13 * sx, hy - 16 + (2 if fem else 0)), (ex + 10 * sx, hy - 21)], brow, 5 if not fem else 3.5)
    # nariz y boca
    line(ctx, [(hx + 2, hy + 2), (hx + 6, hy + 14), (hx, hy + 16)], dark(skin, 0.55), 3)
    if mouth:
        line(ctx, [(hx - 12, hy + 28), (hx + 12, hy + 27)], dark(skin, 0.7), 3.5)
        if fem:
            line(ctx, [(hx - 8, hy + 32), (hx + 8, hy + 32)], hexc("b85c5c"), 3)


def figure(ctx, P, st, t=0.0):
    """Dibuja un cuerpo heroico. st: dict con colores y callbacks."""
    lw = st.get("lw", 5)
    fem = st.get("fem", False)
    rs = 0.82 if fem else (1.12 if st.get("stocky") else 1.0)
    suit = st["suit"]
    legs = st.get("legs", suit)
    boots = st.get("boots", dark(legs, 0.3))
    armL = st.get("armL", st.get("arms", suit))
    armR = st.get("armR", st.get("arms", suit))
    glL = st.get("gloveL", st.get("gloves", armL))
    glR = st.get("gloveR", st.get("gloves", armR))
    kw = dict(lw=lw)
    if st.get("flat"):
        kw.update(shade=0.0, hi=0.0)
    if st.get("back"):
        st["back"](ctx, P, t)
    # piernas
    for s in "LR":
        hip, kn, an = P["hip" + s], P["kn" + s], P["an" + s]
        limb(ctx, hip, kn, 33 * rs, 25 * rs, legs, **kw)
        limb(ctx, kn, an, 25 * rs, 18 * rs, st.get("shins", legs), **kw)
        sx = -1 if s == "L" else 1
        toe = (an[0] + sx * 26, an[1] + 18)
        limb(ctx, (an[0], an[1] - 34), (an[0], an[1] + 6), 21 * rs, 20 * rs, boots, **kw)
        limb(ctx, (an[0], an[1] + 10), toe, 18 * rs, 13 * rs, boots, **kw)
    # pelvis
    hL, hR = P["hipL"], P["hipR"]
    pgon(ctx, [(hL[0] - 30 * rs, hL[1] - 14), (hR[0] + 30 * rs, hR[1] - 14), (hR[0] + 22 * rs, hR[1] + 24),
               (0, hR[1] + 40), (hL[0] - 22 * rs, hL[1] + 24)], st.get("pelvis", legs), **kw)
    # torso
    sL, sR = P["shL"], P["shR"]
    ww = 58 * rs
    torso = [(sL[0] + 4, sL[1] - 20), (sL[0] - 14, sL[1] + 12), (-ww - 14, -300), (-ww, -262),
             (hL[0] - 24 * rs, hL[1] - 6), (hR[0] + 24 * rs, hR[1] - 6), (ww, -262), (ww + 14, -300),
             (sR[0] + 14, sR[1] + 12), (sR[0] - 4, sR[1] - 20), (22, -430), (-22, -430)]
    blob(ctx, torso, suit, **kw)
    ctx.save()
    ctx.new_path()
    smooth(ctx, torso)
    ctx.clip()
    if st.get("torso_detail"):
        st["torso_detail"](ctx, P, t)
    else:
        # musculatura básica
        line(ctx, [(-50 * rs, -360), (0, -342), (50 * rs, -360)], dark(suit, 0.5), 3.5)
        line(ctx, [(0, -342), (0, -250)], dark(suit, 0.5), 3)
    ctx.restore()
    if st.get("belt"):
        pgon(ctx, [(hL[0] - 28 * rs, hL[1] - 26), (hR[0] + 28 * rs, hR[1] - 26), (hR[0] + 28 * rs, hR[1] - 6),
                   (hL[0] - 28 * rs, hL[1] - 6)], st["belt"], lw=4, shade=0.3)
    # cuello + cabeza
    hx, hy = P["head"]
    limb(ctx, (0, -420), (hx * 0.6, hy + 30), 20 * rs, 19 * rs, st.get("neck", st.get("skin", SKIN_LIGHT)), **kw)
    if st.get("head"):
        st["head"](ctx, P, t)
    else:
        blob(ctx, head_pts(hx, hy, fem=fem), st.get("skin", SKIN_LIGHT), **kw)
        face(ctx, hx, hy, fem)
    # brazos
    for s, col, gl in (("L", armL, glL), ("R", armR, glR)):
        sh, el, wr = P["sh" + s], P["el" + s], P["wr" + s]
        limb(ctx, sh, el, 27 * rs, 22 * rs, col, **kw)
        limb(ctx, el, wr, 22 * rs, 17 * rs, st.get("fore" + s, col), **kw)
        circ(ctx, sh[0], sh[1] + 4, 29 * rs, col, **kw)       # deltoides
        dx, dy = wr[0] - el[0], wr[1] - el[1]
        L = math.hypot(dx, dy) or 1
        circ(ctx, wr[0] + dx / L * 14, wr[1] + dy / L * 14, 19 * rs, gl, **kw)   # puño
        if st.get("arm_detail"):
            st["arm_detail"](ctx, P, s, t)
    if st.get("front"):
        st["front"](ctx, P, t)


# =================================================================== SAM WILSON
def wings(ctx, P, open_k, t):
    steel = hexc("c9d3e0")
    for sx in (-1, 1):
        root = (sx * 40, -392)
        n = 10
        for i in range(n):
            # ángulo de cada pluma: plegada (abajo) -> abierta (abanico)
            a_open = math.radians(-42 + i * 10.5)
            a_fold = math.radians(70 + i * 2)
            a = a_fold + (a_open - a_fold) * open_k
            a += 0.02 * math.sin(t * 2.2 + i * 0.5) * open_k
            L = (210 + 120 * math.sin(math.pi * (i + 1) / (n + 1))) * (0.45 + 0.55 * open_k)
            dirx, diry = sx * math.cos(a), math.sin(a)
            tip = (root[0] + dirx * L, root[1] + diry * L)
            px, py = -diry, dirx
            wd = 17
            pts = [(root[0] + px * 6, root[1] + py * 6),
                   (root[0] + dirx * L * 0.55 + px * wd, root[1] + diry * L * 0.55 + py * wd),
                   tip,
                   (root[0] + dirx * L * 0.62 - px * wd * 0.7, root[1] + diry * L * 0.62 - py * wd * 0.7),
                   (root[0] - px * 6, root[1] - py * 6)]
            col = mix(steel, hexc("7f93ad"), i / n * 0.6)
            pgon(ctx, pts, col, lw=4, shade=0.35, hi=0.45)
            line(ctx, [(root[0] + dirx * L * 0.15, root[1] + diry * L * 0.15),
                       (root[0] + dirx * L * 0.85, root[1] + diry * L * 0.85)], hexc("e94b3c"), 2.5, 0.8 * (i % 3 == 0))


def shield(ctx, x, y, r, t=0.0, lw=6):
    circ(ctx, x, y, r, hexc("d8202a"), lw=lw, shade=0.3, hi=0.35)
    circ(ctx, x, y, r * 0.8, hexc("f4f4f6"), lw=0, shade=0.22, hi=0.0)
    circ(ctx, x, y, r * 0.6, hexc("d8202a"), lw=0, shade=0.3, hi=0.0)
    circ(ctx, x, y, r * 0.42, hexc("1d3f9e"), lw=0, shade=0.3, hi=0.0)
    ctx.new_path()
    star(ctx, x, y, r * 0.38)
    src(ctx, (1, 1, 1))
    ctx.fill_preserve()
    src(ctx, OUT)
    ctx.set_line_width(2.5)
    ctx.stroke()
    # destello metálico
    k = (t * 0.45) % 1.0
    ctx.save()
    ctx.new_path()
    ctx.arc(x, y, r, 0, 2 * math.pi)
    ctx.clip()
    sx = x - r * 1.6 + k * r * 3.2
    ctx.new_path()
    poly(ctx, [(sx - 18, y - r), (sx + 8, y - r), (sx + 48, y + r), (sx + 22, y + r)])
    src(ctx, (1, 1, 1), 0.45)
    ctx.fill()
    ctx.restore()


def sam_wilson(ctx, t, open_k=1.0):
    navy, white, red = hexc("22346e"), hexc("e8ecf3"), hexc("cf2730")
    P = base_pose()
    breathe = math.sin(t * 2.0) * 2
    P = offset_pose(P, elL=(-150, -330), wrL=(-120, -262), elR=(150, -300), wrR=(158, -212),
                    head=(0, -472 + breathe * 0.4))

    def torso(ctx, P, t):
        # pecho azul, franjas rojas/blancas en abdomen, estrella
        ctx.new_path(); poly(ctx, [(-200, -300), (200, -300), (200, -180), (-200, -180)]); src(ctx, white); ctx.fill()
        for i, yy in enumerate((-292, -272, -252)):
            ctx.new_path(); poly(ctx, [(-200, yy), (200, yy), (200, yy + 10), (-200, yy + 10)]); src(ctx, red); ctx.fill()
        ctx.new_path(); halfplane(ctx, (0, -300), LIGHT, -20); src(ctx, (0, 0, 0.1), 0.22); ctx.fill()
        ctx.new_path(); star(ctx, 0, -356, 30); src(ctx, white); ctx.fill_preserve(); src(ctx, OUT); ctx.set_line_width(3); ctx.stroke()
        line(ctx, [(-60, -305), (60, -305)], OUT, 4)

    def head(ctx, P, t):
        hx, hy = P["head"]
        hp = head_pts(hx, hy)
        blob(ctx, hp, SKIN_BROWN)
        # casco azul que cubre la parte superior
        ctx.save(); ctx.new_path(); smooth(ctx, hp); ctx.clip()
        ctx.new_path(); poly(ctx, [(hx - 80, hy - 90), (hx + 80, hy - 90), (hx + 80, hy + 8), (hx + 30, hy + 4),
                                    (hx, hy + 12), (hx - 30, hy + 4), (hx - 80, hy + 8)])
        src(ctx, navy); ctx.fill()
        ctx.new_path(); halfplane(ctx, (hx, hy), LIGHT, -8); src(ctx, (0, 0, 0.1), 0.3); ctx.fill()
        ctx.restore()
        ctx.new_path(); smooth(ctx, hp); src(ctx, OUT); ctx.set_line_width(5); ctx.stroke()
        # visor rojo
        for sx in (-1, 1):
            pts = [(hx + sx * 4, hy - 12), (hx + sx * 38, hy - 20), (hx + sx * 40, hy - 4), (hx + sx * 8, hy + 2)]
            pgon(ctx, pts, hexc("ff2d2d"), lw=3.5, shade=0.25, hi=0.6)
        glow(ctx, hx + 20, hy - 10, 40, hexc("ff3b30"), 0.35 + 0.1 * math.sin(t * 4))
        # alas blancas laterales del casco
        for sx in (-1, 1):
            pgon(ctx, [(hx + sx * 40, hy - 30), (hx + sx * 58, hy - 44), (hx + sx * 48, hy - 18)], white, lw=3)
        line(ctx, [(hx - 12, hy + 28), (hx + 12, hy + 27)], dark(SKIN_BROWN, 0.6), 3.5)

    def back(ctx, P, t):
        wings(ctx, P, open_k, t)

    def front(ctx, P, t):
        shield(ctx, -118, -262, 108, t)

    st = dict(suit=navy, legs=navy, shins=navy, boots=hexc("1b1f33"), arms=navy, gloves=red, pelvis=navy,
              belt=hexc("39404f"), skin=SKIN_BROWN, neck=navy, torso_detail=torso, head=head, back=back, front=front)
    figure(ctx, P, st, t)


# =================================================================== SILUETAS (Spider-Man / Thor)
def spider_silhouette(ctx, t, rim):
    P = base_pose(fem=True)
    P = offset_pose(P, elR=(150, -440), wrR=(165, -530), knL=(-90, -130), anL=(-120, -22), knR=(78, -110), anR=(96, -22))
    body = hexc("2a1220")
    sil = dict(suit=body, legs=body, arms=body, boots=body, lw=4, fem=True, shade=0.0, hi=0.0)

    def head(ctx, P, t):
        hx, hy = P["head"]
        hp = head_pts(hx, hy, 1.0, fem=True)
        blob(ctx, hp, body, lw=4, shade=0, hi=0)
        for sx in (-1, 1):
            pts = [(hx + sx * 6, hy - 6), (hx + sx * 34, hy - 24), (hx + sx * 30, hy + 4), (hx + sx * 10, hy + 10)]
            pgon(ctx, pts, (0.96, 0.96, 1), lw=4, shade=0, hi=0)

    def torso(ctx, P, t):
        for k in range(-3, 4):
            line(ctx, [(0, -350), (k * 60, -200)], rim, 1.5, 0.35)
        ctx.new_path(); star(ctx, 0, -350, 22, inner=0.25); src(ctx, rim, 0.4); ctx.fill()

    sil["head"] = head
    sil["torso_detail"] = torso
    figure(ctx, P, sil, t)
    # telaraña hacia arriba
    line(ctx, [(170, -540), (240, -900)], (0.95, 0.95, 1), 2.5, 0.7)


def thor_silhouette(ctx, t, rim):
    P = base_pose(stocky=True)
    P = offset_pose(P, elL=(-160, -440), wrL=(-150, -540), elR=(150, -300), wrR=(160, -212))
    body = hexc("1d1a2c")

    def back(ctx, P, t):
        sway = math.sin(t * 1.5) * 10
        blob(ctx, [(-110, -410), (110, -410), (170 + sway, -40), (40, -10), (-60, -20), (-180 + sway, -50)],
             hexc("5a1218"), lw=4, shade=0.35, hi=0.0)

    def head(ctx, P, t):
        hx, hy = P["head"]
        blob(ctx, head_pts(hx, hy), body, lw=4, shade=0, hi=0)
        blob(ctx, [(hx - 46, hy - 30), (hx, hy - 62), (hx + 46, hy - 30), (hx + 52, hy + 40), (hx + 30, hy - 10),
                   (hx - 30, hy - 10), (hx - 52, hy + 40)], hexc("3b2a20"), lw=4, shade=0, hi=0)
        for sx in (-1, 1):
            ctx.new_path(); ellipse(ctx, hx + sx * 16, hy - 2, 7, 3); src(ctx, hexc("bfe8ff")); ctx.fill()
        glow(ctx, hx, hy, 40, hexc("8fd8ff"), 0.25)

    def front(ctx, P, t):
        wx, wy = P["wrL"]
        # martillo
        line(ctx, [(wx, wy + 30), (wx, wy - 50)], hexc("5c3b22"), 14)
        pgon(ctx, [(wx - 48, wy - 110), (wx + 48, wy - 110), (wx + 48, wy - 50), (wx - 48, wy - 50)],
             hexc("8d96a6"), lw=4, shade=0.3, hi=0.4)
        glow(ctx, wx, wy - 80, 150, hexc("7cc8ff"), 0.55)
        for i in range(3):
            ang = t * 3 + i * 2.1
            b = (wx + math.cos(ang) * 150, wy - 80 + math.sin(ang) * 120)
            bolt(ctx, (wx, wy - 80), b, seed=int(t * 12) * 7 + i, segs=7, jag=18, col=hexc("9fdcff"), w=3.5)

    st = dict(suit=body, legs=body, arms=body, boots=body, lw=4, stocky=True, shade=0.0, hi=0.0,
              back=back, head=head, front=front)
    figure(ctx, P, st, t)


# =================================================================== THUNDERBOLTS
def bucky(ctx, t):
    black, strap = hexc("23252c"), hexc("3c3f48")
    metal = hexc("b8c2cf")
    P = base_pose()
    P = offset_pose(P, elR=(150, -320), wrR=(132, -236), elL=(-140, -300), wrL=(-150, -212))
    pulse = 0.5 + 0.5 * math.sin(t * 3.4)

    def torso(ctx, P, t):
        line(ctx, [(-90, -400), (60, -230)], strap, 14)
        line(ctx, [(-90, -400), (60, -230)], OUT, 2)
        for yy in (-360, -320):
            pgon(ctx, [(-70, yy), (-20, yy), (-20, yy + 30), (-70, yy + 30)], hexc("30333b"), lw=3, shade=0.2)
        ctx.new_path(); halfplane(ctx, (0, -330), LIGHT, -10); src(ctx, (0, 0, 0), 0.25); ctx.fill()

    def head(ctx, P, t):
        hx, hy = P["head"]
        hair = hexc("2b1e18")
        blob(ctx, [(hx - 50, hy - 20), (hx - 40, hy - 58), (hx, hy - 68), (hx + 42, hy - 56), (hx + 52, hy - 18),
                   (hx + 56, hy + 44), (hx + 36, hy + 58), (hx - 36, hy + 58), (hx - 56, hy + 44)], hair, shade=0.3)
        blob(ctx, head_pts(hx, hy, 0.95), SKIN_LIGHT)
        face(ctx, hx, hy)
        # barba incipiente
        ctx.save(); ctx.new_path(); smooth(ctx, head_pts(hx, hy, 0.95)); ctx.clip()
        halftone(ctx, lambda c: poly(c, [(hx - 50, hy + 18), (hx + 50, hy + 18), (hx + 50, hy + 60), (hx - 50, hy + 60)]),
                 (0.2, 0.15, 0.12), 0.55, step=7, rad=1.4)
        ctx.restore()
        blob(ctx, [(hx - 44, hy - 30), (hx - 20, hy - 58), (hx + 30, hy - 56), (hx + 46, hy - 26), (hx + 10, hy - 40),
                   (hx - 16, hy - 32)], hair, lw=4, shade=0.2)

    def arm_detail(ctx, P, s, t):
        if s != "R":
            return
        sh, el, wr = P["shR"], P["elR"], P["wrR"]
        for a, b in ((sh, el), (el, wr)):
            for k in (0.3, 0.6):
                p = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
                line(ctx, [(p[0] - 22, p[1] + 2), (p[0] + 22, p[1] - 2)], dark(metal, 0.55), 3)
        ctx.new_path(); star(ctx, sh[0] + 2, sh[1] + 6, 17); src(ctx, hexc("e0232c")); ctx.fill_preserve()
        src(ctx, OUT); ctx.set_line_width(2.5); ctx.stroke()
        glow(ctx, wr[0], wr[1], 70 + 20 * pulse, hexc("9fd8ff"), 0.35 + 0.35 * pulse)
        glow(ctx, el[0], el[1], 50, hexc("9fd8ff"), 0.2 + 0.25 * pulse)

    st = dict(suit=black, legs=hexc("2c2f38"), arms=black, armR=metal, gloveR=metal, gloveL=hexc("1a1b20"),
              boots=hexc("141518"), belt=hexc("4b4f5a"), skin=SKIN_LIGHT, neck=black,
              torso_detail=torso, head=head, arm_detail=arm_detail)
    figure(ctx, P, st, t)


def yelena(ctx, t):
    black, white = hexc("1f2128"), hexc("e9ecf2")
    P = base_pose(fem=True)
    P = offset_pose(P, elL=(-128, -318), wrL=(-100, -250), elR=(120, -300), wrR=(124, -212),
                    hipL=(-32, -232), hipR=(32, -232), knL=(-52, -122), knR=(52, -122), anL=(-64, -22), anR=(64, -22))

    def torso(ctx, P, t):
        # chaleco táctico blanco con paneles negros
        ctx.new_path(); poly(ctx, [(-70, -410), (-30, -410), (-20, -260), (-60, -260)]); src(ctx, white); ctx.fill()
        ctx.new_path(); poly(ctx, [(30, -410), (70, -410), (60, -260), (20, -260)]); src(ctx, white); ctx.fill()
        line(ctx, [(-75, -300), (75, -300)], OUT, 4)
        ctx.new_path(); halfplane(ctx, (0, -330), LIGHT, -6); src(ctx, (0, 0, 0.05), 0.25); ctx.fill()

    def head(ctx, P, t):
        hx, hy = P["head"]
        hair = hexc("e6c56a")
        # coleta
        sway = math.sin(t * 2.4) * 8
        blob(ctx, [(hx + 26, hy - 30), (hx + 66 + sway, hy + 10), (hx + 60 + sway, hy + 70), (hx + 40, hy + 30)], hair, lw=4)
        blob(ctx, head_pts(hx, hy, 0.95, fem=True), SKIN_LIGHT)
        face(ctx, hx, hy, fem=True)
        blob(ctx, [(hx - 42, hy - 8), (hx - 40, hy - 46), (hx, hy - 62), (hx + 40, hy - 46), (hx + 42, hy - 8),
                   (hx + 22, hy - 36), (hx - 12, hy - 40)], hair, lw=4, shade=0.25)

    st = dict(suit=black, legs=black, arms=black, gloves=hexc("101116"), boots=hexc("111216"), fem=True,
              belt=hexc("d9dde5"), skin=SKIN_LIGHT, neck=black, torso_detail=torso, head=head,
              foreL=white, foreR=white)
    figure(ctx, P, st, t)


def sentry(ctx, t):
    gold, gold2 = hexc("ffcf3a"), hexc("ffe9a0")
    P = base_pose()
    P = offset_pose(P, elL=(-190, -400), wrL=(-260, -440), elR=(190, -400), wrR=(260, -440),
                    knL=(-46, -122), knR=(46, -122), anL=(-40, -22), anR=(40, -22))

    def back(ctx, P, t):
        sway = math.sin(t * 1.3) * 12
        blob(ctx, [(-100, -410), (100, -410), (190 + sway, -20), (0, 20), (-190 + sway, -20)], hexc("2f62c9"),
             lw=4, shade=0.35, hi=0.2)

    def torso(ctx, P, t):
        ctx.new_path(); poly(ctx, [(-120, -440), (120, -440), (0, -300)]); src(ctx, hexc("2f62c9")); ctx.fill()
        line(ctx, [(-80, -410), (0, -320), (80, -410)], OUT, 4)
        ctx.new_path(); halfplane(ctx, (0, -330), LIGHT, -6); src(ctx, (0.5, 0.3, 0), 0.2); ctx.fill()

    def head(ctx, P, t):
        hx, hy = P["head"]
        blob(ctx, head_pts(hx, hy), SKIN_TAN)
        face(ctx, hx, hy, eyes="none", skin=SKIN_TAN)
        for sx in (-1, 1):
            ctx.new_path(); ellipse(ctx, hx + sx * 16, hy - 4, 9, 4); src(ctx, (1, 1, 0.9)); ctx.fill()
        glow(ctx, hx, hy - 4, 50, hexc("fff3b0"), 0.6)
        blob(ctx, [(hx - 46, hy - 6), (hx - 44, hy - 50), (hx, hy - 68), (hx + 44, hy - 50), (hx + 46, hy - 6),
                   (hx + 20, hy - 38), (hx - 20, hy - 38)], hexc("f3d36b"), lw=4)

    st = dict(suit=gold, legs=gold, arms=gold, gloves=hexc("2f62c9"), boots=hexc("2f62c9"), belt=hexc("2f62c9"),
              skin=SKIN_TAN, neck=gold, back=back, torso_detail=torso, head=head)
    figure(ctx, P, st, t)


def generic_silhouette(ctx, t, rim, fem=False):
    P = base_pose(fem=fem)
    body = hexc("161826")
    st = dict(suit=body, legs=body, arms=body, boots=body, lw=4, fem=fem, shade=0.0, hi=0.0)

    def head(ctx, P, t):
        hx, hy = P["head"]
        blob(ctx, head_pts(hx, hy, fem=fem), body, lw=4, shade=0, hi=0)
    st["head"] = head
    figure(ctx, P, st, t)


# =================================================================== X-MEN
def wolverine(ctx, t, claw_k=1.0):
    yellow, blue, black = hexc("ffd21f"), hexc("2350c8"), hexc("15161d")
    P = base_pose(stocky=True)
    P = offset_pose(P, elL=(-170, -330), wrL=(-200, -250), elR=(170, -330), wrR=(200, -250),
                    knL=(-80, -130), knR=(80, -130), anL=(-100, -22), anR=(100, -22), head=(0, -458))

    def torso(ctx, P, t):
        # costados azules con rayas negras, centro amarillo
        for sx in (-1, 1):
            ctx.new_path(); poly(ctx, [(sx * 40, -430), (sx * 200, -430), (sx * 200, -200), (sx * 30, -200), (sx * 52, -300)])
            src(ctx, blue); ctx.fill()
            for k in range(3):
                yy = -360 + k * 40
                ctx.new_path(); poly(ctx, [(sx * 48, yy), (sx * 100, yy - 18), (sx * 100, yy - 6), (sx * 46, yy + 12)])
                src(ctx, black); ctx.fill()
        ctx.new_path(); halfplane(ctx, (0, -330), LIGHT, -10); src(ctx, (0.1, 0.05, 0.2), 0.25); ctx.fill()
        line(ctx, [(-40, -365), (0, -350), (40, -365)], dark(yellow, 0.5), 3)

    def head(ctx, P, t):
        hx, hy = P["head"]
        hp = head_pts(hx, hy, 1.04)
        blob(ctx, hp, SKIN_LIGHT)
        # máscara: aletas negras
        for sx in (-1, 1):
            pgon(ctx, [(hx + sx * 14, hy - 40), (hx + sx * 70, hy - 108), (hx + sx * 46, hy - 30), (hx + sx * 40, hy - 6)],
                 black, lw=4, shade=0.2, hi=0.3)
        ctx.save(); ctx.new_path(); smooth(ctx, hp); ctx.clip()
        ctx.new_path(); poly(ctx, [(hx - 80, hy - 90), (hx + 80, hy - 90), (hx + 80, hy + 14), (hx - 80, hy + 14)])
        src(ctx, yellow); ctx.fill()
        for sx in (-1, 1):
            ctx.new_path(); poly(ctx, [(hx + sx * 8, hy - 30), (hx + sx * 60, hy - 50), (hx + sx * 60, hy + 14), (hx + sx * 34, hy + 14),
                                        (hx + sx * 10, hy - 2)])
            src(ctx, black); ctx.fill()
        ctx.new_path(); halfplane(ctx, (hx, hy), LIGHT, -8); src(ctx, (0.15, 0.05, 0.1), 0.25); ctx.fill()
        ctx.restore()
        ctx.new_path(); smooth(ctx, hp); src(ctx, OUT); ctx.set_line_width(5); ctx.stroke()
        for sx in (-1, 1):
            pgon(ctx, [(hx + sx * 8, hy - 12), (hx + sx * 34, hy - 20), (hx + sx * 30, hy - 8), (hx + sx * 10, hy - 4)],
                 (1, 1, 1), lw=3, shade=0, hi=0)
        line(ctx, [(hx - 14, hy + 30), (hx + 14, hy + 28)], dark(SKIN_LIGHT, 0.7), 4)
        # patillas
        for sx in (-1, 1):
            pgon(ctx, [(hx + sx * 40, hy + 14), (hx + sx * 30, hy + 44), (hx + sx * 22, hy + 16)], hexc("2b1e18"), lw=3,
                 shade=0, hi=0)

    def front(ctx, P, t):
        for s in "LR":
            el, wr = P["el" + s], P["wr" + s]
            dx, dy = wr[0] - el[0], wr[1] - el[1]
            L = math.hypot(dx, dy)
            ux, uy = dx / L, dy / L
            px, py = -uy, ux
            base = (wr[0] + ux * 26, wr[1] + uy * 26)
            ln = 150 * claw_k
            if ln < 2:
                continue
            for k in (-1, 0, 1):
                b = (base[0] + px * k * 13, base[1] + py * k * 13)
                tip = (b[0] + ux * ln + px * k * 10, b[1] + uy * ln + py * k * 10)
                pgon(ctx, [(b[0] + px * 5, b[1] + py * 5), (tip[0], tip[1]), (b[0] - px * 5, b[1] - py * 5)],
                     hexc("dfe6ee"), lw=3, shade=0.3, hi=0.6)
            glow(ctx, base[0] + ux * ln * 0.9, base[1] + uy * ln * 0.9, 40, (1, 1, 1), 0.5 * claw_k)

    st = dict(suit=yellow, legs=blue, shins=yellow, boots=hexc("1e2b6e"), arms=blue, foreL=yellow, foreR=yellow,
              gloves=blue, pelvis=blue, belt=hexc("c32a2a"), stocky=True, skin=SKIN_LIGHT, neck=yellow,
              torso_detail=torso, head=head, front=front)
    figure(ctx, P, st, t)


def professor_x(ctx, t):
    suit, gold = hexc("2b2f3e"), hexc("f2c23c")
    bob = math.sin(t * 1.8) * 8
    ctx.save()
    ctx.translate(0, bob)
    # silla flotante dorada: respaldo, base y disco antigravedad
    glow(ctx, 0, 40, 170, hexc("ffd66b"), 0.5)
    blob(ctx, [(-118, -420), (0, -446), (118, -420), (128, -150), (-128, -150)], hexc("d9a62a"), lw=5, shade=0.35, hi=0.3)
    ctx.new_path(); ellipse(ctx, 0, 30, 110, 20); src(ctx, hexc("fff2b8"), 0.85); ctx.fill()
    pgon(ctx, [(-96, -40), (96, -40), (70, 6), (-70, 6)], gold, lw=5, shade=0.3, hi=0.5)
    line(ctx, [(0, -60), (0, -150)], dark(gold, 0.4), 16)
    # piernas sentadas (muslos en escorzo + espinillas)
    for sx in (-1, 1):
        limb(ctx, (sx * 42, -170), (sx * 48, -140), 32, 30, suit)
        limb(ctx, (sx * 48, -140), (sx * 52, -60), 25, 19, suit)
        limb(ctx, (sx * 52, -62), (sx * 64, -50), 17, 13, hexc("17181e"))
    # torso
    torso = [(-90, -390), (-102, -360), (-76, -180), (76, -180), (102, -360), (90, -390), (20, -410), (-20, -410)]
    blob(ctx, torso, suit)
    ctx.new_path(); poly(ctx, [(-24, -406), (24, -406), (0, -330)]); src(ctx, (0.95, 0.95, 0.97)); ctx.fill()
    pgon(ctx, [(-8, -396), (8, -396), (12, -300), (0, -285), (-12, -300)], hexc("2d4fb5"), lw=3, shade=0.2)
    pgon(ctx, [(-150, -190), (150, -190), (138, -150), (-138, -150)], gold, lw=5, shade=0.3, hi=0.5)
    for sx in (-1, 1):
        pgon(ctx, [(sx * 112, -270), (sx * 160, -270), (sx * 160, -246), (sx * 112, -246)], gold, lw=4, shade=0.3, hi=0.4)
    # brazos: uno a la sien
    limb(ctx, (-95, -375), (-120, -270), 24, 20, suit)
    limb(ctx, (-120, -270), (-60, -220), 20, 16, suit)
    circ(ctx, -50, -216, 17, SKIN_LIGHT)
    limb(ctx, (95, -375), (110, -420), 24, 20, suit)
    limb(ctx, (110, -420), (52, -462), 20, 16, suit)
    circ(ctx, 46, -470, 16, SKIN_LIGHT)
    limb(ctx, (0, -400), (0, -432), 18, 18, SKIN_LIGHT)
    hx, hy = 0, -470
    blob(ctx, head_pts(hx, hy, 1.0), SKIN_LIGHT)
    face(ctx, hx, hy)
    ctx.new_path(); ellipse(ctx, hx - 10, hy - 40, 18, 8, -0.3); src(ctx, (1, 1, 1), 0.55); ctx.fill()
    circ(ctx, 46, -470, 17, SKIN_LIGHT)
    ctx.restore()
    return (0, -470 + bob)


def psychic_waves(ctx, x, y, t, n=5, maxr=520):
    for i in range(n):
        k = ((t * 0.55) + i / n) % 1.0
        r = 40 + k * maxr
        a = (1 - k) * 0.85
        col = mix(hexc("b56cff"), hexc("5fe3ff"), k)
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi)
        src(ctx, col, a * 0.35); ctx.set_line_width(22); ctx.stroke()
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi)
        src(ctx, col, a); ctx.set_line_width(5); ctx.stroke()


# =================================================================== DOCTOR DOOM
def doom_head(ctx, hx, hy):
    green_d, metal = hexc("0f4a22"), hexc("9aa4b2")
    # capucha
    blob(ctx, [(hx - 70, hy + 60), (hx - 74, hy - 30), (hx - 40, hy - 78), (hx, hy - 88), (hx + 40, hy - 78),
               (hx + 74, hy - 30), (hx + 70, hy + 60), (hx + 30, hy + 50), (hx - 30, hy + 50)], green_d, shade=0.4)
    # máscara metálica
    mask = [(hx - 40, hy - 52), (hx + 40, hy - 52), (hx + 44, hy + 10), (hx + 30, hy + 46), (hx - 30, hy + 46),
            (hx - 44, hy + 10)]
    pgon(ctx, mask, metal, lw=5, shade=0.35, hi=0.5)
    for sx in (-1, 1):
        ctx.new_path(); poly(ctx, [(hx + sx * 8, hy - 14), (hx + sx * 32, hy - 18), (hx + sx * 30, hy - 6), (hx + sx * 8, hy - 4)])
        src(ctx, OUT); ctx.fill()
        ctx.new_path(); ellipse(ctx, hx + sx * 20, hy - 11, 6, 3); src(ctx, hexc("7dff8a")); ctx.fill()
        for yy in (-36, 30):
            circ(ctx, hx + sx * 30, hy + yy, 3.5, dark(metal, 0.3), lw=1.5, shade=0, hi=0)
    glow(ctx, hx, hy - 10, 50, hexc("5dff7a"), 0.35)
    line(ctx, [(hx - 16, hy + 26), (hx + 16, hy + 26)], OUT, 5)
    line(ctx, [(hx, hy - 50), (hx, hy - 22)], dark(metal, 0.4), 3)


def doctor_doom(ctx, t, cast_k=1.0):
    green, green_d, metal = hexc("1f7a3a"), hexc("0f4a22"), hexc("9aa4b2")
    P = base_pose(stocky=True)
    P = offset_pose(P, elL=(-190, -390), wrL=(-250, -330), elR=(190, -390), wrR=(250, -330))

    def back(ctx, P, t):
        sway = math.sin(t * 1.2) * 14
        blob(ctx, [(-120, -420), (120, -420), (230 + sway, -10), (90, 20), (0, 0), (-90, 20), (-230 + sway, -10)],
             green, lw=5, shade=0.45, hi=0.15)

    def torso(ctx, P, t):
        ctx.new_path(); poly(ctx, [(-200, -240), (200, -240), (200, -100), (-200, -100)]); src(ctx, green); ctx.fill()
        line(ctx, [(-50, -365), (0, -350), (50, -365)], dark(metal, 0.5), 3.5)
        for yy in (-320, -290, -260):
            line(ctx, [(-50, yy), (50, yy)], dark(metal, 0.45), 2.5)
        ctx.new_path(); halfplane(ctx, (0, -330), LIGHT, -10); src(ctx, (0, 0, 0), 0.25); ctx.fill()

    def head(ctx, P, t):
        doom_head(ctx, *P["head"])

    def front(ctx, P, t):
        for s in "LR":
            wr = P["wr" + s]
            sx = -1 if s == "L" else 1
            r = (45 + 12 * math.sin(t * 6 + sx)) * cast_k
            glow(ctx, wr[0] + sx * 20, wr[1] - 10, r * 2.6, hexc("39ff6a"), 0.75)
            circ(ctx, wr[0] + sx * 20, wr[1] - 10, max(1, r * 0.45), hexc("d6ffd9"), lw=0, shade=0, hi=0)

    st = dict(suit=metal, legs=metal, shins=green, boots=hexc("4a525f"), arms=metal, gloves=hexc("59616e"),
              pelvis=green, belt=hexc("c9a23a"), stocky=True, neck=green_d, back=back, torso_detail=torso, head=head,
              front=front)
    figure(ctx, P, st, t)


# =================================================================== EMBLEMAS
def emblem_avengers(ctx, x, y, r, t=0.0):
    circ(ctx, x, y, r, hexc("f2f2f4"), lw=7, shade=0.15, hi=0.2)
    circ(ctx, x, y, r * 0.84, hexc("c8202a"), lw=4, shade=0.3, hi=0.3)
    ctx.new_path()
    poly(ctx, [(x - r * 0.62, y + r * 0.62), (x - r * 0.08, y - r * 0.78), (x + r * 0.14, y - r * 0.78),
               (x + r * 0.14, y + r * 0.62), (x - r * 0.06, y + r * 0.62), (x - r * 0.06, y + r * 0.22),
               (x - r * 0.28, y + r * 0.22), (x - r * 0.4, y + r * 0.62)])
    src(ctx, (1, 1, 1)); ctx.fill_preserve(); src(ctx, OUT); ctx.set_line_width(4); ctx.stroke()
    ctx.new_path(); poly(ctx, [(x - r * 0.2, y - r * 0.02), (x - r * 0.06, y - r * 0.34), (x - r * 0.06, y - r * 0.02)])
    src(ctx, hexc("c8202a")); ctx.fill()
    arrow(ctx, x - r * 0.7, y + r * 0.08, r * 1.42, r * 0.34, (1, 1, 1), lw=4)


def emblem_f4(ctx, x, y, r, t=0.0):
    circ(ctx, x, y, r, hexc("f2f2f4"), lw=7, shade=0.15, hi=0.2)
    circ(ctx, x, y, r * 0.84, hexc("1f5fd1"), lw=4, shade=0.3, hi=0.3)
    outlined_text(ctx, "4", x + 2, y + 2, r * 1.25, (1, 1, 1), OUT, 7, font=FONT_TITLE)


def emblem_x(ctx, x, y, r, t=0.0):
    circ(ctx, x, y, r, hexc("15161d"), lw=7, shade=0.15, hi=0.25)
    circ(ctx, x, y, r * 0.84, hexc("ffd21f"), lw=4, shade=0.3, hi=0.3)
    w = r * 0.2
    for sgn in (-1, 1):
        a = (x - r * 0.6, y - sgn * r * 0.6)
        b = (x + r * 0.6, y + sgn * r * 0.6)
        limb(ctx, a, b, w, w, hexc("15161d"), lw=3, shade=0, hi=0)

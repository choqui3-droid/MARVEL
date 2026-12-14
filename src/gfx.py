"""Primitivas de dibujo vectorial estilo cómic (cairo): formas con cel-shading,
contorno grueso, tramas de medios tonos, brillos y texto con borde."""
import math
import cairocffi as cairo

OUT = (0.04, 0.04, 0.07)          # tinta del contorno
LIGHT = (0.55, -0.83)             # luz principal: arriba-derecha


def hexc(h, a=None):
    h = h.lstrip("#")
    c = tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return c if a is None else c + (a,)


def mix(c1, c2, k):
    return tuple(c1[i] * (1 - k) + c2[i] * k for i in range(3))


def dark(c, k=0.45):
    return mix(c, (0.05, 0.03, 0.12), k)


def light(c, k=0.35):
    return mix(c, (1, 1, 1), k)


def src(ctx, c, a=1.0):
    if len(c) == 4:
        ctx.set_source_rgba(*c)
    else:
        ctx.set_source_rgba(c[0], c[1], c[2], a)


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def back_out(t, s=1.6):
    t = max(0.0, min(1.0, t)) - 1
    return 1 + t * t * ((s + 1) * t + s)


def clamp01(t):
    return max(0.0, min(1.0, t))


# ---------------------------------------------------------------- caminos
def smooth(ctx, pts, closed=True, k=1 / 6):
    """Catmull-Rom -> Bézier a través de los puntos."""
    n = len(pts)
    if n < 3:
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        return
    ctx.move_to(*pts[0])
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k)
        c2 = (p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k)
        ctx.curve_to(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
    if closed:
        ctx.close_path()


def poly(ctx, pts, closed=True):
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    if closed:
        ctx.close_path()


def capsule(ctx, a, b, ra, rb):
    dx, dy = b[0] - a[0], b[1] - a[1]
    th = math.atan2(dy, dx)
    nx, ny = math.cos(th + math.pi / 2), math.sin(th + math.pi / 2)
    ctx.move_to(a[0] + nx * ra, a[1] + ny * ra)
    ctx.line_to(b[0] + nx * rb, b[1] + ny * rb)
    ctx.arc_negative(b[0], b[1], rb, th + math.pi / 2, th - math.pi / 2)
    ctx.line_to(a[0] - nx * ra, a[1] - ny * ra)
    ctx.arc_negative(a[0], a[1], ra, th - math.pi / 2, th - 3 * math.pi / 2)
    ctx.close_path()


def ellipse(ctx, cx, cy, rx, ry, rot=0.0):
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(rot)
    ctx.scale(rx, ry)
    ctx.new_sub_path()
    ctx.arc(0, 0, 1, 0, 2 * math.pi)
    ctx.restore()


def halfplane(ctx, c, l, off, big=3000):
    px, py = c[0] + l[0] * off, c[1] + l[1] * off
    tx, ty = -l[1], l[0]
    poly(ctx, [(px + tx * big, py + ty * big), (px - tx * big, py - ty * big),
               (px - tx * big - l[0] * big, py - ty * big - l[1] * big),
               (px + tx * big - l[0] * big, py + ty * big - l[1] * big)])


def shape(ctx, build, fill, c=(0, 0), r=40, lw=5, shade=0.42, hi=0.28, light_dir=LIGHT,
          outline=OUT, grad=None, shadow_col=None):
    """Rellena con cel-shading (sombra dura + brillo) y contorno de tinta."""
    ctx.new_path()
    build(ctx)
    if grad is not None:
        ctx.set_source(grad)
    else:
        src(ctx, fill)
    ctx.fill()
    if shade or hi:
        ctx.save()
        ctx.new_path()
        build(ctx)
        ctx.clip()
        if shade:
            ctx.new_path()
            halfplane(ctx, c, light_dir, -0.18 * r)
            src(ctx, shadow_col or dark(fill[:3], shade))
            ctx.fill()
        if hi:
            ctx.new_path()
            halfplane(ctx, c, (-light_dir[0], -light_dir[1]), -0.62 * r)
            src(ctx, light(fill[:3], 0.55), hi)
            ctx.fill()
        ctx.restore()
    if lw:
        ctx.new_path()
        build(ctx)
        src(ctx, outline)
        ctx.set_line_width(lw)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke()
    ctx.new_path()


def limb(ctx, a, b, ra, rb, fill, lw=5, **kw):
    c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    shape(ctx, lambda x: capsule(x, a, b, ra, rb), fill, c, (ra + rb) / 2, lw, **kw)


def blob(ctx, pts, fill, lw=5, **kw):
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    r = max(math.hypot(p[0] - cx, p[1] - cy) for p in pts)
    shape(ctx, lambda x: smooth(x, pts), fill, (cx, cy), r, lw, **kw)


def pgon(ctx, pts, fill, lw=5, **kw):
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    r = max(math.hypot(p[0] - cx, p[1] - cy) for p in pts)
    shape(ctx, lambda x: poly(x, pts), fill, (cx, cy), r, lw, **kw)


def circ(ctx, cx, cy, r, fill, lw=5, **kw):
    shape(ctx, lambda x: (x.new_sub_path(), x.arc(cx, cy, r, 0, 2 * math.pi)), fill, (cx, cy), r, lw, **kw)


def line(ctx, pts, col, w, a=1.0, cap=cairo.LINE_CAP_ROUND):
    ctx.new_path()
    poly(ctx, pts, closed=False)
    src(ctx, col, a)
    ctx.set_line_width(w)
    ctx.set_line_cap(cap)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke()


def glow(ctx, x, y, r, col, a=0.8):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, col[0], col[1], col[2], a)
    g.add_color_stop_rgba(0.35, col[0], col[1], col[2], a * 0.45)
    g.add_color_stop_rgba(1, col[0], col[1], col[2], 0)
    ctx.set_source(g)
    ctx.new_path()
    ctx.arc(x, y, r, 0, 2 * math.pi)
    ctx.fill()


def star(ctx, cx, cy, r, rot=-math.pi / 2, inner=0.4):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * inner
        a = rot + i * math.pi / 5
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    poly(ctx, pts)


def rays(ctx, cx, cy, n, r0, r1, col, a, rot=0.0, width=0.5):
    ctx.new_path()
    for i in range(n):
        a0 = rot + 2 * math.pi * i / n
        a1 = a0 + 2 * math.pi / n * width
        ctx.move_to(cx + r0 * math.cos(a0), cy + r0 * math.sin(a0))
        ctx.line_to(cx + r1 * math.cos(a0), cy + r1 * math.sin(a0))
        ctx.line_to(cx + r1 * math.cos(a1), cy + r1 * math.sin(a1))
        ctx.line_to(cx + r0 * math.cos(a1), cy + r0 * math.sin(a1))
        ctx.close_path()
    src(ctx, col, a)
    ctx.fill()


_HT = {}


def halftone_pattern(col, step=14, rad=3.2):
    key = (col, step, rad)
    if key not in _HT:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, step * 2, step * 2)
        c = cairo.Context(s)
        src(c, col)
        for (x, y) in [(step / 2, step / 2), (step * 1.5, step * 1.5)]:
            c.arc(x, y, rad, 0, 2 * math.pi)
            c.fill()
        p = cairo.SurfacePattern(s)
        p.set_extend(cairo.EXTEND_REPEAT)
        _HT[key] = p
    return _HT[key]


def halftone(ctx, build, col, a=0.25, step=14, rad=3.2):
    ctx.save()
    ctx.new_path()
    build(ctx)
    ctx.clip()
    ctx.set_source(halftone_pattern(col, step, rad))
    ctx.paint_with_alpha(a)
    ctx.restore()


def bolt(ctx, a, b, seed, segs=9, jag=26, col=(0.3, 1, 0.4), w=7, t=0.0):
    """Rayo dentado de a -> b con núcleo blanco y halo."""
    import random
    rnd = random.Random(seed)
    pts = [a]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    for i in range(1, segs):
        k = i / segs
        o = (rnd.random() - 0.5) * 2 * jag * math.sin(math.pi * k)
        pts.append((a[0] + dx * k + nx * o, a[1] + dy * k + ny * o))
    pts.append(b)
    line(ctx, pts, col, w * 4.0, 0.18)
    line(ctx, pts, col, w * 2.0, 0.45)
    line(ctx, pts, col, w, 1.0)
    line(ctx, pts, (1, 1, 1), w * 0.4, 0.95)


# ---------------------------------------------------------------- texto
FONT_TITLE = "Inter Display Black"
FONT_UI = "Inter Black"


def text_extent(ctx, s, size, font=FONT_UI):
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    return ctx.text_extents(s)


def outlined_text(ctx, s, x, y, size, fill, stroke=OUT, sw=10, font=FONT_UI, anchor="c",
                  extrude=0, extrude_col=None, alpha=1.0):
    """Texto con borde negro grueso; (x, y) = centro óptico."""
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    xb, yb, ew, eh, _, _ = ctx.text_extents(s)
    if anchor == "c":
        ox = x - (xb + ew / 2)
    elif anchor == "l":
        ox = x - xb
    else:
        ox = x - (xb + ew)
    oy = y - (yb + eh / 2)
    e = (xb, yb, ew, eh)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    if extrude:
        for i in range(extrude, 0, -2):
            ctx.new_path()
            ctx.move_to(ox + i * 0.6, oy + i)
            ctx.text_path(s)
            src(ctx, stroke, alpha)
            ctx.set_line_width(sw)
            ctx.stroke_preserve()
            src(ctx, extrude_col or stroke, alpha)
            ctx.fill()
    ctx.new_path()
    ctx.move_to(ox, oy)
    ctx.text_path(s)
    src(ctx, stroke, alpha)
    ctx.set_line_width(sw)
    ctx.stroke_preserve()
    if isinstance(fill, cairo.Pattern):
        ctx.set_source(fill)
    else:
        src(ctx, fill, alpha)
    ctx.fill()
    ctx.new_path()
    return e


def arrow(ctx, x, y, w, h, col, outline=OUT, lw=6):
    pts = [(x, y - h * 0.22), (x + w * 0.55, y - h * 0.22), (x + w * 0.55, y - h * 0.5),
           (x + w, y), (x + w * 0.55, y + h * 0.5), (x + w * 0.55, y + h * 0.22), (x, y + h * 0.22)]
    ctx.new_path()
    poly(ctx, pts)
    src(ctx, outline)
    ctx.set_line_width(lw)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke_preserve()
    src(ctx, col)
    ctx.fill()

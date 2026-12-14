"""Diseño sonoro sintetizado (numpy/scipy) y mezcla con la voz (v2).
Eventos sincronizados con words.json y con el programa visual build/schedule.json
(golpes de cámara, viñetas pop-up, onomatopeyas). Incluye percusión de tráiler a 130 BPM."""
import json, sys, numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
B = sys.argv[1] if len(sys.argv) > 1 else 'build'
D = json.load(open(f'{B}/words.json'))
S = json.load(open(f'{B}/schedule.json'))
TOTAL = S['total']
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def wt(w, n=1):
    c = 0
    for x in D['words']:
        if x['w'].lower() == w.lower():
            c += 1
            if c == n: return x['s']
    raise KeyError(w)

BOUNDS = S['bounds'][1:6]

def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a, r, curve=4):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * np.maximum(0, t - a) / max(r, 1e-4)); return e
def bp(x, lo, hi, order=4): return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, order=4): return signal.sosfilt(signal.butter(order, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, order=4): return signal.sosfilt(signal.butter(order, f, 'highpass', fs=SR, output='sos'), x)
def put(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); x = x[:max(0, N - i)]
    if i < 0 or len(x) == 0: return
    gl, gr = g * np.sqrt((1 - pan) / 2), g * np.sqrt((1 + pan) / 2)
    L[i:i + len(x)] += x * gl; R[i:i + len(x)] += x * gr
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)

# --- sonidos base ---
def whoosh(d=0.6, f0=300, f1=4000):
    n = int(d * SR); x = rng.standard_normal(n); t = np.arange(n) / SR
    # barrido de filtro + crujido de papel
    out = np.zeros(n); seg = 512
    for s in range(0, n, seg):
        k = s / n; fc = f0 * (f1 / f0) ** (np.sin(np.pi * k) ** 0.7)
        out[s:s + seg] = bp(x[max(0, s - 2048):s + seg], fc * 0.6, min(fc * 1.6, 20000), 2)[-len(out[s:s + seg]):]
    crackle = hp(rng.standard_normal(n) * (rng.random(n) > 0.985), 2500) * 0.6
    return norm(out * np.sin(np.pi * t / d) ** 1.5 + crackle * np.sin(np.pi * t / d))

def boom(d=2.5, f=48, noise=0.6):
    t = tt(d); fr = f * (1 + 1.5 * np.exp(-t * 18))
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.005, d * 0.5, 3)
    nz = lp(rng.standard_normal(len(t)), 900) * env(len(t), 0.002, 0.5, 5) * noise
    return norm(np.tanh(2.2 * (s + nz)))

def thunder(d=2.8):
    t = tt(d); x = lp(rng.standard_normal(len(t)), 500) * env(len(t), 0.02, d * 0.6, 3)
    cr = hp(rng.standard_normal(len(t)), 1500) * env(len(t), 0.001, 0.15, 6) * 0.5
    return norm(x + cr)

def shimmer(d=2.0, base=880):
    t = tt(d); x = np.zeros(len(t))
    for i, m in enumerate([1, 1.5, 2.01, 2.99, 4.02, 5.1]):
        x += np.sin(2 * np.pi * base * m * t + 2 * np.sin(2 * np.pi * 6 * t)) / (i + 1) * (0.6 + 0.4 * np.sin(2 * np.pi * (3 + i) * t))
    rise = np.sin(2 * np.pi * np.cumsum(200 + 1800 * (t / d) ** 2) / SR) * 0.3
    return norm((x + rise) * env(len(t), d * 0.3, d * 0.5, 2.5))

def energy_hum(d, f=55):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * h * t + 0.3 * np.sin(2 * np.pi * 0.7 * t)) / h for h in (1, 2, 3, 5))
    x += 0.25 * bp(rng.standard_normal(len(t)), 200, 900, 2)
    fade = np.minimum(1, np.minimum(t / 0.8, (d - t) / 0.8))
    return norm(x * fade)

def metal_ring(d=1.6, base=2300, swipe=True):
    t = tt(d); x = np.zeros(len(t))
    for m, a in [(1, 1), (1.47, .7), (2.09, .5), (2.76, .4), (3.53, .3), (4.4, .2)]:
        x += a * np.sin(2 * np.pi * base * m * t) * np.exp(-t * (3 + m * 1.5))
    if swipe: x += 1.2 * hp(rng.standard_normal(len(t)), 3000) * env(len(t), 0.03, 0.12, 6)
    return norm(x)

def snikt():
    out = np.zeros(int(1.4 * SR))
    for k, (dt, b) in enumerate([(0, 3100), (0.035, 3500), (0.07, 2900)]):
        x = metal_ring(1.2, b, swipe=True); i = int(dt * SR); out[i:i + len(x)] += x[:len(out) - i]
    click = boom(0.25, 140, 1.0) * 0.6
    out[:len(click)] += click
    return norm(out)

def shatter(d=1.5):
    out = np.zeros(int(d * SR))
    for _ in range(40):
        i = int(rng.random() ** 2 * d * 0.7 * SR); x = metal_ring(0.5, 2500 + rng.random() * 5000, swipe=False) * (0.2 + rng.random() * 0.5)
        out[i:i + len(x)] += x[:len(out) - i]
    out += hp(rng.standard_normal(len(out)), 2000) * env(len(out), 0.002, 0.3, 5) * 0.8
    return norm(out)

def crackle(d=1.5, dens=0.02):
    n = int(d * SR); x = rng.standard_normal(n) * (rng.random(n) < dens)
    x = hp(x, 1200) + 0.5 * bp(rng.standard_normal(n), 3000, 9000, 2) * (rng.random(n) < 0.3)
    return norm(x * np.minimum(1, np.minimum(np.arange(n) / (0.05 * SR), (n - np.arange(n)) / (0.3 * SR))))

def rumble(d=3.5):
    t = tt(d); x = lp(rng.standard_normal(len(t)), 160) * (t / d) ** 2
    x += 0.4 * np.sin(2 * np.pi * np.cumsum(30 + 40 * t / d) / SR) * (t / d)
    return norm(x)

def tear(d=1.2):
    t = tt(d); x = bp(rng.standard_normal(len(t)), 600, 5000, 2) * (rng.random(len(t)) < 0.5)
    sweep = np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-t * 2.5) + 80) / SR) * 0.5
    return norm((x + sweep) * env(len(t), 0.02, d * 0.6, 3))

def mulberry(a):
    def f():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF; t = a
        t = ((t ^ (t >> 15)) * (1 | t)) & 0xFFFFFFFF
        t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF) ^ t) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return f

# --- cama atmosférica (pad) por escena ---
pad_t = tt(TOTAL)
roots = [55, 49, 41.2, 61.7, 55, 36.7]
sb = [0] + BOUNDS + [TOTAL]
pad = np.zeros(N)
for i, f in enumerate(roots):
    a, b = sb[i], sb[i + 1]; m = (pad_t >= a - 0.5) & (pad_t < b + 0.5)
    tt_ = pad_t[m]; fade = np.clip(np.minimum(tt_ - (a - 0.5), (b + 0.5) - tt_), 0, 1)
    pad[m] += fade * sum(np.sin(2 * np.pi * f * h * tt_ + h) * g for h, g in [(1, 1), (1.5, .5), (2, .35), (3, .15)])
pad = lp(pad, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.12 * pad_t))
put(norm(pad), 0, 0.06)

# --- eventos ---
put(whoosh(0.5, 200, 3000), 0.05, 0.4, -0.3)
put(boom(1.8, 60), 0.45, 0.55)                        # golpe del título
for k in range(12):                                   # truenos de la portada (mismos rayos que el video)
    if k * 1.3 < BOUNDS[0] - 0.5 and mulberry(k * 13 + 1)() > 0.35: put(thunder(), k * 1.3, 0.28, (k % 3 - 1) * 0.5)
put(boom(1.2, 90, 1.0), wt('3 partes'), 0.6)           # sello PARTE 1/3
put(boom(1.0, 110, 0.8), wt('Parte') + 0.5, 0.35)
put(shimmer(2.2, 660), wt('Loki') - 0.3, 0.45, -0.2)  # Loki despierta
put(boom(1.5, 70), wt('Loki'), 0.4)
put(shatter(1.8), wt('destruir'), 0.4, 0.2)           # Telar del Tiempo
put(energy_hum(wt('vivir') + 1.2 - wt('sosteniendo'), 82), wt('sosteniendo'), 0.22)
put(shimmer(3.0, 990), wt('árbol'), 0.32, 0.3)
put(rumble(wt('colisionan') - wt('En') + 1.2), wt('En'), 0.45)
put(tear(0.8), wt('colisionan'), 0.4)
put(boom(3.5, 38, 1.0), wt('Incursión'), 1.0)        # impacto grave del choque
put(whoosh(1.2, 100, 2000), wt('Incursión') + 0.05, 0.4)
put(shatter(2.0), wt('destruye'), 0.35, -0.3)
put(boom(2.0, 45, 0.7), wt('destruye'), 0.5)
put(energy_hum(BOUNDS[3] - BOUNDS[2], 110), BOUNDS[2], 0.2)   # mandalas
put(shimmer(1.6, 1320), BOUNDS[2] + 0.2, 0.3, -0.5); put(shimmer(1.6, 1480), BOUNDS[2] + 0.5, 0.3, 0.5)
put(shimmer(2.0, 520), wt('magia') - 0.2, 0.45)      # tercer ojo
put(tear(1.4), wt('grieta'), 0.5)
put(boom(1.4, 55), wt('grieta'), 0.35)
put(metal_ring(1.8, 2600), wt('Deadpool'), 0.55, -0.5)   # katana
put(snikt(), wt('Wolverine'), 0.7, 0.5)                 # garras
put(boom(0.8, 120, 0.9), wt('Wolverine'), 0.35, 0.4)
put(energy_hum(TOTAL - BOUNDS[4], 36.7), BOUNDS[4], 0.3)   # presencia de Doom
put(crackle(4.0, 0.01), BOUNDS[4] + 0.5, 0.18)
put(tear(1.5), wt('fracturado'), 0.4)
put(rumble(2.8), wt('desde'), 0.45)
put(boom(3.0, 34, 0.8), wt('grieta', 2), 0.9)        # se encienden los ojos
put(shimmer(1.4, 330), wt('grieta', 2), 0.3)
put(whoosh(0.6, 300, 5000), wt('Guarda'), 0.4)
put(crackle(TOTAL - wt('Iron') + 0.5, 0.03), wt('Iron') - 0.5, 0.35)
put(boom(2.6, 40, 0.9), wt('Iron'), 0.7)
put(boom(2.5, 32, 1.0), wt('Porque') + 0.9, 0.6)

# --- cambio de personaje: whoosh rápido + impacto grave ---
for i, b in enumerate(BOUNDS):
    put(whoosh(0.32, 500, 7000), b - 0.2, 0.6, (-1) ** i * 0.4)
    put(boom(2.2, 42, 0.9), b, 0.85)

# --- onomatopeyas y viñetas pop-up ---
def zap(d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * (900 + 600 * np.sin(2 * np.pi * 37 * t)) * t)) * 0.4 + hp(rng.standard_normal(n), 2500) * (rng.random(n) < 0.25)
    return norm(x * env(n, 0.003, d * 0.5, 4))
for p in S['pops']:
    if p['type'] == 'inset': put(whoosh(0.28, 800, 9000), p['t'] - 0.05, 0.28, 0.5 if p['scene'] % 2 else -0.5); continue
    w = (p['word'] or '').upper()
    if any(k in w for k in ('BOOM', 'BAM')): put(boom(1.2, 70, 1.0), p['t'], 0.5)
    elif any(k in w for k in ('CRACK', 'KRAK')): put(shatter(0.7), p['t'], 0.35); put(boom(0.6, 90, 1.0), p['t'], 0.35)
    elif any(k in w for k in ('SLASH', 'SNIKT', 'SHING')): put(metal_ring(0.9, 2800), p['t'], 0.4)
    elif any(k in w for k in ('ZAP', 'FZZT', 'BZZ')): put(zap(), p['t'], 0.35)
    else: put(whoosh(0.5, 200, 6000), p['t'] - 0.1, 0.45)
# rayos que cruzan la viñeta (mismo generador que el video)
for slot in range(int(TOTAL / 0.8)):
    if mulberry(slot * 31 + 7)() >= 0.45: put(zap(0.18), slot * 0.8, 0.14, (slot % 3 - 1) * 0.6)
# cierre en suspenso
pe = D['words'][-1]['e'] + 0.25
put(boom(4.0, 30, 1.0), pe, 1.0); put(shimmer(2.5, 440), pe, 0.3)

# --- percusión cinematográfica de tráiler a 130 BPM ---
BPM = 130; beat = 60 / BPM
def taiko(f=55, d=0.9):
    t = tt(d); fr = f * (1 + 0.8 * np.exp(-t * 30))
    return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) + lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 25) * 0.5)
def snare(d=0.35):
    t = tt(d); return norm(bp(rng.standard_normal(len(t)), 900, 6000, 2) * np.exp(-t * 18) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.6)
def tick(d=0.06):
    t = tt(d); return norm(hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * 80))
K, Tl, Sn, Tk = taiko(52), taiko(95, 0.5), snare(), tick()
drums = np.zeros(N)
def dput(x, t0, g):
    i = int(t0 * SR); x = x[:max(0, N - i)]; drums[i:i + len(x)] += g * x
nb = int(TOTAL / beat)
for k in range(nb):
    t0 = k * beat; bar, pos = divmod(k, 4)
    if pos in (0, 2): dput(K, t0, 1.0)
    if pos == 1 and bar % 2: dput(K, t0 + beat / 2, 0.7)
    if pos == 3: dput(Sn, t0, 0.5); dput(Tl, t0 + beat / 2, 0.6)
    for e in (0, 0.5): dput(Tk, t0 + e * beat, 0.18 + 0.1 * (e == 0))
    if bar % 4 == 3 and pos == 3:  # redoble cada 4 compases
        for r in range(4): dput(Tl, t0 + r * beat / 4, 0.5 + r * 0.12)
# bajo pulsante en corcheas
bt = tt(TOTAL); root = np.where(bt < BOUNDS[2], 36.7, np.where(bt < BOUNDS[4], 41.2, 32.7))
bass = np.sign(np.sin(2 * np.pi * np.cumsum(root) / SR)) * (0.5 + 0.5 * np.cos(2 * np.pi * bt / (beat / 2))) ** 3
drums += lp(bass, 220) * 0.35
drums[int(pe * SR):] *= 1.3  # el pulso sube en el cierre

# --- mezcla con la voz (sidechain suave) ---
sr, v = wavfile.read(f'{B}/voz.wav'); v = v.astype(np.float64) / 32768.0
voice = np.zeros(N); voice[:len(v)] = v[:N]
envv = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode='same')
duck = 1 - 0.45 * np.clip(envv / (envv.max() * 0.25), 0, 1)
sfx_peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
L *= 0.55 / sfx_peak * duck; R *= 0.55 / sfx_peak * duck
vo = voice / np.max(np.abs(voice)) * 0.85
# percusión al 12 % del volumen (RMS) de la voz mientras habla
speech = np.abs(vo) > 0.02
v_rms = np.sqrt(np.mean(vo[speech] ** 2)); d_rms = np.sqrt(np.mean(drums[:len(v)] ** 2))
drums *= 0.12 * v_rms / d_rms
print(f'RMS voz {v_rms:.3f} | RMS percusión {np.sqrt(np.mean(drums[:len(v)] ** 2)):.3f} (ratio 0.12)')
L += drums; R += drums
mixL, mixR = np.tanh((vo + L) * 1.1) / np.tanh(1.1), np.tanh((vo + R) * 1.1) / np.tanh(1.1)
out = np.stack([mixL, mixR], 1)
fade = int(0.6 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
wavfile.write(f'{B}/mix.wav', SR, (out * 32767 * 0.95).astype(np.int16))
wavfile.write(f'{B}/sfx_only.wav', SR, (np.stack([L, R], 1) * 32767).astype(np.int16))
print('mix ok', TOTAL)

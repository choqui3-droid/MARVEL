"""Parte 2: diseño sonoro equilibrado y mezcla.
Pulso grave muy sutil (RMS al 10 % de la voz), máscara de Doom cerrándose, whoosh suaves en cada
cambio de escena/subescena y una cortina musical en los respiros (sin silencio muerto)."""
import json, sys, os, numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from synth import *  # tt, env, bp, lp, hp, norm, whoosh, boom, shimmer, energy_hum, metal_ring, tear, rumble, crackle, shatter

B = sys.argv[1] if len(sys.argv) > 1 else 'build_p2'
D = json.load(open(f'{B}/words_final.json')); S = json.load(open(f'{B}/schedule.json'))
TOTAL = S['total']; N = int(TOTAL * SR); EV = S['ev']
L = np.zeros(N); R = np.zeros(N)
def put(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); x = x[:max(0, N - i)]
    if i < 0 or len(x) == 0: return
    L[i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2); R[i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2)

def mask_close():
    """Máscara metálica cerrándose: servo que sube + golpe metálico doble + resonancia."""
    t = tt(0.45); servo = np.sin(2 * np.pi * np.cumsum(300 + 900 * t / 0.45) / SR) * 0.25 + bp(rng.standard_normal(len(t)), 1500, 4000, 2) * 0.15
    servo *= np.linspace(0.2, 1, len(t))
    out = np.zeros(int(2.0 * SR)); out[:len(servo)] += servo
    for dt, base, g in [(0.42, 1900, 1.0), (0.5, 1400, 0.7)]:
        x = metal_ring(1.4, base, swipe=False) * g; bm = boom(0.6, 85, 1.0); x[:len(bm)] += bm * 0.8 * g; i = int(dt * SR); out[i:i + len(x)] += x[:len(out) - i]
    return norm(out)

# --- cortina musical: drone suave por escena (cubre la entrada y los respiros) ---
t = tt(TOTAL); bounds = S['bounds']
roots = [41.2, 55.0, 36.7, 41.2, 49.0, 55.0]
pad = np.zeros(N)
for i, f in enumerate(roots):
    a, b = bounds[i], bounds[i + 1]; m = (t >= a - 0.6) & (t < b + 0.6); tt_ = t[m]
    fade = np.clip(np.minimum(tt_ - (a - 0.6), (b + 0.6) - tt_) / 0.6, 0, 1)
    pad[m] += fade * sum(np.sin(2 * np.pi * f * h * tt_ + h) * g for h, g in [(1, 1), (1.5, .45), (2, .3), (3, .12)])
pad = lp(pad, 900) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.1 * t))
put(norm(pad), 0, 0.12)

# --- pulso cinematográfico grave (latido a 70 BPM) ---
beat = 60 / 70; pulse = np.zeros(N)
def thump():
    q = tt(0.5); return norm(np.sin(2 * np.pi * np.cumsum(48 * (1 + 0.6 * np.exp(-q * 25))) / SR) * np.exp(-q * 9))
th = thump()
for k in range(int(TOTAL / beat)):
    for off, g in ((0, 1.0), (0.22, 0.55)):  # lub-dub
        i = int((k * beat + off) * SR); x = th[:max(0, N - i)]; pulse[i:i + len(x)] += g * x
pulse += lp(rng.standard_normal(N), 120) * 0.05

# --- eventos ---
put(rumble(2.2), 0.0, 0.35)                                    # entrada: subida
put(boom(2.5, 40, 0.8), 0.3, 0.55); put(shimmer(2.0, 660), 0.3, 0.3)   # golpe del título + destello esmeralda
put(boom(1.0, 95, 0.9), EV['parte2'], 0.45)                     # sello PARTE 2/3
for b in bounds[1:6]: put(whoosh(0.7, 250, 3500), b - 0.35, 0.38, 0.3)   # whoosh suave por escena
for b in S['beats']: put(whoosh(0.45, 400, 5000), b - 0.15, 0.2, -0.3)  # roce de página por subescena
put(shimmer(1.8, 880), EV['fantasticos'] - 0.2, 0.25)           # se ilumina el 4
put(energy_hum(3.0, 82), EV['accidente'] - 0.3, 0.18); put(tear(1.2), EV['accidente'], 0.22)
put(crackle(3.0, 0.006), bounds[2], 0.1)                        # chispas arcanas
put(mask_close(), EV['doom1'] - 0.42, 0.75)                     # máscara cerrándose
put(boom(2.2, 36, 0.7), EV['doom1'] + 0.05, 0.45)
put(shimmer(1.4, 520), EV['magia'] - 0.2, 0.2)
put(shimmer(1.6, 990), EV['tiene'] - 0.1, 0.25); put(boom(1.6, 45, 0.6), EV['tiene'] - 0.1, 0.35)  # destello que une los rostros
put(boom(3.0, 32, 0.8), D['words'][-1]['e'] + 0.2, 0.5)          # cierre en suspenso

# --- mezcla ---
sr, v = wavfile.read(f'{B}/voz_final.wav'); v = v.astype(np.float64) / 32768.0
voice = np.zeros(N); voice[:len(v)] = v[:N]
vo = voice / np.max(np.abs(voice)) * 0.85
speech = np.abs(vo) > 0.02; v_rms = np.sqrt(np.mean(vo[speech] ** 2))
pulse *= 0.10 * v_rms / np.sqrt(np.mean(pulse ** 2))
envv = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode='same'); duck = 1 - 0.4 * np.clip(envv / (envv.max() * 0.25), 0, 1)
pk = max(np.abs(L).max(), np.abs(R).max()); L *= 0.5 / pk * duck; R *= 0.5 / pk * duck
mixL = np.tanh((vo + L + pulse) * 1.05) / np.tanh(1.05); mixR = np.tanh((vo + R + pulse) * 1.05) / np.tanh(1.05)
out = np.stack([mixL, mixR], 1); f = int(0.8 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
wavfile.write(f'{B}/mix.wav', SR, (out * 32767 * 0.95).astype(np.int16))
print(f'RMS voz {v_rms:.3f} | RMS pulso {np.sqrt(np.mean(pulse**2)):.4f} (10 %) | total {TOTAL:.2f}s')

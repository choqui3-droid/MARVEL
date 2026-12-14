"""Diseño sonoro de thriller de espías sintetizado en Python (numpy + scipy).
Mezcla: voz + pulso grave (RMS = 10 % de la voz) + lluvia + whooshes + SFX de cada escena.
Salida: build/mix.wav (estéreo 48 kHz)."""
import json, subprocess
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)
voice = np.load("build/voice.npy").astype(np.float64)
tl = json.load(open("build/timeline.json"))
D = tl["duration"]; N = int(D * SR)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
t = np.arange(N) / SR

CUTS = [11.6, 23.7, 33.6, 42.7, 52.3]
SHOTS = [31.9, 32.25, 32.62, 32.98, 33.32]
CLANG, LIGHTS_OFF, PART2, ENDCARD = 39.35, 51.3, 61.1, 66.25

def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'highpass', fs=SR, output='sos'), x)
def env_win(a, b, fade=1.0):
    return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
def place(buf, snd, at, gain=1.0):
    i = int(at * SR); j = min(N, i + len(snd))
    if i < N and j > max(i, 0): buf[max(i, 0):j] += gain * snd[max(0, -i):j - i]
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)

L = np.zeros(N); R = np.zeros(N)
def add(snd_l, snd_r=None):
    global L, R
    L += snd_l; R += snd_r if snd_r is not None else snd_l

# ---------- pulso grave de suspenso (al 10 % del volumen de la voz) ----------
beat = 60 / 92
ph = (t % beat) / beat
pulse_env = np.exp(-ph * 7) + 0.55 * np.exp(-((ph - 0.28) % 1) * 9)   # latido doble
drone = (np.sin(2 * np.pi * 49 * t) + 0.6 * np.sin(2 * np.pi * 73.5 * t + 0.3) + 0.35 * np.sin(2 * np.pi * 98 * t)) * (0.35 + 0.65 * pulse_env)
drone += 0.25 * lp(rng.standard_normal(N), 120) * 6
drone = lp(drone, 260)
drone *= np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 1.2, 0, 1)
voiced = voice[np.abs(voice) > 0.02]
drone *= (0.10 * rms(voiced)) / rms(drone)            # 10 % del RMS de la voz
add(drone)

# ---------- lluvia sutil (más presente en las escenas 1-3) ----------
rain_amt = 0.55 * env_win(-1, 33.9, 0.6) + 0.2 * env_win(33.6, D + 1, 0.6)
rain_amt = np.where(t < 23.7, 0.6, rain_amt)
nl, nr = rng.standard_normal(N), rng.standard_normal(N)
rainL = hp(lp(nl, 7000), 500) * 0.022 * rain_amt
rainR = hp(lp(nr, 7000), 500) * 0.022 * rain_amt
drops = np.zeros(N); idx = rng.integers(0, N, int(D * 35)); drops[idx] = rng.uniform(0.2, 1, len(idx))
drops = bp(drops, 2500, 9000) * 0.05 * rain_amt
add(rainL + drops, rainR + np.roll(drops, 311))

# ---------- whoosh suaves en cada transición ----------
def whoosh(dur=0.7, lo=300, hi=4000, rev=False):
    n = int(dur * SR); x = rng.standard_normal(n); tt = np.arange(n) / n
    fc = lo * (hi / lo) ** (tt if not rev else 1 - tt)
    out = np.zeros(n); blk = 512
    for k in range(0, n, blk):
        f = fc[min(k + blk // 2, n - 1)]; seg = x[max(0, k - 2048):k + blk]
        y = bp(seg, max(60, f * 0.6), min(SR / 2 - 100, f * 1.5)); out[k:k + blk] = y[-len(out[k:k + blk]):]
    e = np.sin(np.pi * tt) ** 2 * (tt ** 0.6)
    return out * e / (np.max(np.abs(out * e)) + 1e-9)
for c in CUTS:
    w = whoosh(0.62); place(L, w, c - 0.45, 0.16); place(R, np.roll(w, 400), c - 0.45, 0.16)
for c in [PART2, ENDCARD]:
    w = whoosh(0.8, 200, 6000); place(L, w, c - 0.6, 0.22); place(R, w, c - 0.6, 0.22)

# ---------- golpes cinematográficos ----------
def boom(dur=2.2, f0=90, f1=32, noise=0.5):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt * 6); phs = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phs) * np.exp(-tt * 2.2) + noise * lp(rng.standard_normal(n), 900) * np.exp(-tt * 14)
    return s / np.max(np.abs(s))
place(L, boom(), 0.3, 0.55); place(R, boom(), 0.3, 0.55)
thud = boom(0.8, 140, 50, 0.8); place(L, thud, 1.4, 0.3); place(R, thud, 1.4, 0.3)
for at, g in [(PART2, 0.5), (ENDCARD, 0.6), (CUTS[2], 0.18), (CUTS[3], 0.25), (36.15, 0.35)]:
    b = boom(2.0); place(L, b, at, g); place(R, b, at, g)

# ---------- escena 2: zumbido de rotores de los helicarriers ----------
rot = lp(rng.standard_normal(N), 180) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * 0.9
rot *= env_win(CUTS[0], CUTS[1] + 0.3, 0.8)
add(rot * 0.12)

# ---------- escena 3: alarma de acceso, sirenas, disparos y vidrio ----------
beep = np.sin(2 * np.pi * 1320 * t) * ((t * 4) % 1 < 0.45) * env_win(24.4, 29.4, 0.05)
add(beep * 0.025)
siren_f = 620 + 280 * (signal.square(2 * np.pi * 1.4 * t) * 0.5 + 0.5)
siren = np.sin(2 * np.pi * np.cumsum(siren_f) / SR) * env_win(29.6, 33.7, 0.4)
siren = lp(siren, 2500) * 0.035
add(siren * 0.7, siren)
def gunshot():
    n = int(0.9 * SR); tt = np.arange(n) / SR
    crack = rng.standard_normal(n) * np.exp(-tt * 60)
    body = lp(rng.standard_normal(n), 1200) * np.exp(-tt * 9)
    thump = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 18)
    glass = hp(rng.standard_normal(n), 4000) * np.exp(-tt * 7) * (rng.random(n) > 0.985) * 6 + hp(rng.standard_normal(n), 3000) * np.exp(-tt * 20) * 0.6
    s = crack * 0.9 + body * 1.4 + thump + glass * 0.5
    return s / np.max(np.abs(s))
for i, s0 in enumerate(SHOTS):
    g = gunshot(); pan = 0.35 + 0.3 * (i % 2)
    place(L, g, s0, 0.42 * (1 - pan + 0.5)); place(R, g, s0, 0.42 * (pan + 0.5))

# ---------- escena 4: fuego, escudo girando y choque metálico ----------
fire = bp(rng.standard_normal(N), 200, 2000) * (rng.random(N) > 0.996) * 2 + lp(rng.standard_normal(N), 300) * 0.4
add(fire * env_win(CUTS[2], CUTS[3], 0.5) * 0.05)
n = int(0.45 * SR); tt = np.arange(n) / SR
spin = bp(rng.standard_normal(n), 600, 3500) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * tt)) * np.linspace(0.2, 1, n)
place(L, spin / np.max(np.abs(spin)), CLANG - 0.45, 0.18); place(R, spin / np.max(np.abs(spin)), CLANG - 0.45, 0.18)
n = int(3.2 * SR); tt = np.arange(n) / SR
partials = [(523, 1.0, 1.6), (1244, 0.7, 2.2), (2093, 0.55, 2.8), (2794, 0.4, 3.6), (3729, 0.35, 4.5), (5274, 0.25, 6), (887, 0.5, 1.9)]
clang = sum(a * np.sin(2 * np.pi * f * tt * (1 + 0.002 * np.sin(2 * np.pi * 5 * tt))) * np.exp(-tt * d) for f, a, d in partials)
clang += 1.6 * hp(rng.standard_normal(n), 2000) * np.exp(-tt * 40) + 1.2 * np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 10)
clang /= np.max(np.abs(clang))
place(L, clang, CLANG, 0.62); place(R, np.roll(clang, 90), CLANG, 0.62)
sp = hp(rng.standard_normal(int(1.2 * SR)), 5000) * (rng.random(int(1.2 * SR)) > 0.97) * np.exp(-np.arange(int(1.2 * SR)) / SR * 3)
place(L, sp, CLANG + 0.02, 0.25); place(R, np.roll(sp, 700), CLANG + 0.02, 0.25)

# ---------- escena 5: zumbido eléctrico de la lámpara y apagón ----------
hum = (np.sin(2 * np.pi * 120 * t) + 0.5 * np.sin(2 * np.pi * 240 * t)) * env_win(CUTS[3], LIGHTS_OFF, 0.3) * 0.012
flick = (np.sin(t * 90) > 0.2) * env_win(50.7, LIGHTS_OFF, 0.01)
buzz = hp(signal.sawtooth(2 * np.pi * 120 * t), 800) * flick * 0.03
add(hum + buzz)
n = int(0.25 * SR); tt = np.arange(n) / SR
click = hp(rng.standard_normal(n), 1500) * np.exp(-tt * 90) + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40) * 0.6
place(L, click / np.max(np.abs(click)), LIGHTS_OFF, 0.35); place(R, click / np.max(np.abs(click)), LIGHTS_OFF, 0.35)
heart = boom(0.5, 70, 45, 0.1)
for k in range(6): place(L, heart, 46.2 + k * 0.92, 0.12); place(R, heart, 46.2 + k * 0.92, 0.12)

# ---------- escena 6: láseres, tensión creciente y remate ----------
laser = (np.sin(2 * np.pi * 880 * t + 3 * np.sin(2 * np.pi * 6 * t)) * 0.4 + np.sin(2 * np.pi * 1760 * t) * 0.15) * env_win(CUTS[4], ENDCARD, 0.6)
add(laser * 0.006)
for k in range(16):
    n = int(0.18 * SR); tt = np.arange(n) / SR
    zap = np.sin(2 * np.pi * (2400 - 6000 * tt) * tt) * np.exp(-tt * 25)
    place(L if k % 2 else R, zap, 52.3 + k * 0.55, 0.05)
riser = bp(rng.standard_normal(N), 800, 6000) * env_win(56.5, PART2, 0.01) * np.clip((t - 56.5) / 4.6, 0, 1) ** 2 * 0.05
add(riser, np.roll(riser, 200))
riser2 = bp(rng.standard_normal(N), 500, 7000) * env_win(64.2, ENDCARD, 0.01) * np.clip((t - 64.2) / 2.0, 0, 1) ** 3 * 0.09
add(riser2, np.roll(riser2, 150))
# acorde grave sostenido en la tarjeta final
chord = sum(np.sin(2 * np.pi * f * t) for f in (55, 65.4, 82.4, 110)) * env_win(ENDCARD, D + 3, 0.4) * np.clip((D - t) / 2.5, 0, 1)
add(lp(chord, 400) * 0.04)

# ---------- mezcla final ----------
L += voice; R += voice
mix = np.stack([L, R], 1)
mix *= 10 ** (-1.0 / 20) / np.max(np.abs(mix))
fade = np.clip((D - t) / 0.4, 0, 1)[:, None]; mix *= fade
import wave
with wave.open("build/mix.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("mix ok", D, "drone/voice rms ratio:", round(rms(drone) / rms(voiced), 3))

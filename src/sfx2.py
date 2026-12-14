"""Parte 2 · diseño sonoro sintetizado (numpy + scipy).
Voz + pulso épico grave (RMS = 10 % de la voz) + estática digital (Zola) + choques metálicos
+ explosiones graves + whoosh suave en cada cambio de plano. Salida: build2/mix.wav"""
import json, wave
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(11)
voice = np.load("build2/voice.npy").astype(np.float64)
tl = json.load(open("build2/timeline.json"))
D = tl["duration"]; N = int(D * SR)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
t = np.arange(N) / SR

CUTS = [4.6, 7.6, 11.8, 16.0, 20.7, 25.4, 30.9, 36.4, 39.3, 43.1, 45.7, 48.2, 50.6, 54.6, 60.6, 65.0]
BEATS = tl["beats"]
MASK_FALL, THROW, SAVE, CTA = 31.7, 45.9, 51.35, 65.45

def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'highpass', fs=SR, output='sos'), x)
def win(a, b, fade=0.5): return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
L = np.zeros(N); R = np.zeros(N)
def place(snd, at, g=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(snd))
    if i >= N or j <= 0: return
    s = snd[max(0, -i):j - i] * g; i = max(i, 0)
    L[i:j] += s * (1 - pan) ; R[i:j] += s * (1 + pan)
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)

# ---------- pulso épico grave de suspenso (10 % de la voz) ----------
beat = 60 / 96; ph = (t % beat) / beat
pulse = np.exp(-ph * 7) + 0.55 * np.exp(-((ph - 0.27) % 1) * 9)
drone = (np.sin(2 * np.pi * 46.25 * t) + 0.6 * np.sin(2 * np.pi * 69.3 * t) + 0.4 * np.sin(2 * np.pi * 92.5 * t + 0.4)) * (0.35 + 0.65 * pulse)
drone = lp(drone + 0.8 * lp(rng.standard_normal(N), 100), 280) * np.clip(t / 1.0, 0, 1) * np.clip((D - t) / 1.2, 0, 1)
voiced = voice[np.abs(voice) > 0.02]
drone *= 0.10 * rms(voiced) / rms(drone)
L += drone; R += drone

# ---------- whoosh suave en cada cambio de plano ----------
def whoosh(dur=0.6, lo=300, hi=4500):
    n = int(dur * SR); x = rng.standard_normal(n); tt = np.arange(n) / n; out = np.zeros(n)
    for k in range(0, n, 512):
        f = lo * (hi / lo) ** tt[min(k + 256, n - 1)]; seg = bp(x[max(0, k - 2048):k + 512], max(60, f * 0.6), min(SR / 2 - 200, f * 1.5)); out[k:k + 512] = seg[-len(out[k:k + 512]):]
    return norm(out * np.sin(np.pi * tt) ** 2 * tt ** 0.6)
for i, c in enumerate(CUTS): place(whoosh(), c - 0.42, 0.13, 0.25 * (-1) ** i)

# ---------- golpes y explosiones graves ----------
def boom(dur=2.4, f0=95, f1=30, noise=0.6):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-tt * 6)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.0) + noise * lp(rng.standard_normal(n), 900) * np.exp(-tt * 12))
def explosion(dur=3.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    rumble = lp(rng.standard_normal(n), 380) * np.exp(-tt * 1.6) * 3; crack = rng.standard_normal(n) * np.exp(-tt * 30)
    debris = bp(rng.standard_normal(n), 1500, 6000) * (rng.random(n) > 0.992) * np.exp(-tt * 2.5) * 4
    return norm(rumble + crack * 0.8 + debris + boom(dur, 70, 28, 0) * 0.8)
place(boom(), 0.25, 0.5)
for b in BEATS: place(boom(), b + 0.05, 0.4)
for at, g, pan in [(28.157, 0.55, -0.3), (43.6, 0.3, -0.4), (44.6, 0.3, 0.4), (45.9, 0.25, 0.3), (47.0, 0.3, 0.4), (48.6, 0.45, 0.2), (49.141, 0.7, 0), (49.4, 0.45, -0.3)]:
    place(explosion(), at, g, pan)

# ---------- choque metálico del escudo ----------
def clang(dur=3.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    parts = [(523, 1.0, 1.6), (1244, 0.7, 2.2), (2093, 0.55, 2.8), (2794, 0.4, 3.6), (3729, 0.35, 4.5), (5274, 0.25, 6), (887, 0.5, 1.9)]
    s = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, a, d in parts)
    return norm(s + 1.6 * hp(rng.standard_normal(n), 2000) * np.exp(-tt * 40) + 1.2 * np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 10))
place(clang(), 0.25, 0.45)
place(clang(), 26.4, 0.25, -0.3)
place(clang(), MASK_FALL, 0.3, -0.2)          # la máscara se suelta
place(clang(), 33.4, 0.2, 0.3)                # golpea el asfalto
place(clang(), 48.05, 0.45)                   # el escudo llega a cámara

# ---------- chispas de metal (portada y autopista) ----------
grind = bp(rng.standard_normal(N), 2500, 9000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.8 * t))) * (rng.random(N) > 0.6)
L += grind * 0.03 * (win(0, 4.6, 0.2) + win(25.4, 30.9, 0.3)); R += grind * 0.03 * (win(0, 4.6, 0.2) + win(25.4, 30.9, 0.3))

# ---------- estática digital en la escena de Zola ----------
zola = win(7.9, 16.0, 0.2)
static = hp(rng.standard_normal(N), 1500) * (0.4 + 0.6 * (np.sin(2 * np.pi * 7.3 * t) > 0.6)) * 0.035
hum = (signal.square(2 * np.pi * 60 * t) * 0.3 + np.sin(2 * np.pi * 120 * t)) * 0.012
crt = np.sin(2 * np.pi * 15734 * t) * 0.003
burst = np.zeros(N)
for b0, b1 in [(10.15, 10.6), (13.6, 13.9), (15.2, 16.0)]: burst += hp(rng.standard_normal(N), 800) * win(b0, b1, 0.03) * 0.09
dig = (static + hum + crt) * zola + burst
L += dig; R += dig
for k in range(12): place(norm(np.sin(2 * np.pi * 1800 * np.arange(int(0.06 * SR)) / SR) * np.exp(-np.arange(int(0.06 * SR)) / SR * 50)), 8.0 + k * 0.22, 0.05, 0.4 * ((k % 3) - 1))  # monitores encendiéndose

# ---------- radar / mira láser ----------
for k in range(14): place(norm(np.sin(2 * np.pi * (1500 + 300 * (k % 3)) * np.arange(int(0.12 * SR)) / SR) * np.exp(-np.arange(int(0.12 * SR)) / SR * 20)), 21.0 + k * 0.25, 0.06, 0.3 * ((k % 3) - 1))

# ---------- electricidad: memoria borrada ----------
zap = hp(signal.sawtooth(2 * np.pi * 95 * t + 4 * np.sin(2 * np.pi * 13 * t)), 400) * (rng.random(N) > 0.3) * (np.sin(t * 9) > 0.1)
L += zap * 0.035 * win(39.3, 43.1, 0.1); R += zap * 0.035 * win(39.3, 43.1, 0.1)

# ---------- viento de vuelo (Falcon) y lanzamiento ----------
wind = bp(rng.standard_normal(N), 200, 1800) * 0.05 * win(43.1, 45.8, 0.3)
L += wind; R += np.roll(wind, 500)
place(whoosh(0.9, 200, 6000), THROW - 0.2, 0.3)

# ---------- bajo el agua ----------
uw = win(50.6, 54.7, 0.2)
L += lp(rng.standard_normal(N), 250) * 0.12 * uw; R += lp(rng.standard_normal(N), 250) * 0.12 * uw
for k in range(26):
    n = int(0.08 * SR); tt = np.arange(n) / SR; f0 = 300 + rng.random() * 600
    place(np.sin(2 * np.pi * (f0 + 4000 * tt) * tt) * np.exp(-tt * 40), 50.7 + rng.random() * 3.8, 0.06, rng.uniform(-0.6, 0.6))

# ---------- niebla / viento final y acorde ----------
fog = bp(rng.standard_normal(N), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t)) * 0.04 * win(54.6, D + 2, 0.8)
L += fog; R += np.roll(fog, 900)
chord = sum(np.sin(2 * np.pi * f * t) for f in (55, 65.4, 82.4, 110, 130.8)) * win(60.6, D + 3, 1.2) * np.clip((D - t) / 2.5, 0, 1)
L += lp(chord, 500) * 0.035; R += lp(chord, 500) * 0.035
place(boom(2.5, 80, 30, 0.3), CTA, 0.35)

# ---------- mezcla ----------
L += voice; R += voice
mix = np.stack([L, R], 1); mix *= 10 ** (-1 / 20) / np.max(np.abs(mix)); mix *= np.clip((D - t) / 0.4, 0, 1)[:, None]
with wave.open("build2/mix.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("mix ok", D, "pulso/voz RMS:", round(rms(drone) / rms(voiced), 3))

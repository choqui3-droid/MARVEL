"""Diseño sonoro sintetizado en Python (numpy): cama rítmica épica grave
(10 % del nivel RMS de la voz), whooshes en cada cambio de viñeta, golpe
metálico del escudo, 'snikt' de garras e impactos graves. Mezcla final estéreo.

Uso: python3 sfx.py build/timeline.json build/timeline_voice.npy build/mix.wav
"""
import json, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(42)


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def fft_filter(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)) + 1e-12)


# ------------------------------------------------------------------ SFX
def whoosh(d=0.75):
    t = t_axis(d)
    n = rng.standard_normal(len(t))
    lo = fft_filter(n, 250, 900)
    hi = fft_filter(n, 1200, 5000)
    k = t / d
    x = lo * (1 - k) + hi * k * 0.7                     # barrido de grave a agudo
    env = np.sin(np.pi * np.clip(k, 0, 1)) ** 2.2
    x = x * env
    x /= np.abs(x).max()
    pan = np.clip(k, 0, 1)                              # paneo izquierda -> derecha
    return np.stack([x * np.cos(pan * np.pi / 2), x * np.sin(pan * np.pi / 2)], 1) * 1.3


def clang(d=1.6, base=1.0):
    t = t_axis(d)
    parts = [(520, 1.0, 1.1), (1243, 0.7, 0.8), (1781, 0.55, 0.6), (2957, 0.4, 0.45), (4110, 0.3, 0.3), (6020, 0.2, 0.2)]
    x = np.zeros_like(t)
    for f, a, dec in parts:
        x += a * np.sin(2 * np.pi * f * base * t + rng.uniform(0, 6)) * np.exp(-t / dec * 2.2)
    tr = rng.standard_normal(len(t)) * np.exp(-t / 0.012)
    x += fft_filter(tr, 1500, 9000) * 0.9
    x /= np.abs(x).max()
    return np.stack([x, x], 1)


def snikt():
    out = np.zeros((int(0.9 * SR), 2))
    for i, off in enumerate((0.0, 0.05, 0.1)):
        d = 0.35
        t = t_axis(d)
        n = fft_filter(rng.standard_normal(len(t)), 3500, 11000)
        scrape = n * np.exp(-t / 0.07) * (t < 0.2)
        ring = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((3300 + i * 140, 0.5), (5150, 0.3), (7400, 0.2)))
        ring *= np.exp(-t / 0.12)
        x = scrape + ring * 0.6
        s = int(off * SR)
        out[s:s + len(x), 0] += x * (1.0 - 0.25 * i)
        out[s:s + len(x), 1] += x * (0.75 + 0.25 * i)
    return out / np.abs(out).max()


def boom(d=2.0):
    t = t_axis(d)
    f = 30 + 45 * np.exp(-t / 0.25)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t / 0.65)
    x += fft_filter(rng.standard_normal(len(t)), None, 180) * np.exp(-t / 0.3) * 0.6
    x /= np.abs(x).max()
    return np.stack([x, x], 1)


def zap(d=1.2):
    t = t_axis(d)
    f = 180 + 90 * np.sin(2 * np.pi * 7 * t)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3
    x = fft_filter(x + rng.standard_normal(len(t)) * 0.3, 200, 2500) * np.exp(-t / 0.5)
    x /= np.abs(x).max()
    return np.stack([x, x], 1)


# ------------------------------------------------------------------ música
def music_bed(total):
    bpm = 92
    beat = 60 / bpm
    n = int(total * SR)
    out = np.zeros(n)
    # bombo grave + tom tipo taiko
    kt = t_axis(0.6)
    kick = np.sin(2 * np.pi * np.cumsum(45 + 70 * np.exp(-kt / 0.05)) / SR) * np.exp(-kt / 0.22)
    tt = t_axis(0.5)
    tom = np.sin(2 * np.pi * np.cumsum(80 + 40 * np.exp(-tt / 0.08)) / SR) * np.exp(-tt / 0.18)
    tom += fft_filter(rng.standard_normal(len(tt)), 100, 700) * np.exp(-tt / 0.05) * 0.4
    b = 0
    while b * beat < total:
        s = int(b * beat * SR)
        pos = b % 8
        if pos in (0, 3, 4):
            seg = kick[: n - s]
            out[s:s + len(seg)] += seg
        if pos in (6, 7):
            seg = tom[: n - s] * (0.7 if pos == 6 else 0.9)
            out[s:s + len(seg)] += seg
        b += 1
    # dron grave con progresión Dm - Bb - F - C (2 compases cada uno)
    roots = [73.42, 58.27, 87.31, 65.41]
    t = np.arange(n) / SR
    bar2 = beat * 8
    idx = (t // bar2).astype(int) % 4
    f0 = np.array(roots)[idx]
    ph = 2 * np.pi * np.cumsum(f0) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 7))
    fifth = sum(np.sin(k * ph * 1.5) / k for k in range(1, 5))
    drone = fft_filter(saw + 0.5 * fifth, None, 260)
    swell = 0.75 + 0.25 * np.sin(2 * np.pi * t / bar2)
    out += drone * 0.35 * swell
    out = fft_filter(out, 28, None)
    return out


def main(tl_path, voice_npy, out_wav):
    tl = json.load(open(tl_path))
    total = tl["total"]
    voice = np.load(voice_npy).astype(np.float64)
    n = int(total * SR)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    vr = rms(voice[np.abs(voice) > 0.01])              # RMS de la voz activa

    # cama musical: 10 % del RMS de la voz mientras narra; crece en el cierre
    m = music_bed(total)
    m *= (0.10 * vr) / rms(m)
    t = np.arange(n) / SR
    ve = tl["voice_end"]
    outro = 1 + 1.2 * np.clip((t - ve) / 1.5, 0, 1)
    fade = np.clip((total - t) / 1.6, 0, 1)
    fade_in = np.clip(t / 0.8, 0, 1)
    m *= outro * fade * fade_in
    mix = np.stack([m, m], 1)
    mix += np.stack([voice, voice], 1)

    def add(snd, at, gain):
        s = int(at * SR)
        e = min(n, s + len(snd))
        if s < n:
            mix[s:e] += snd[: e - s] * gain * vr * 3.2

    sc = tl["scenes"]
    words = tl["words"]
    e = next(w["end"] for w in words if w["raw"] == "cine.")
    s2 = next(w["start"] for w in words if w["start"] > e)
    cuts = [(e + s2) / 2] + [s["start"] for s in sc[1:]]
    add(boom(), 0.05, 0.55)                     # apertura
    add(whoosh(0.9), 0.15, 0.35)                # título entrando
    add(boom(1.4), 1.72, 0.45)                  # sello PARTE 3/3
    add(clang(1.2, 1.25), 1.74, 0.22)
    for c in cuts:                              # whoosh en cada cambio de viñeta
        add(whoosh(0.75), c - 0.45, 0.42)
    add(clang(), sc[1]["start"] + 0.75, 0.40)   # escudo de Sam Wilson
    add(boom(1.6), sc[2]["start"] + 0.1, 0.30)  # Thunderbolts
    add(snikt(), sc[3]["start"] + 0.42, 0.42)   # garras de Wolverine
    add(boom(), sc[4]["start"] + 0.35, 0.45)    # choque contra Doom
    add(zap(), sc[4]["start"] + 0.4, 0.16)
    add(boom(1.8), sc[5]["start"] + 0.55, 0.35) # ¡LISTO PARA DOOMSDAY!
    add(clang(1.4, 0.8), sc[5]["start"] + 0.6, 0.15)

    peak = np.abs(mix).max()
    mix *= 0.89 / peak                           # pico a -1 dBFS
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("mezcla:", out_wav, round(len(pcm) / SR, 2), "s; música/voz RMS = 0.10")


if __name__ == "__main__":
    main(*sys.argv[1:4])

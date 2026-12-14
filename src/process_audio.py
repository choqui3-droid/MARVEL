"""Recorta silencios largos (>0.25 s) de la voz, añade pausas dramáticas entre
bloques narrativos y remapea los tiempos de cada palabra.
Salida: voz.mp3 + build/timeline.json (palabras, escenas, eventos SFX)."""
import json, subprocess, numpy as np, sys, re

SR = 48000
raw_mp3, words_json, out_mp3, out_json = sys.argv[1:5]
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", raw_mp3, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.float32).copy()
words = json.load(open(words_json))

# --- tokens del guion con puntuación, alineados con las palabras de edge-tts ---
from tts import TEXT
tokens = TEXT.split()
aligned, ti = [], 0
for w in words:
    if w["text"] == "2 partes":                         # edge-tts fusiona "2 partes"
        mid = (w["start"] + w["end"]) / 2
        aligned.append(dict(text="2", raw="2", start=w["start"], end=mid - .02))
        aligned.append(dict(text="partes", raw="partes", start=mid, end=w["end"]))
        ti += 2; continue
    aligned.append(dict(text=w["text"], raw=tokens[ti], start=w["start"], end=w["end"]))
    ti += 1
assert ti == len(tokens), (ti, len(tokens))

# --- detección de silencios por energía (ventanas 10 ms) ---
hop = SR // 100
env = np.sqrt(np.convolve(x**2, np.ones(hop) / hop, "same"))[::hop]
quiet = env < 0.012
sil = []                                           # (inicio, fin) en segundos
i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        sil.append((i / 100, j / 100)); i = j
    else: i += 1

# pausas extra tras ciertas palabras (cambio de bloque / fin de oración)
SECTION_BREAK = {"distintos.": 1.3, "Thor.": 1.6, "creados.": 1.6, "cueste.": 2.0,
                 "Vengadores.": 2.0, "cine.": 0.6}
def extra_after(tok):
    if tok in SECTION_BREAK: return SECTION_BREAK[tok]
    if tok.endswith(".") or tok.endswith(":"): return 0.5
    return 0.0

LEAD_IN = 1.8         # silencio inicial: sting de apertura
MAXSIL = 0.25
segments = []          # (old_start, old_end, new_start)
out = [np.zeros(int(LEAD_IN * SR), np.float32)]
t_new, t_old = LEAD_IN, 0.0
# Cortes: cada silencio > MAXSIL se reduce a MAXSIL (+ pausa extra si cae tras fin de bloque)
cuts = []
for a, b in sil:
    if b - a <= MAXSIL and not (a <= 0.05) : continue
    # palabra que termina justo antes del silencio
    prev = [w for w in aligned if w["end"] <= a + 0.12]
    extra = extra_after(prev[-1]["raw"]) if prev else 0.0
    if a <= 0.05:   # silencio inicial: eliminar
        cuts.append((a, b, 0.0)); continue
    if b >= len(x) / SR - 0.05:   # silencio final
        cuts.append((a, b, 0.0)); continue
    cuts.append((a + MAXSIL / 2, b - MAXSIL / 2, extra))
for a, b, extra in cuts:
    sa, sb = int(t_old * SR), int(a * SR)
    if sb > sa:
        segments.append((t_old, a, t_new)); out.append(x[sa:sb]); t_new += a - t_old
    if extra > 0:
        out.append(np.zeros(int(extra * SR), np.float32)); t_new += extra
    t_old = b
if t_old < len(x) / SR:
    segments.append((t_old, len(x) / SR, t_new)); out.append(x[int(t_old * SR):]); t_new += len(x) / SR - t_old
voice = np.concatenate(out)
# fade corto en cada empalme ya es innecesario: cortes caen en silencio
def remap(t):
    for a, b, n in segments:
        if a - 0.01 <= t <= b + 0.01: return n + min(max(t - a, 0), b - a)
    best = min(segments, key=lambda s: min(abs(t - s[0]), abs(t - s[1])))
    return best[2] + (0 if t < best[0] else best[1] - best[0])
for w in aligned:
    w["start"], w["end"] = round(remap(w["start"]), 3), round(remap(w["end"]), 3)

voice_end = len(voice) / SR
TAIL = 6.6                                         # cierre: música + CTA tras "Porque..."
total = voice_end + TAIL
voice = np.concatenate([voice, np.zeros(int(TAIL * SR), np.float32)])

# --- escenas ligadas a la narración ---
def start_of(tok):
    return next(w["start"] for w in aligned if w["raw"] == tok)
def after(tok):
    e = next(w["end"] for w in aligned if w["raw"] == tok)
    s = min((w["start"] for w in aligned if w["start"] > e), default=e)
    return (e + s) / 2
bounds = [0.0, after("distintos."), after("Thor."), after("creados."), after("cueste."),
          after("Vengadores."), total]
scenes = [dict(start=round(bounds[i], 3), end=round(bounds[i + 1], 3)) for i in range(6)]

subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-c:a", "libmp3lame", "-b:a", "192k", out_mp3], input=voice.tobytes(), check=True)
np.save(out_json.replace(".json", "_voice.npy"), voice)
json.dump(dict(total=round(total, 3), voice_end=round(voice_end, 3), words=aligned, scenes=scenes),
          open(out_json, "w"), ensure_ascii=False, indent=1)
print("voz:", round(voice_end, 2), "s  total:", round(total, 2), "s")
for i, s in enumerate(scenes): print("escena", i + 1, s, round(s["end"] - s["start"], 2))

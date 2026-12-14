"""Parte 2: ensambla la voz final. La voz recortada (+13 %, sin silencios > 0.25 s) dura ~53 s,
así que se añaden respiros no hablados (entrada, una pausa por cambio de acto y un cierre) que se
cubren con música y SFX, para que el video dure entre 68 y 78 s. Desplaza también los tiempos por palabra."""
import json, sys, numpy as np
from scipy.io import wavfile
B = sys.argv[1] if len(sys.argv) > 1 else 'build_p2'
LEAD, GAP, TAIL = 2.5, 1.25, 6.5
d = json.load(open(f'{B}/words.json')); sr, v = wavfile.read(f'{B}/voz.wav')
acts = d['acts']; parts, shift = [np.zeros(int(LEAD * sr), v.dtype)], []
for i, a in enumerate(acts):
    s0, s1 = int(round(a['start'] * sr)), int(round(a['end'] * sr)) if i < len(acts) - 1 else len(v)
    off = LEAD + i * GAP; shift.append(off)
    parts.append(v[s0:s1])
    if i < len(acts) - 1: parts.append(np.zeros(int(GAP * sr), v.dtype))
out = np.concatenate(parts)
wavfile.write(f'{B}/voz_final.wav', sr, out)
for w in d['words']: w['s'] = round(w['s'] + shift[w['act']], 3); w['e'] = round(w['e'] + shift[w['act']], 3)
for i, a in enumerate(acts): a['start'] = round(a['start'] + shift[i], 3); a['end'] = round(a['end'] + shift[i], 3)
d['total'] = len(out) / sr; d['tail'] = TAIL; d['voice_only'] = len(v) / sr
json.dump(d, open(f'{B}/words_final.json', 'w'), ensure_ascii=False, indent=1)
print(f"voz recortada {len(v)/sr:.2f}s -> pista de voz {len(out)/sr:.2f}s -> video {len(out)/sr + TAIL:.2f}s")
print([(a['start'], a['end']) for a in acts])

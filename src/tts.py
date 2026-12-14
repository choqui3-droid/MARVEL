"""Genera voz.mp3 con edge-tts (es-MX-JorgeNeural, +18%, -2Hz) por actos, los une
sin pausas y elimina con FFmpeg (silenceremove) todo silencio mayor a 0.15 s.
Los tiempos por palabra se re-mapean con silencedetect y se guardan en words.json."""
import asyncio, json, subprocess, os, sys
import ssl, edge_tts, edge_tts.communicate as _ec
# Confiar en el CA del sistema/proxy si existe
if os.path.exists("/root/.ccr/ca-bundle.crt"):
    _ec.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")

VOICE, RATE, PITCH, PAUSE = "es-MX-JorgeNeural", "+18%", "-2Hz", 0.0
MAXSIL, KEEP, THR = 0.15, 0.04, "-40dB"
ACTS = [
 "Si vas a entrar al cine a ver Avengers: Doomsday y llevas años sin seguir las películas de Marvel, quédate porque en estas 3 partes te resumo absolutamente todo lo que necesitas entender.",
 "Parte 1: Cómo se rompió el multiverso.",
 "Después de Endgame, los Vengadores se separaron y el universo quedó sin líderes. Pero el verdadero caos empezó lejos de la Tierra, con Loki.",
 "Tras destruir el Telar del Tiempo, Loki se sacrificó para convertirse en el Dios de las Historias, sosteniendo con sus propias manos un árbol gigante de infinitas líneas temporales para que todas pudieran vivir.",
 "El problema es que al liberar tantos universos sin control, las realidades empezaron a chocar entre sí. En Marvel, cuando dos universos colisionan, ocurre una Incursión, un evento catastrófico que destruye ambas tierras por completo.",
 "Doctor Strange ya provocó una al cruzar dimensiones usando magia oscura, dejando una grieta abierta en su propio mundo.",
 "Y por si fuera poco, Deadpool y Wolverine terminaron alterando aún más el tejido del tiempo al salvar su universo de la destrucción.",
 "Ahora mismo, el multiverso está fracturado, sin un equipo de Vengadores que lo proteja... y desde otra realidad, alguien acaba de notar esa grieta.",
 "Guarda este video y entra a ver la Parte 2, donde te explico quién es el nuevo villano con el rostro de Iron Man. Porque...",
]
import argparse
_ap = argparse.ArgumentParser()
_ap.add_argument("out", nargs="?", default="build")
_ap.add_argument("--script", help="JSON con la lista de actos (por defecto: guion de la Parte 1)")
_ap.add_argument("--rate", default=RATE); _ap.add_argument("--maxsil", type=float, default=MAXSIL)
_args = _ap.parse_args()
OUT, RATE, MAXSIL = _args.out, _args.rate, _args.maxsil
if _args.script: ACTS = json.load(open(_args.script, encoding="utf-8"))

def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).decode())

async def synth(i, text):
    c = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
    words = []
    path = f"{OUT}/act{i}.mp3"
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "s": ch["offset"]/1e7, "d": ch["duration"]/1e7})
    return path, words

async def main():
    os.makedirs(OUT, exist_ok=True)
    allw, acts, t = [], [], 0.0
    wavs = []
    for i, txt in enumerate(ACTS):
        p, ws = await synth(i, txt)
        wav = f"{OUT}/act{i}.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-i",p,"-ar","48000","-ac","1",wav], check=True)
        d = dur(wav)
        for w in ws:
            allw.append({"w": w["w"], "s": round(t+w["s"],3), "e": round(t+w["s"]+w["d"],3), "act": i})
        acts.append({"act": i, "start": round(t,3), "end": round(t+d,3)})
        wavs.append(wav)
        t += d + PAUSE
    with open(f"{OUT}/list.txt","w") as f:
        for w in wavs: f.write(f"file '{os.path.abspath(w)}'\n")
    raw = f"{OUT}/voz_raw.wav"
    subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{OUT}/list.txt","-c:a","pcm_s16le",raw], check=True)
    # 1) detectar silencios > 0.15 s para re-mapear los tiempos
    log = subprocess.run(["ffmpeg","-i",raw,"-af",f"silencedetect=noise={THR}:d={MAXSIL}","-f","null","-"],capture_output=True,text=True).stderr
    import re
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    sil = list(zip(st, en))
    # 2) eliminar los silencios con FFmpeg silenceremove (deja KEEP s de respiro)
    subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-af",
        f"silenceremove=start_periods=1:start_threshold={THR}:stop_periods=-1:stop_duration={MAXSIL - 0.05:.2f}:stop_threshold={THR}:stop_silence={KEEP}:detection=rms:window=0.01",
        "-c:a","pcm_s16le",f"{OUT}/voz.wav"], check=True)
    # re-mapeo exacto a nivel de muestra: silenceremove sólo borra tramos, el resto queda idéntico
    import numpy as np
    from scipy.io import wavfile
    _, A = wavfile.read(raw); _, Bv = wavfile.read(f"{OUT}/voz.wav")
    segs, i_, j_, n = [], 0, 0, 256
    while j_ < len(Bv):
        # longitud de coincidencia desde (i_, j_)
        m = min(len(A) - i_, len(Bv) - j_)
        eq = A[i_:i_ + m] == Bv[j_:j_ + m]
        bad = np.flatnonzero(~eq)
        L = m if len(bad) == 0 else bad[0]
        if L > 0: segs.append((i_, j_, L)); i_ += L; j_ += L; continue
        # buscar el siguiente punto del original donde continúa el recortado
        tgt = Bv[j_:j_ + n]; cand = np.flatnonzero(A[i_:] == tgt[0]) + i_
        for c in cand:
            if np.array_equal(A[c:c + len(tgt)], tgt): i_ = c; break
        else: raise SystemExit("no se pudo alinear el audio")
    SR_ = 48000
    def remap(t):
        x = t * SR_
        for a0, b0, L in segs:
            if x < a0: return b0 / SR_   # cae en un silencio borrado
            if x < a0 + L: return (b0 + x - a0) / SR_
        return len(Bv) / SR_
    lg = subprocess.run(["ffmpeg","-i",f"{OUT}/voz.wav","-af",f"silencedetect=noise={THR}:d=0.03","-f","null","-"],capture_output=True,text=True).stderr
    gb = [float(x) for x in re.findall(r"silence_duration: ([\d.]+)", lg)]
    print("segmentos", len(segs), "| silencio más largo restante:", max(gb or [0]))
    for w in allw: w["s"], w["e"] = round(remap(w["s"]),3), round(remap(w["e"]),3)
    for a in acts: a["start"], a["end"] = round(remap(a["start"]),3), round(remap(a["end"]),3)
    total = dur(f"{OUT}/voz.wav")
    expect = remap(dur(raw))
    if abs(expect - total) > 0.08: print("AVISO: desajuste del mapa", expect, total)
    print(f"original {dur(raw):.2f}s, silencios {len(sil)}, final {total:.2f}s, esperado por mapa {expect:.2f}s")
    subprocess.run(["ffmpeg","-y","-v","error","-i",f"{OUT}/voz.wav","-b:a","192k",f"{OUT}/voz.mp3"], check=True)
    json.dump({"words": allw, "acts": acts, "total": total}, open(f"{OUT}/words.json","w"), ensure_ascii=False, indent=1)
    print("total", total, "words", len(allw))
    for a in acts: print(a)

asyncio.run(main())

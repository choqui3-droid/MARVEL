"""Genera voz.mp3 con edge-tts (es-MX-JorgeNeural, +8%, -2Hz) por actos,
une con pausas dramáticas de 0.35 s y guarda tiempos por palabra en words.json."""
import asyncio, json, subprocess, os, sys
import ssl, edge_tts, edge_tts.communicate as _ec
# Confiar en el CA del sistema/proxy si existe
if os.path.exists("/root/.ccr/ca-bundle.crt"):
    _ec.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")

VOICE, RATE, PITCH, PAUSE = "es-MX-JorgeNeural", "+8%", "-2Hz", 0.35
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
OUT = sys.argv[1] if len(sys.argv) > 1 else "build"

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
    subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i","anullsrc=r=48000:cl=mono","-t",str(PAUSE),f"{OUT}/pause.wav"], check=True)
    with open(f"{OUT}/list.txt","w") as f:
        for i, w in enumerate(wavs):
            f.write(f"file '{os.path.abspath(w)}'\n")
            if i < len(wavs)-1: f.write(f"file '{os.path.abspath(OUT)}/pause.wav'\n")
    subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{OUT}/list.txt","-c:a","pcm_s16le",f"{OUT}/voz.wav"], check=True)
    subprocess.run(["ffmpeg","-y","-v","error","-i",f"{OUT}/voz.wav","-b:a","192k",f"{OUT}/voz.mp3"], check=True)
    json.dump({"words": allw, "acts": acts, "total": dur(f"{OUT}/voz.wav")}, open(f"{OUT}/words.json","w"), ensure_ascii=False, indent=1)
    print("total", dur(f"{OUT}/voz.wav"), "words", len(allw))
    for a in acts: print(a)

asyncio.run(main())

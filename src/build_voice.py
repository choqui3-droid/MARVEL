"""Monta voz.mp3: separa la toma en frases (por los silencios entre oraciones),
recorta silencios muertos y reinserta pausas dramáticas controladas.
Genera build/timeline.json con los tiempos finales de cada palabra."""
import json, subprocess, numpy as np
SR = 48000
LEAD = 0.45          # entrada antes de la primera palabra
GAP = 1.15           # pausa dramática entre frases (antes ~0.76 + cola)
TAIL = 4.2           # cola final para el remate "PARTE 2"
words = json.load(open("build/words_raw.json"))
raw = subprocess.run(["ffmpeg","-v","error","-i","build/voz_raw.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy()
# fronteras de frase = huecos > 0.5 s entre palabras
sent=[[words[0]]]
for p,n in zip(words,words[1:]):
    if n["t"]-(p["t"]+p["d"])>0.5: sent.append([])
    sent[-1].append(n)
out=[np.zeros(int(LEAD*SR),np.float32)]; cur=LEAD; tl=[]
for i,s in enumerate(sent):
    st=max(0,s[0]["t"]-0.06); en=s[-1]["t"]+s[-1]["d"]+0.12
    seg=a[int(st*SR):int(en*SR)].copy()
    f=int(0.008*SR); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
    for w in s: tl.append({"w":w["w"],"t":round(cur+w["t"]-st,3),"e":round(cur+w["t"]-st+w["d"],3),"s":i})
    out.append(seg); cur+=len(seg)/SR
    gap = TAIL if i==len(sent)-1 else GAP
    out.append(np.zeros(int(gap*SR),np.float32)); cur+=gap
v=np.concatenate(out)
v=v/np.max(np.abs(v))*0.89
np.save("build/voice.npy",v)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-c:a","libmp3lame","-b:a","192k","voz.mp3"],input=v.tobytes())
json.dump({"duration":round(len(v)/SR,3),"sentences":[[x["w"] for x in s] for s in sent],"words":tl},open("build/timeline.json","w"),ensure_ascii=False,indent=1)
print("dur",len(v)/SR, "sentences",len(sent))
for i,s in enumerate(sent):
    ws=[x for x in tl if x["s"]==i]; print(i, ws[0]["t"], ws[-1]["e"], " ".join(x["w"] for x in ws)[:70])

"""Parte 2: recorta TODOS los silencios > 0.20 s y añade golpes dramáticos (rellenos con SFX)
solo en los giros de la historia; genera voz.mp3 de la parte 2 y build2/timeline.json."""
import json, subprocess, numpy as np
SR = 48000; LEAD = 1.3; TAIL = 5.2; BEAT = 1.25; MAXGAP = 0.20
BEATS = {"adentro", "verdad", "gigantes", "autopista", "Barnes", "arma", "SHIELD", "Doomsday", "2 partes"}
words = json.load(open("build2/words_raw.json"))
raw = subprocess.run(["ffmpeg","-v","error","-i","build2/voz_raw.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy()
chunks=[[words[0]]]
for p,n in zip(words,words[1:]):
    if n["t"]-(p["t"]+p["d"])>MAXGAP: chunks.append([])
    chunks[-1].append(n)
out=[np.zeros(int(LEAD*SR),np.float32)]; cur=LEAD; tl=[]; beats=[]; seen=set()
for i,c in enumerate(chunks):
    st=max(0,c[0]["t"]-0.04); en=c[-1]["t"]+c[-1]["d"]+0.06
    seg=a[int(st*SR):int(en*SR)].copy(); f=int(0.006*SR); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
    for w in c: tl.append({"w":w["w"],"t":round(cur+w["t"]-st,3),"e":round(cur+w["t"]-st+w["d"],3),"s":i})
    out.append(seg); cur+=len(seg)/SR
    last=c[-1]["w"]
    if i==len(chunks)-1: gap=TAIL
    elif last in BEATS and last not in seen: gap=BEAT; seen.add(last); beats.append(round(cur,3))
    else: gap=MAXGAP-0.10
    out.append(np.zeros(int(gap*SR),np.float32)); cur+=gap
v=np.concatenate(out); v=v/np.max(np.abs(v))*0.89
np.save("build2/voice.npy",v)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-c:a","libmp3lame","-b:a","192k","voz_parte2.mp3"],input=v.tobytes())
json.dump({"duration":round(len(v)/SR,3),"beats":beats,"words":tl},open("build2/timeline.json","w"),ensure_ascii=False,indent=1)
print("dur",len(v)/SR,"beats",beats)
for w in tl: print(w["t"],w["w"],end=" | ")

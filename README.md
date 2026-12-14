# Antes de Doomsday · Parte 1/3 — Cómo se rompió el multiverso

- **v2 (actual): `marvel_doomsday_parte1_v2.mp4`**, 68.2 s, 1080x1920 @ 30 fps, ritmo de tráiler
- v1: `marvel_doomsday_parte1.mp4`, 86.2 s (la voz de v1 ya no está en `assets/audio`, que guarda la de v2)

### Cambios de v2
- Voz `es-MX-JorgeNeural` a rate +18 %, pitch −2 Hz. Los silencios mayores a 0.15 s se eliminan con FFmpeg `silenceremove`, y los tiempos de cada palabra se recalculan alineando el audio muestra a muestra.
- Golpe de cámara (zoom + sacudida + giro) en cada palabra clave. Nunca pasan más de 1.5 s sin uno. Zoom base de 1.0 a 1.18 por escena y vaivén constante.
- Viñetas secundarias con borde blanco cada 3 s, onomatopeyas que rebotan entre ellas, rayos que cruzan la viñeta y flashes blanco/verde en cada transición.
- Animaciones más rápidas: cuernos e hilos de Loki, mandalas de Strange y chispas de las garras de Wolverine en bucle.
- Percusión de tráiler sintetizada a 130 BPM, con RMS al 12 % de la voz, más whoosh e impacto grave en cada cambio de personaje.
- Cierre de 5.5 s con el texto "CONTINUARÁ..." para que el video pase de los 63 s.

## Pipeline
| Paso | Script | Salida |
|---|---|---|
| Voz (edge-tts `es-MX-JorgeNeural`, rate +8 %, pitch −2 Hz, pausas de 0.35 s entre actos) + tiempos por palabra | `src/tts.py` | `build/voz.mp3`, `build/words.json` |
| Diseño sonoro sintetizado (numpy/scipy), percusión a 130 BPM y mezcla con la voz | `src/sfx.py` | `build/mix.wav` |
| Ilustración y animación en Canvas 2D (cel-shading, paralaje, Ken Burns, subtítulos palabra por palabra) | `src/index.html`, `lib.js`, `characters.js`, `scenes.js`, `main.js` | — |
| Programa de golpes y pop-ups (lo usa también el audio) | `node src/render.js info x` | `build/schedule.json` |
| Render de cuadros con Chromium headless + ffmpeg | `src/render.js` | `build/chunks/*.mp4` |
| QA: duración, zona segura en todos los cuadros, capturas por escena | `src/qa.py` | `qa/` |

## Reconstruir
```bash
pip install edge-tts scipy numpy pillow
python3 src/tts.py build
cd src && NODE_PATH=$(npm root -g) node render.js info x && cd ..
python3 src/sfx.py build
cd src && NODE_PATH=$(npm root -g) node render.js video ../build/chunks/c0.mp4 0 2047   # (o en 4 trozos en paralelo)
cd ../build && printf "file 'chunks/c0.mp4'\n" > concat.txt
ffmpeg -f concat -safe 0 -i concat.txt -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../marvel_doomsday_parte1_v2.mp4
cd .. && python3 src/qa.py marvel_doomsday_parte1_v2.mp4 v2_
```

## Zonas seguras
Todo se dibuja recortado a X 120–930, Y 300–1380. Etiqueta superior en Y = 350, escenario en Y 480–1100, subtítulos en Y = 1220.

---

# Parte 2/3: Los 4 Fantásticos y el nuevo Doctor Doom

**`marvel_doomsday_parte2.mp4`**: 69.3 s, 1080x1920 @ 30 fps, con ritmo equilibrado (paneos suaves, zoom progresivo y un corte limpio cada 4–5 s).

| Paso | Comando / archivo |
|---|---|
| Voz (+13 %, −2 Hz, silencios > 0.25 s eliminados con `silenceremove`) | `python3 src/tts.py build_p2 --script src/p2/guion_parte2.json --rate=+13% --maxsil 0.25` |
| Respiros no hablados (entrada 2.5 s, 1.25 s entre actos, cierre 6.5 s) | `python3 src/p2/arrange.py build_p2` |
| Ilustración y escenas | `src/p2/index.html`, `chars2.js`, `scenes2.js`, `main2.js` (más `src/lib.js` y `src/characters.js`) |
| Programa de escenas | `BUILD=build_p2 PAGE=src/p2/index.html WORDS=words_final.json node src/render.js info x` |
| Sonido: pulso al 10 % de la voz, máscara metálica, whoosh | `python3 src/p2/sfx2.py build_p2` |
| Render | igual que la Parte 1, con las mismas variables `BUILD/PAGE/WORDS` |
| QA | `python3 src/qa.py marvel_doomsday_parte2.mp4 p2_ '<capturas>' 68,78` |

Nota: con el texto exacto a +13 %, la voz dura 52.8 s. La duración de 68–78 s se alcanza con respiros cubiertos por música y efectos (entrada, transiciones y cierre), sin bajar la velocidad de la voz.

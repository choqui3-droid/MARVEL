# Antes de Doomsday · Parte 1/3 — Cómo se rompió el multiverso

Video vertical 1080x1920 @ 30 fps, 86.2 s: **`marvel_doomsday_parte1.mp4`**

## Pipeline
| Paso | Script | Salida |
|---|---|---|
| Voz (edge-tts `es-MX-JorgeNeural`, rate +8 %, pitch −2 Hz, pausas de 0.35 s entre actos) + tiempos por palabra | `src/tts.py` | `build/voz.mp3`, `build/words.json` |
| Diseño sonoro sintetizado (numpy/scipy) y mezcla con la voz | `src/sfx.py` | `build/mix.wav` |
| Ilustración y animación en Canvas 2D (cel-shading, paralaje, Ken Burns, subtítulos palabra por palabra) | `src/index.html`, `lib.js`, `characters.js`, `scenes.js`, `main.js` | — |
| Render de cuadros con Chromium headless + ffmpeg | `src/render.js` | `build/chunks/*.mp4` |
| QA: duración, zona segura en todos los cuadros, capturas por escena | `src/qa.py` | `qa/` |

## Reconstruir
```bash
pip install edge-tts scipy numpy pillow
python3 src/tts.py build && python3 src/sfx.py build
cd src && NODE_PATH=$(npm root -g) node render.js video ../build/chunks/c0.mp4 0 2587   # (o en 4 trozos en paralelo)
cd ../build && printf "file 'chunks/c0.mp4'\n" > concat.txt
ffmpeg -f concat -safe 0 -i concat.txt -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../marvel_doomsday_parte1.mp4
cd .. && python3 src/qa.py
```

## Zonas seguras
Todo se dibuja recortado a X 120–930, Y 300–1380. Etiqueta superior en Y = 350, escenario en Y 480–1100, subtítulos en Y = 1220.

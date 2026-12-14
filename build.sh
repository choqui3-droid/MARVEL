#!/usr/bin/env bash
# Pipeline completo: voz -> recorte/tiempos -> SFX/música -> frames -> mux final.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build capturas
pip install -q edge-tts cairocffi numpy pillow
export SSL_CERT_FILE="${SSL_CERT_FILE:-/root/.ccr/ca-bundle.crt}"
(cd src && python3 tts.py ../build/voz_raw.mp3 ../build/words_raw.json)
(cd src && python3 process_audio.py ../build/voz_raw.mp3 ../build/words_raw.json ../voz.mp3 ../build/timeline.json)
(cd src && python3 sfx.py ../build/timeline.json ../build/timeline_voice.npy ../build/mix.wav)
(cd src && python3 render.py video ../build/timeline.json ../build/video_noaudio.mp4)
ffmpeg -y -v error -i build/video_noaudio.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "volume=2.4dB,alimiter=limit=0.8:level=false" -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest marvel_doomsday_parte3.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 marvel_doomsday_parte3.mp4

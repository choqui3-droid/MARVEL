"""Control de calidad: duración, zona segura en todos los cuadros, subtítulos y capturas por escena."""
import subprocess, json, numpy as np
from PIL import Image
V = 'marvel_doomsday_parte1.mp4'; W, H = 1080, 1920
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V]))
print(f'Duración: {dur:.2f} s ->', 'OK (80-90 s)' if 80 <= dur <= 90 else 'FUERA DE RANGO')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', V, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W)
out = np.ones((H, W), bool); out[300:1380, 120:930] = False
bad = [i for i in range(len(fr)) if (fr[i][out] > 40).any()]
print(f'Cuadros: {len(fr)} | cuadros con contenido fuera de la zona segura: {len(bad)}')
# extensión horizontal de subtítulos (banda Y 1130..1310)
band = fr[:, 1130:1310, :] > 200
cols = band.any(axis=1)
xs = [np.where(c)[0] for c in cols if c.any()]
print('Subtítulos X min/max:', min(x.min() for x in xs), max(x.max() for x in xs))
ys = [np.where(b.any(axis=1))[0] for b in band if b.any()]
print('Subtítulos Y min/max:', 1130 + min(y.min() for y in ys), 1130 + max(y.max() for y in ys))
shots = {'1_portada': 3.0, '2_loki': 33.0, '3_incursion': 47.0, '4_strange': 56.0, '5_deadpool_wolverine': 62.0, '6_doom': 80.0}
ims = []
for k, t in shots.items():
    p = f'qa/{k}.png'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(t), '-i', V, '-frames:v', '1', p], check=True)
    ims.append(Image.open(p).convert('RGB').resize((360, 640)))
s = Image.new('RGB', (360 * 6, 640)); [s.paste(im, (360 * i, 0)) for i, im in enumerate(ims)]; s.save('qa/contact_sheet.jpg', quality=90)

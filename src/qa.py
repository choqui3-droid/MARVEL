"""Control de calidad: duración, zona segura en todos los cuadros, subtítulos y capturas por escena."""
import subprocess, json, sys, numpy as np
from PIL import Image
V = sys.argv[1] if len(sys.argv) > 1 else 'marvel_doomsday_parte1.mp4'; W, H = 1080, 1920
PFX = sys.argv[2] if len(sys.argv) > 2 else ''
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V]))
lo, hi = (float(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '63,90').split(','))
print(f'Duración: {dur:.2f} s ->', f'OK ({lo:g}-{hi:g} s)' if lo <= dur <= hi else 'FUERA DE RANGO')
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
# movimiento: diferencia media entre cuadros consecutivos dentro del escenario, por ventanas de 1.5 s
st = fr[:, 480:1100, 140:910].astype(np.int16)
diff = np.abs(np.diff(st[:, ::4, ::4], axis=0)).mean(axis=(1, 2))
win = [diff[i:i + 45].mean() for i in range(0, len(diff) - 45, 45)]
print(f'Movimiento por ventana de 1.5 s: mín {min(win):.2f} | medio {np.mean(win):.2f} (0 = plano estático)')
shots = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {'1_portada': 3.0, '2_loki': 33.0, '3_incursion': 47.0, '4_strange': 56.0, '5_deadpool_wolverine': 62.0, '6_doom': 80.0}
ims = []
for k, t in shots.items():
    p = f'qa/{PFX}{k}.png'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(t), '-i', V, '-frames:v', '1', p], check=True)
    ims.append(Image.open(p).convert('RGB').resize((360, 640)))
s = Image.new('RGB', (360 * 6, 640)); [s.paste(im, (360 * i, 0)) for i, im in enumerate(ims)]; s.save(f'qa/{PFX}contact_sheet.jpg', quality=90)

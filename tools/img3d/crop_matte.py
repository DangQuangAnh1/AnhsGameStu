"""Cut objects out of a reference screenshot and matte them with rembg, ready for img-to-3d prep.
Run with the hy3d-venv python:  python -I crop_matte.py <screenshot> <out dir> name=x0,y0,x1,y1 [name=...]
Writes <out>/<name>_rgba.png (RGBA, subject only, colour bled under the alpha) and <out>/check_<name>.png (on magenta).
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from rembg import remove, new_session
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
sess = new_session('u2net')
im = Image.open(src).convert('RGB')
for spec in sys.argv[3:]:
    name, box = spec.split('=')
    x0, y0, x1, y1 = (int(v) for v in box.split(','))
    crop = im.crop((x0, y0, x1, y1))
    s = max(1, 512 // max(crop.size))                          # rembg likes more pixels than a 60 px crop has
    big = crop.resize((crop.width * s * 2, crop.height * s * 2), Image.LANCZOS) if max(crop.size) < 400 else crop
    cut = np.array(remove(big, session=sess, alpha_matting=False))
    a = cut[..., 3] > 127
    a = ndi.binary_opening(a, iterations=2)
    lab, n = ndi.label(a)
    if n == 0:
        print(name, 'NOTHING FOUND'); continue
    sz = ndi.sum(a, lab, range(1, n + 1)); a = ndi.binary_fill_holes(lab == 1 + int(np.argmax(sz)))
    al = (ndi.gaussian_filter(a.astype(float), 0.8) * 255).astype(np.uint8)
    rgb = np.array(big)
    ys, xs = np.where(a)
    pad = 8
    X0, X1, Y0, Y1 = max(xs.min() - pad, 0), min(xs.max() + pad, a.shape[1]), max(ys.min() - pad, 0), min(ys.max() + pad, a.shape[0])
    res = np.dstack([rgb, al])[Y0:Y1, X0:X1]
    Image.fromarray(res, 'RGBA').save(f'{out}/{name}_rgba.png')
    bg = Image.new('RGBA', (res.shape[1], res.shape[0]), (255, 0, 255, 255)); bg.alpha_composite(Image.fromarray(res, 'RGBA'))
    bg.convert('RGB').save(f'{out}/check_{name}.png')
    print(name, 'ok', res.shape[1], 'x', res.shape[0], 'fg px', int(a.sum()))

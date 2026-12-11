"""Chuẩn bị ảnh nhiều góc cho img-to-3d: tách nền sáng thành trong suốt, xoá dải nhãn chữ trên cùng.
Dùng: python tools/img3d/prep.py <thư mục ra> front=<ảnh> [left=<ảnh>] [back=<ảnh>] [right=<ảnh>] [top=<ảnh>] [--strip-top 44] [--white 236] [--upscale]
- left = nhân vật quay mặt sang TRÁI khung hình (quy ước Hunyuan3D-2mv); right ngược lại.
- Ảnh đã có nền trong suốt (RGBA) thì giữ nguyên alpha.
- --upscale: phóng 4x bằng Real-ESRGAN (ncnn-vulkan, runtime/realesrgan), nét hơn cho texture.
- --strip-top N: xoá N hàng pixel trên cùng (nhãn như "Front (Z+)"); 0 = không xoá.
"""
import sys, os, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sys.stdout.reconfigure(encoding='utf-8')
args = sys.argv[1:]
if not args:
    sys.exit(__doc__)
out = args[0]; strip = 0; white = 236; views = {}; upscale = False
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CA = os.environ.get('CREATOR_AGENCY', 'E:/YTB/creator-agency-skills')   # runtime lives in the creator-agency-skills checkout
ESR = os.path.join(CA, 'third_party/video/runtime/realesrgan/realesrgan-ncnn-vulkan.exe')
i = 1
while i < len(args):
    a = args[i]
    if a == '--strip-top': strip = int(args[i + 1]); i += 2; continue
    if a == '--upscale': upscale = True; i += 1; continue
    if a == '--white': white = int(args[i + 1]); i += 2; continue
    k, p = a.split('=', 1)
    if k not in ('front', 'left', 'back', 'right', 'top'):
        sys.exit(f'góc lạ: {k}')
    views[k] = p; i += 1
if 'front' not in views:
    sys.exit('cần ít nhất front=<ảnh>')
os.makedirs(out, exist_ok=True)
for k, p in views.items():
    im = Image.open(p)
    if im.mode == 'RGBA' and np.array(im)[..., 3].min() < 250:
        rgba = np.array(im)
        if strip: rgba[:strip, :, 3] = 0
    else:
        a = np.array(im.convert('RGB'))
        m = a.min(axis=2) < white
        if strip: m[:strip] = False
        lab, n = ndi.label(ndi.binary_opening(m))
        if n == 0:
            sys.exit(f'{k}: không thấy vật thể (nền có sáng không?)')
        sz = ndi.sum(m, lab, range(1, n + 1))
        m = ndi.binary_fill_holes(lab == 1 + int(np.argmax(sz)))
        al = (ndi.gaussian_filter(m.astype(float), 0.7) * 255).astype(np.uint8)
        rgba = np.dstack([a, al])
    if upscale:
        if not os.path.exists(ESR):
            sys.exit('thiếu ' + ESR + ' - xem .claude/skills/img-to-3d/SETUP.md')
        with tempfile.TemporaryDirectory() as td:
            a_in, a_out = os.path.join(td, 'in.png'), os.path.join(td, 'out.png')
            Image.fromarray(rgba[..., :3], 'RGB').save(a_in)
            subprocess.run([ESR, '-i', a_in, '-o', a_out, '-n', 'realesrgan-x4plus', '-s', '4'], check=True, capture_output=True)
            big = Image.open(a_out).convert('RGB')
        al = Image.fromarray(rgba[..., 3], 'L').resize(big.size, Image.LANCZOS)
        rgba = np.dstack([np.array(big), np.array(al)])
    # Colour bleed: give every transparent pixel the colour of the nearest subject pixel. The projector samples
    # outside the silhouette whenever the mesh and the photo differ a little (3/4 poses); without this those
    # samples come back black (premultiplied) or background grey.
    solid = rgba[..., 3] > 200
    er = ndi.binary_erosion(solid, iterations=max(3, rgba.shape[1] // 200))   # edge pixels are mixed with the grey background: sample colour from well inside
    if er.any(): solid = er
    if solid.any() and not solid.all():
        idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        rgba = rgba.copy(); rgba[..., :3] = rgba[..., :3][idx[0], idx[1]]
    Image.fromarray(rgba, 'RGBA').save(os.path.join(out, f'{k}.png'))
    print(k, 'ok', rgba.shape[1], 'x', rgba.shape[0], 'điểm ảnh vật thể', int((rgba[..., 3] > 127).sum()))

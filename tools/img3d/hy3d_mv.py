"""Chạy Hunyuan3D-2mv turbo (chỉ hình khối) từ thư mục ảnh front/left/back/right.png (RGBA).
Dùng: python hy3d_mv.py <repo Hunyuan3D-2> <thư mục ảnh> <file .glb ra> [octree] [steps]
"""
import sys, os, time
repo, imgdir, out = sys.argv[1:4]
octree = int(sys.argv[4]) if len(sys.argv) > 4 else 256
steps = int(sys.argv[5]) if len(sys.argv) > 5 else 5
sys.path.insert(0, repo)
import torch
from PIL import Image
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FloaterRemover, DegenerateFaceRemover

images = {}
for k in ('front', 'left', 'back', 'right'):
    p = os.path.join(imgdir, f'{k}.png')
    if os.path.exists(p):
        images[k] = Image.open(p).convert('RGBA')
print('views', list(images))
t0 = time.time()
pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
    'tencent/Hunyuan3D-2mv', subfolder='hunyuan3d-dit-v2-mv-turbo', variant='fp16')
pipe.enable_flashvdm()
print('load', round(time.time() - t0, 1), 's; vram', round(torch.cuda.memory_allocated() / 2**30, 2), 'GB')
torch.cuda.reset_peak_memory_stats()
t0 = time.time()
mesh = pipe(image=images, num_inference_steps=steps, octree_resolution=octree,
            num_chunks=4000, generator=torch.manual_seed(12345), output_type='trimesh')[0]
print('gen', round(time.time() - t0, 1), 's; peak vram', round(torch.cuda.max_memory_allocated() / 2**30, 2), 'GB')
mesh = FloaterRemover()(mesh)
mesh = DegenerateFaceRemover()(mesh)
mesh.export(out)
print('faces', len(mesh.faces), 'saved', out)

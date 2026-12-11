# img-to-3d: cài đặt (Windows, card NVIDIA ≥ 6 GB)

Mọi thứ nằm trong `third_party/video/` (git bỏ qua `runtime/` và `sources/`). Model tải về ổ chứa repo, không vào ổ C.

1. **Blender 4.2.23 LTS portable** (khoảng 380 MB):
   ```bash
   mkdir -p third_party/video/runtime/blender/dl && cd third_party/video/runtime/blender/dl
   curl -sSLO https://download.blender.org/release/Blender4.2/blender-4.2.23-windows-x64.zip
   curl -sSLO https://download.blender.org/release/Blender4.2/blender-4.2.23.sha256
   sha256sum blender-4.2.23-windows-x64.zip   # phải khớp dòng windows-x64.zip trong file .sha256
   cd .. && unzip -q dl/blender-4.2.23-windows-x64.zip && rm -rf dl
   ```
2. **Mã Hunyuan3D-2** (commit đã thử `f8db63096c8282cb27354314d896feba5ba6ff8a`):
   ```bash
   git clone https://github.com/Tencent/Hunyuan3D-2.git third_party/video/sources/Hunyuan3D-2
   git -C third_party/video/sources/Hunyuan3D-2 checkout f8db63096c8282cb27354314d896feba5ba6ff8a
   ```
3. **Môi trường Python** (Python 3.11; khoảng 3 GB):
   ```bash
   python -m venv third_party/video/runtime/hy3d-venv
   V=third_party/video/runtime/hy3d-venv/Scripts/python.exe
   $V -m pip install torch==2.6.0 torchvision --index-url https://download.pytorch.org/whl/cu124
   $V -m pip install "transformers==4.46.3" "diffusers==0.31.0" einops opencv-python numpy omegaconf tqdm trimesh pygltflib accelerate pymeshlab xatlas huggingface_hub scipy pillow
   ```
4. **Tăng nét ảnh (tuỳ chọn, nên có)** - Real-ESRGAN ncnn-vulkan v0.2.5.0 (BSD-3, chạy bằng Vulkan, không cần PyTorch):
   ```bash
   mkdir -p third_party/video/runtime/realesrgan/dl && cd third_party/video/runtime/realesrgan/dl
   curl -sSL -o r.zip https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip
   unzip -q r.zip -d .. && cd .. && rm -rf dl
   ```
5. **HDRI cho ảnh xem (tuỳ chọn)** - Poly Haven, CC0:
   ```bash
   mkdir -p third_party/video/runtime/hdri
   curl -sSL -o third_party/video/runtime/hdri/studio_small_08.hdr https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_08_1k.hdr
   ```
6. **Model** tự tải ở lần chạy đầu (`tencent/Hunyuan3D-2mv` turbo fp16 + VAE turbo của `tencent/Hunyuan3D-2`) vào `third_party/video/runtime/hf-cache`.

Đã thử trên máy này 09/12/2026: GTX 1660 SUPER 6 GB, driver 560.94 (CUDA 12.6) - nạp 57 s, dựng 251 s, VRAM đỉnh 5,27 GB.

---
name: img-to-3d
description: Biến ảnh 2D của một nhân vật hoặc vật thể (1 ảnh trước, tốt nhất 4–6 ảnh nhiều góc) thành mô hình 3D .glb có màu, chạy local trên máy này - Hunyuan3D-2mv turbo dựng hình khối, Blender dán màu từ chính các ảnh rồi bake texture, kèm ảnh xem 5 góc. Dùng cho "ảnh sang 3D", "làm mô hình 3D từ ảnh", "xuất glb", "/img-to-3d <ảnh hoặc zip>".
---

# img-to-3d

> Copied from creator-agency-skills 2026-12-10. Scripts live in `tools/img3d/`; the heavy runtime (Blender 4.2, hy3d-venv, Hunyuan3D, models) stays in `E:/YTB/creator-agency-skills/third_party/video/` (override with `CREATOR_AGENCY`). Paths below that start with `third_party/` mean that checkout.

Đầu vào: ảnh nền sáng hoặc trong suốt, một vật thể/nhân vật ở giữa. Đầu ra: `<tên>.glb` (khoảng 150 nghìn mặt, texture 2048), `<tên>-preview.png` (5 góc, render Cycles + ánh sáng HDRI Poly Haven, nền tối), `<tên>-shape.glb` (hình khối trơn).

## Bước

1. **Kiểm máy**: `third_party/video/runtime/hy3d-venv`, `third_party/video/runtime/blender/`, `third_party/video/sources/Hunyuan3D-2` phải có. Thiếu thì cài theo [SETUP.md](SETUP.md) (hỏi user trước khi tải vài GB).
2. **Xem ảnh** (Read từng ảnh) và gán góc theo quy ước Hunyuan3D-2mv:
   - `front` mặt trước; `back` sau lưng;
   - `left` = nhân vật quay mặt sang **trái khung hình**; `right` = quay sang phải;
   - `top` nhìn từ trên (tuỳ chọn, chỉ dùng để dán màu). Ảnh nhìn từ dưới bỏ.
   - Ảnh có nhãn chữ in sẵn (vd "Front (Z+)") thì đo số hàng cần xoá và truyền `--strip-top N`.
3. **Prep** (ảnh zip thì giải nén vào thư mục riêng trong scratchpad trước):
   `python -I tools/img3d/prep.py <dir-prep> front=<f> left=<l> back=<b> right=<r> [top=<t>] [--strip-top N] [--upscale]`
   Ảnh nhỏ (≤ 1024 px) thì thêm `--upscale` (Real-ESRGAN x4, 5 ảnh mất khoảng 1 phút): texture nét hơn rõ rệt (viền thêu, nếp vải), nên bật mặc định; khi đó chạy bước 4 với `tex=4096`.
4. **Chạy** (nền, khoảng 6 phút): `bash tools/img3d/run.sh <dir-prep> <dir-ra> <tên> 256 150000 4096`
5. **Tự xem** `<tên>-preview.png` trước khi giao: hình có đúng dáng ảnh gốc không, mặt trước có đúng hướng không, màu có lệch góc không. Sai góc trái/phải thì đổi `left`/`right` ở bước 3 và chạy lại.
6. **Giao**: chép `<tên>.glb` + preview ra nơi user muốn (mặc định thư mục Downloads của user), nói rõ còn lỗi gì.

## Tham số

`run.sh <in> <out> <tên> [octree=256] [faces=150000] [tex=2048]`. `octree` 256 vừa 6 GB VRAM (đo 09/12/2026: đỉnh 5,27 GB, 251 s); 380 nét hơn nhưng có thể hết VRAM.

## Giới hạn (đã thấy)

- Texture là ảnh gốc chiếu theo hướng pháp tuyến, không phải AI vẽ: chỗ khuất (dưới tay, trong hốc) nhận màu của góc gần nhất, nếp sâu có vệt sọc. Texture AI của Hunyuan cần 12–16 GB VRAM, máy này không chạy được.
- Chỉ 1 ảnh front vẫn chạy được nhưng mặt sau là AI đoán, màu sau lưng sẽ là màu kéo từ ảnh trước.
- Không có xương (rig); muốn cử động thì rig riêng trong Blender.
- Render xem 5 góc chỉ để duyệt; muốn video xoay camera hay cảnh đẹp thì dùng `blender-render-automation` trên file .glb.
- Giấy phép Tencent Hunyuan Community: không dùng ở EU/UK/Hàn Quốc; trên 1 triệu MAU phải xin Tencent; Tencent không giữ quyền với file đầu ra. Ghi trong `third_party/video/CATALOG.md`.

## Đừng

- Đừng tự viết lại cách cắt khối theo bóng (visual hull): đã thử 09/12/2026, user chê "như một khối"; Hunyuan3D cho hình tốt hơn hẳn.
- Đừng nâng `transformers` > 4.46 hay `diffusers` > 0.31 trong hy3d-venv: bản mới đổi tên lớp, nạp model lỗi `Missing key(s) ... q_proj`.

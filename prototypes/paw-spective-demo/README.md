# Paw-spective — bản demo thử IWSDK

Bản thử để đội làm quen Immersive Web SDK. **Không dùng code này cho bài nộp HackAIthon**: luật thi yêu cầu code tạo trong 24h.

Một ngôi nhà 10×8 m (góc bếp và phòng khách) cùng một khoảng sân 7×8 m phía sau cửa ở tường bên phải. Đi lại gần ông chủ trong bếp thì gặp tình huống "Bánh Bao đói rồi! Làm sao để chủ cho ăn?", có 4 lựa chọn và 4 kết cục. Nội dung, sơ đồ phòng và vị trí nội thất đều nằm trong `data/config.json`.

Model 3D lấy từ thư viện `/home/bss/Atk/pawspective-assets` (Quaternius, CC0), nguồn gốc từng file ghi trong `assets/provenance.yaml`. Muốn thêm đồ: chép `.glb` vào `assets/models/`, rồi thêm một dòng vào `layout.items` trong config (model, x, z, h hoặc w, rot). Món nào để `"solid": false` thì cún đi xuyên được, còn lại va chạm tự tính theo kích thước model.

## Chạy trên máy mới

Cần Node.js 22.12 trở lên (khuyên dùng 24) và Git.

```bash
git clone -b prototype/paw-spective-demo https://github.com/DangQuangAnh1/AnhsGameStu.git
cd AnhsGameStu/prototypes/paw-spective-demo
npm ci
npm run dev
```

Lần đầu chạy test trình duyệt mà máy chưa có Chrome thì cài thêm: `npx playwright install chromium`.

## Chạy

```bash
npm ci
npm run dev            # mở link Vite in ra, trên trình duyệt máy tính
```

| Thao tác | Bàn phím / chuột | Tay cầm Quest |
|---|---|---|
| Đi | W A S D hoặc ↑ ↓ | Cần analog trái (đi theo hướng đầu nhìn) |
| Xoay | Q E, ← →, hoặc bấm vào màn hình rồi di chuột (Esc để nhả chuột) | Cần analog phải (xoay từng nấc 30°) |
| Ngẩng / cúi nhìn | R F, hoặc di chuột lên xuống khi đã khóa chuột | Ngẩng/cúi đầu thật |
| Nhảy | Space | B hoặc Y |
| Nói chuyện với chủ | Đi lại gần (1,3 m) | Đi lại gần |
| Chọn đáp án | ← → hoặc phím 1–4 | Cần analog phải |
| Xác nhận / đi tiếp | Enter | Trigger hoặc A |
| Mở / đóng cửa | Đứng gần cửa, bấm Enter | Trigger hoặc A |
| Vào VR | V hoặc nút Enter VR | |

Sau một kết cục, phải đi ra xa rồi quay lại thì chủ mới hỏi lại.
Tốc độ đi, tốc độ xoay, độ cao nhảy (`jumpSpeed`, `gravity`), bán kính nói chuyện và sơ đồ phòng (tường, vật cản) đều nằm trong `data/config.json`.

- Thử VR không cần kính: thêm `?xr=emulate` vào link.
- Trên kính Quest: cắm cáp, chạy `adb reverse tcp:5173 tcp:5173`, rồi mở `http://localhost:5173` trong trình duyệt của kính.

## Kiểm tra

```bash
npm test               # 17 test logic + 2 test trình duyệt
```

Ảnh chụp mẫu nằm trong `shots/`.

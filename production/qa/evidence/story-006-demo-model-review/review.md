# Review 68 mô hình demo — story-006

> Ngày: 2026-12-11 · Skill: asset-audit (số đo), blender-render-automation (contact sheet), blender-scripting (sửa) · Thiết kế: design/art/reference/figma-moodboard.png

## Kết luận

- Lỗi CRITICAL/HIGH chỉ ở nhóm img-to-3d (boss-*, nv-*, am-tra-3d, binh-gas-3d, phich-nuoc-do, bao-thuc-an-vang-3d): bị chuẩn hoá cao ~2 m, gốc ở tâm khối, mặt quay +Z, 30 000–60 000 tris. Texture KHÔNG hỏng: mặt trước đúng moodboard; lưng/hông tô màu trung bình vì ảnh chiếu không tới.
- Đồ procedural (sofa, tivi, tủ thờ, bếp gas, ghế nhựa, quầy, túi, bóng, xương…): OK/LOW.
- Quaternius: MEDIUM, sai tỉ lệ ×2; không dùng trong 3 cảnh moodboard. casual-male, husky: bỏ (không khớp moodboard).

## Đã sửa (gốc chân y=0, mặt -Z, ~4 800 tris nhân vật / 1 500 tris đồ, texture 1024, 0 cạnh hở)

| File dùng trong game | Từ | Kích thước |
|---|---|---|
| assets/models/char-boss-chanh-vang.glb | demo/boss-chanh-vang.glb | dài 0,70 × cao 0,55 m |
| assets/models/char-boss-thay-do.glb | demo/boss-thay-do.glb | ngồi cao 0,60 m |
| assets/models/char-boss-banh-bao.glb | demo/boss-banh-bao.glb | 0,50 × 0,45 m |
| assets/models/npc-chu-nha.glb | demo/nv-chu-nha.glb | cao 1,65 m |
| assets/models/npc-chu-tiem.glb | demo/nv-chu-tiem.glb | bán thân, vai 0,55 m |
| assets/models/npc-ten-trom.glb | demo/nv-ten-trom.glb | khom, cao 1,45 m |
| assets/models/prop-am-tra.glb | demo/am-tra-3d.glb | 0,20 m |
| assets/models/prop-binh-gas.glb | demo/binh-gas-3d.glb | 0,60 m |
| assets/models/prop-phich-do.glb | demo/phich-nuoc-do.glb | 0,35 m |

Bản trước khi thay được lưu ngoài repo (scratchpad). Bản gốc trong demo/ giữ nguyên.

## Còn lại

- Đuôi mảnh của Chanh Vàng là hình khối AI (LOW, chưa sửa). Đáy bình gas lởm chởm (giảm nhưng chưa hết).
- prop-bao-thuc-an-vang-3d chưa dùng trong cảnh.

## Bảng chi tiết

### 1-nhan-vat

Sheet: `sheet-1-nhan-vat.png`

| Mô hình | Tris | Kích thước R×C×S (m) | Đáy y / tâm XZ (m) | Up | Mat / texture | KB | Skin / anim | Đảo lưới (nhỏ) · cạnh hở | Lỗi thấy được | Mức | Hướng xử lý | So với moodboard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| boss-chanh-vang | 31728 | 0.52×1.55×1.96 | -0.79 / -0.02,-0.02 | +Y | 4 / 2048² | 2007 | — / — | 7 (6) · 0 | Sai tỉ lệ (chuẩn hoá ~2 m dài); gốc ở tâm khối (đáy y=-0,79); mặt quay +Z (ngược quy ước -Z); 31 728 tris (>5 000); texture 2048 chỉ chiếu mặt trước, lưng/hông màu trung bình; đuôi dài mảnh như gai (hình khối AI) | CRITICAL | sửa + giảm lưới → char-boss-chanh-vang.glb | Màu vàng chanh + ngực kem đúng; dáng đứng đúng |
| boss-thay-do | 31728 | 0.79×1.96×1.33 | -1.00 / -0.02,0.07 | +Y | 4 / 2048² | 2903 | — / — | 7 (6) · 0 | Sai tỉ lệ (~2 m cao); gốc ở tâm (đáy y=-1,00); mặt quay +Z; 31 728 tris; 6 đảo nhỏ = 2 mắt hình học (giữ); vệt vàng thấy trên lưng ở sheet là dấu gốc (marker vàng) của ảnh render lòi qua thân, không phải lỗi lưới | CRITICAL | sửa + giảm lưới → char-boss-thay-do.glb | Xám than, tai to, dáng ngồi đúng; chỏm bạc chỉ thấy ở mặt trước |
| boss-banh-bao | 30000 | 1.95×1.74×1.94 | -0.89 / -0.02,-0.01 | +Y | 1 / 2048² | 2321 | — / — | 1 (0) · 0 | Sai tỉ lệ (~1,95 m); gốc ở tâm (đáy y=-0,89); mặt quay +Z; 30 000 tris; đỉnh đầu texture chiếu kéo vệt (nhìn từ trên) | CRITICAL | sửa + giảm lưới → char-boss-banh-bao.glb | Tròn, kem, mặt xệ đúng tinh thần |
| nv-chu-nha | 60000 | 0.80×1.96×0.46 | -1.00 / -0.02,-0.01 | +Y | 1 / 4096² | 4549 | — / — | 1 (0) · 0 | Sai tỉ lệ (1,96 m, gốc tâm, đáy y=-1,00); mặt quay +Z; 60 000 tris; texture 4096 dùng ~1/3 diện tích, phần lưng/hông là màu nâu trung bình nên nhìn từ sau/bên thấy nâu xỉn; mảnh nền moodboard (tường xanh, túi thức ăn) dính vào texture | CRITICAL | sửa + giảm lưới → char-nv-chu-nha.glb; nếu mặt trước vẫn mất áo trắng → thay bằng img-to-3d | Mặt trước: áo trắng, quần sẫm (xem ảnh back); mặt sau nâu xỉn — lệch moodboard |
| nv-chu-tiem | 60000 | 1.79×1.96×1.08 | -1.00 / -0.01,-0.02 | +Y | 1 / 4096² | 6078 | — / — | 1 (0) · 0 | Chỉ là bán thân (crop sau quầy) nhưng bị chuẩn hoá cao 1,96 m, rộng 1,79 m; gốc tâm; mặt quay +Z; 60 000 tris; lưng nâu trung bình | CRITICAL | sửa: bán thân rộng vai 0,55 m, gốc ở đáy bán thân → char-nv-chu-tiem.glb (đặt y≈0,95 sau quầy) | Tạp dề xanh ở mặt trước; chỉ dùng được sau quầy |
| nv-ten-trom | 60000 | 1.13×1.96×0.84 | -1.00 / -0.02,-0.02 | +Y | 1 / 4096² | 5188 | — / — | 1 (0) · 0 | Sai tỉ lệ (1,96 m); gốc tâm; mặt quay +Z; 60 000 tris; lưng nâu | CRITICAL | sửa + giảm lưới → char-nv-ten-trom.glb (dáng khom, cao 1,45 m) | Dáng khom vác bao đúng; áo sọc chỉ ở mặt trước |
| casual-male | 6572 | 3.24×4.31×2.00 | -1.00 / 0.00,0.00 | +Y | 6 / không (màu material) | 1230 | skin / 17 | 27 (0) · 132 | Quá lớn: khung xương rest 3,24×4,31 m; bbox lệch (đáy y=-1,00 do lưới phụ); không có texture; mặt quay +Z; phong cách chibi Tây, không khớp moodboard | LOW | bỏ (không dùng trong 3 cảnh) | Không khớp |
| husky | 2000 | 1.90×4.19×3.89 | -1.00 / 0.00,0.47 | +Y | 5 / không (màu material) | 1838 | skin / 12 | 2 (0) · 0 | Quá lớn: 1,90×4,19×3,89 m (chó thật ~0,6 m); đáy y=-1,00; không phải Boss nào | LOW | bỏ | Không có trong moodboard |

### 2-do-bep

Sheet: `sheet-2-do-bep.png`

| Mô hình | Tris | Kích thước R×C×S (m) | Đáy y / tâm XZ (m) | Up | Mat / texture | KB | Skin / anim | Đảo lưới (nhỏ) · cạnh hở | Lỗi thấy được | Mức | Hướng xử lý | So với moodboard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ban-bep-go | 648 | 1.36×0.78×0.86 | 0.00 / 0.00,0.00 | +Y | 2 / 128²,128² | 74 | — / — | 6 (0) · 0 | Không thấy lỗi; khăn trải hồng chấm | OK | giữ | Bàn gỗ bếp — gần đúng |
| bat-an-inox | 492 | 0.28×0.09×0.29 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 50 | — / — | 3 (0) · 0 | Không thấy lỗi; 0,28 m hơi to so với bát chó (≈0,2 m) — chấp nhận vì là vật nhấn | OK | giữ | Bát inox trước mặt chó — đúng |
| bep-ga | 1420 | 1.24×1.14×0.58 | 0.00 / 0.00,0.00 | +Y | 3 / 128²,128²,128² | 119 | — / — | 9 (0) · 0 | Không thấy lỗi; bếp xây ốp gạch + bếp gas + nồi | OK | giữ | Đúng (bếp gas + nồi) |
| binh-gas-3d | 30000 | 1.31×1.96×1.26 | -1.00 / -0.02,-0.03 | +Y | 1 / 2048² | 1876 | — / — | 1 (0) · 0 | Sai tỉ lệ (cao 1,96 m), gốc tâm (đáy y=-1,00), 30 000 tris, đáy bình vỡ vụn/lởm chởm (nhìn trước) | HIGH | sửa + giảm lưới → prop-binh-gas-3d.glb (cao 0,60 m) | Bình gas xanh — đúng màu |
| chong-bat-nhua | 1128 | 0.26×0.23×0.26 | 0.00 / 0.00,0.00 | +Y | 3 / 128²,128²,128² | 123 | — / — | 6 (0) · 0 | Không thấy lỗi | OK | giữ | Đồ bếp phụ |
| ghe-dau-do | 1208 | 0.32×0.44×0.34 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 65 | — / — | 6 (0) · 0 | Không thấy lỗi | OK | giữ | Ghế nhựa đỏ — đúng |
| ghe-dau-xanh | 1208 | 0.32×0.44×0.34 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 66 | — / — | 6 (0) · 0 | Không thấy lỗi | OK | giữ | Ghế nhựa xanh dương — đúng |
| ke-treo-bep | 3744 | 1.50×0.40×0.26 | -0.20 / 0.00,-0.13 | +Y | 3 / 128²,128²,128² | 197 | — / — | 16 (0) · 0 | Gốc ở đỉnh/giá treo (đáy y=-0,20) — chủ ý cho vật treo tường; 3 744 tris hơi nặng cho vật nền | LOW | giảm lưới khi dùng (≤1 500) | Kệ gỗ treo tường + hũ — đúng |
| lich-treo-tuong | 432 | 0.30×0.42×0.02 | -0.01 / 0.00,-0.01 | +Y | 2 / 128²,128² | 65 | — / — | 4 (0) · 0 | Không thấy lỗi; gốc giữa tâm dày (vật treo) | OK | giữ | Lịch tường — đúng |
| phich-nuoc-do | 30000 | 0.94×1.96×0.80 | -1.00 / -0.02,-0.02 | +Y | 1 / 2048² | 1657 | — / — | 1 (0) · 0 | Sai tỉ lệ (1,96 m), gốc tâm, 30 000 tris; màu nâu gạch thay vì đỏ; miệng phích hở (nhìn trên thấy lòng trong); đáy có lỗ/vụn | HIGH | sửa + giảm lưới → prop-phich-nuoc-do.glb (cao 0,35 m); màu lệch → cân nhắc thay | Phích đỏ — màu lệch về nâu |
| cua-chop-xanh | 972 | 0.55×2.20×0.12 | 0.00 / 0.00,0.00 | +Y | 2 / 128²,128² | 75 | — / — | 6 (0) · 0 | 40 cạnh non-manifold (lá chớp chạm khung) — không thấy lỗi hiển thị | OK | giữ | Cửa chớp — đúng |

### 3-do-tiem-a

Sheet: `sheet-3-do-tiem-a.png`

| Mô hình | Tris | Kích thước R×C×S (m) | Đáy y / tâm XZ (m) | Up | Mat / texture | KB | Skin / anim | Đảo lưới (nhỏ) · cạnh hở | Lỗi thấy được | Mức | Hướng xử lý | So với moodboard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| quay-kinh | 864 | 1.84×1.03×0.74 | 0.00 / 0.00,0.00 | +Y | 3 / 128²,128² | 80 | — / — | 4 (0) · 0 | 44 cạnh non-manifold (kính chạm khung), không lỗi hiển thị; tủ kính rỗng — moodboard có đồ chơi bên trong (story-005 đã ghép prop-quay-do-choi-a/b) | LOW | giữ | Quầy kính — đúng ý |
| tu-kinh | 864 | 1.06×1.04×0.48 | 0.00 / 0.00,-0.01 | +Y | 2 / 128² | 55 | — / — | 8 (0) · 0 | Không thấy lỗi | OK | giữ | Tủ kính phụ |
| ke-hang-go | 864 | 1.20×2.02×0.40 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 54 | — / — | 8 (0) · 0 | Không thấy lỗi (kệ rỗng) | OK | giữ | Kệ cao — cần xếp bao (story-005 đã ghép prop-ke-tui) |
| long-chim | 2140 | 0.46×0.64×0.44 | 0.00 / 0.00,0.00 | +Y | 2 / 128²,128² | 118 | — / — | 19 (0) · 0 | Không thấy lỗi | OK | giữ | Lồng — đúng |
| gia-day-dat | 1728 | 0.50×0.90×0.07 | 0.00 / 0.00,-0.02 | +Y | 6 / 128²,128²,128²,128²,128²,128² | 196 | — / — | 16 (0) · 0 | Không thấy lỗi | OK | giữ | Phụ kiện tiệm |
| bao-thuc-an-vang-3d | 29998 | 0.58×1.96×1.96 | -1.00 / -0.19,-0.02 | +Y | 1 / 2048² | 1014 | — / — | 1 (0) · 0 | Sai tỉ lệ (1,96 m), gốc tâm, 30 000 tris; xoay 90° (mặt rộng nằm theo trục X/Z lệch); texture vàng mù tạt trơn, không nhãn | HIGH | sửa → prop-bao-thuc-an-vang-3d.glb; bản procedural bao-thuc-an-* đẹp hơn → ưu tiên dùng procedural | Bao vàng — kém hơn bản procedural |
| bao-thuc-an-vang | 324 | 0.30×0.46×0.13 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 41 | — / — | 2 (0) · 0 | Không thấy lỗi; 4 cạnh non-manifold ở nếp miệng túi | OK | giữ | Túi vàng — đúng |
| bao-thuc-an-xanh | 324 | 0.30×0.46×0.13 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 40 | — / — | 2 (0) · 0 | Như trên | OK | giữ | Túi xanh — đúng |
| bao-thuc-an-do | 324 | 0.30×0.46×0.13 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 39 | — / — | 2 (0) · 0 | Như trên | OK | giữ | Túi đỏ — đúng |
| bao-thuc-an-tim | 324 | 0.30×0.46×0.13 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 40 | — / — | 2 (0) · 0 | Như trên | OK | giữ | Túi tím — đúng |

### 3-do-tiem-b

Sheet: `sheet-3-do-tiem-b.png`

| Mô hình | Tris | Kích thước R×C×S (m) | Đáy y / tâm XZ (m) | Up | Mat / texture | KB | Skin / anim | Đảo lưới (nhỏ) · cạnh hở | Lỗi thấy được | Mức | Hướng xử lý | So với moodboard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bao-thuc-an-cam | 324 | 0.30×0.46×0.13 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 40 | — / — | 2 (0) · 0 | Như trên | OK | giữ | Túi cam |
| bao-thuc-an-la | 324 | 0.30×0.46×0.13 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 39 | — / — | 2 (0) · 0 | Như trên | OK | giữ | Túi lá |
| bong-cham-do | 168 | 0.07×0.07×0.07 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 30 | — / — | 1 (0) · 0 | Không thấy lỗi; Ø 7 cm | OK | giữ | Bóng chấm — đúng |
| bong-cham-xanh | 168 | 0.07×0.07×0.07 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 31 | — / — | 1 (0) · 0 | Không thấy lỗi | OK | giữ | Bóng chấm — đúng |
| bong-gai-xanh | 1892 | 0.07×0.08×0.07 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 97 | — / — | 13 (0) · 0 | 1 892 tris cho vật 7 cm — nặng so với kích thước | LOW | giảm lưới khi dùng (story-005 đã giảm còn 200) | Bóng gai — đúng |
| bong-soc | 168 | 0.07×0.07×0.07 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 30 | — / — | 1 (0) · 0 | Không thấy lỗi | OK | giữ | Bóng sọc — đúng |
| ga-cao-su | 1680 | 0.10×0.24×0.28 | 0.00 / 0.00,-0.02 | +Y | 4 / 128²,128²,128²,128² | 168 | — / — | 10 (0) · 0 | Không thấy lỗi; 1 680 tris cho vật 28 cm (hơi nặng) | LOW | giảm lưới khi dùng | Gà cao su — đúng |
| xuong-do | 1052 | 0.15×0.03×0.06 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 75 | — / — | 5 (0) · 0 | Không thấy lỗi; 1 052 tris cho vật 15 cm | LOW | giảm lưới khi dùng | Xương gặm — đúng |
| xuong-trang | 1052 | 0.15×0.03×0.06 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 78 | — / — | 5 (0) · 0 | Như trên | LOW | giảm lưới khi dùng | Xương — đúng |
| xuong-xanh | 1052 | 0.15×0.03×0.06 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 77 | — / — | 5 (0) · 0 | Như trên | LOW | giảm lưới khi dùng | Xương — đúng |

### 4-phong-khach

Sheet: `sheet-4-phong-khach.png`

| Mô hình | Tris | Kích thước R×C×S (m) | Đáy y / tâm XZ (m) | Up | Mat / texture | KB | Skin / anim | Đảo lưới (nhỏ) · cạnh hở | Lỗi thấy được | Mức | Hướng xử lý | So với moodboard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| am-chen-men-lam | 1140 | 0.34×0.15×0.24 | 0.00 / -0.00,0.00 | +Y | 2 / 128²,128² | 91 | — / — | 7 (0) · 0 | Không thấy lỗi | OK | giữ | Bộ ấm chén — hợp phòng khách |
| am-tra-3d | 30000 | 1.96×1.44×1.56 | -0.74 / -0.02,-0.01 | +Y | 1 / 2048² | 1706 | — / — | 1 (0) · 0 | Sai tỉ lệ (1,96 m rộng), gốc tâm (đáy y=-0,74), 30 000 tris; texture xám, hoa văn xanh chỉ ở nắp | HIGH | sửa + giảm lưới → prop-am-tra-3d.glb (cao 0,20 m) | Ấm trà — chấp nhận |
| ban-ghe-go | 1836 | 1.00×0.88×1.16 | 0.00 / 0.00,0.23 | +Y | 1 / 128² | 89 | — / — | 15 (0) · 0 | Không thấy lỗi (2 cạnh non-manifold) | OK | giữ | Bàn ghế gỗ — đúng |
| ban-tra-go | 648 | 1.00×0.47×0.55 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 46 | — / — | 6 (0) · 0 | Không thấy lỗi | OK | giữ | Bàn trà — đúng |
| binh-men-lam | 672 | 0.29×0.61×0.30 | 0.00 / 0.00,0.00 | +Y | 1 / 128² | 57 | — / — | 4 (0) · 0 | Không thấy lỗi | OK | giữ | Bình hoa — đúng |
| cua-xep-sat | 2268 | 1.50×2.01×0.05 | -0.00 / 0.00,0.00 | +Y | 1 / 128² | 102 | — / — | 18 (0) · 0 | Không thấy lỗi (40 cạnh non-manifold tại mắt lưới) | OK | giữ | Cửa sắt xếp — đúng |
| dep-tong-den | 816 | 0.22×0.04×0.24 | 0.00 / 0.00,0.00 | +Y | 2 / 128²,128² | 75 | — / — | 6 (0) · 0 | Quai dép là khối đỏ thô; không lỗi lưới | OK | giữ | Dép — phụ |
| ke-dep | 1080 | 0.72×0.50×0.30 | 0.00 / 0.00,0.00 | +Y | 2 / 128²,128² | 88 | — / — | 10 (0) · 0 | Không thấy lỗi | OK | giữ | Kệ dép — phụ |
| quat-tran | 1036 | 1.42×0.40×1.42 | -0.40 / 0.00,0.00 | +Y | 2 / 128²,128² | 86 | — / — | 7 (0) · 0 | Gốc ở đỉnh (đáy y=-0,40) — chủ ý cho vật treo trần | OK | giữ | Quạt trần — đúng |
| sofa-go | 1080 | 1.91×0.98×0.66 | 0.00 / 0.00,0.00 | +Y | 2 / 128²,128² | 83 | — / — | 10 (0) · 0 | Không thấy lỗi | OK | giữ | Sa-lông gỗ — đúng |
| tivi-crt | 864 | 0.50×0.90×0.60 | 0.00 / 0.00,0.07 | +Y | 3 / 128²,128²,128² | 93 | — / — | 8 (0) · 0 | Không thấy lỗi | OK | giữ | TV CRT — đúng |
| tu-tho | 1188 | 1.06×1.75×0.56 | 0.00 / 0.00,0.00 | +Y | 3 / 128²,128²,128² | 116 | — / — | 11 (0) · 0 | Không thấy lỗi | OK | giữ | Tủ thờ — đúng |

### 5-quaternius

Sheet: `sheet-5-quaternius.png`

| Mô hình | Tris | Kích thước R×C×S (m) | Đáy y / tâm XZ (m) | Up | Mat / texture | KB | Skin / anim | Đảo lưới (nhỏ) · cạnh hở | Lỗi thấy được | Mức | Hướng xử lý | So với moodboard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bookshelf | 120 | 2.32×4.44×0.76 | -0.02 / 0.00,0.00 | +Y | 1 / không (màu material) | 8 | — / — | 10 (0) · 0 | Sai tỉ lệ: cao 4,44 m (thật ~2 m); không texture, trắng trơn | MEDIUM | bỏ hoặc scale ×0,45 khi dùng | Không khớp (kệ trắng hiện đại) |
| carpet-1 | 108 | 2.13×0.04×3.09 | -0.00 / 0.01,-0.01 | +Y | 2 / không (màu material) | 6 | — / — | 1 (0) · 22 | Rộng 3,09 m — chấp nhận; 22 cạnh hở (tấm phẳng) | OK | giữ (story-005 đã dùng prop-tham) | Thảm — phụ |
| chair | 736 | 0.51×1.07×0.63 | -0.01 / 0.00,-0.05 | +Y | 2 / không (màu material) | 39 | — / — | 6 (0) · 20 | Kích thước đúng (1,07 m); ghế Thonet kiểu Tây | OK | giữ (dự phòng) | Không có trong moodboard |
| couch-large1 | 1460 | 5.48×2.11×1.99 | 0.00 / 0.00,0.32 | +Y | 2 / không (màu material) | 30 | — / — | 7 (0) · 0 | Sai tỉ lệ: rộng 5,48 m (thật ~2,2 m) | MEDIUM | bỏ (đã có sofa-go) | Không khớp (sofa nỉ Tây) |
| door-1 | 456 | 1.74×4.19×0.42 | 0.00 / -0.87,0.00 | +Y | 2 / không (màu material) | 21 | — / — | 3 (0) · 0 | Sai tỉ lệ: cao 4,19 m; gốc ở mép bản lề (tâm X lệch -0,87 m) — chủ ý cho cửa mở | MEDIUM | bỏ (đã có cửa sắt xếp/cửa chớp) | Không khớp |
| houseplant-1 | 245 | 0.77×0.72×0.69 | 0.00 / 0.09,0.02 | +Y | 3 / không (màu material) | 10 | — / — | 4 (0) · 135 | Kích thước đúng; 135 cạnh hở (lá một mặt) — có thể thủng khi nhìn mặt sau | LOW | giữ (lá cần doubleSided) | Cây xanh — hợp |
| houseplant-3 | 412 | 0.34×0.84×0.34 | 0.00 / 0.00,0.00 | +Y | 4 / không (màu material) | 22 | — / — | 34 (0) · 0 | Không thấy lỗi | OK | giữ | Cây — hợp |
| kitchen-2-drawers | 148 | 1.01×1.62×1.12 | 0.00 / 0.00,0.05 | +Y | 3 / không (màu material) | 9 | — / — | 3 (0) · 16 | Sai tỉ lệ: cao 1,62 m (tủ bếp thật 0,9 m); không texture | MEDIUM | scale 0,554 (story-005 đã làm prop-tu-bep-2ngan) | Màu xanh xám — tạm |
| kitchen-3-drawers | 212 | 1.01×1.62×1.12 | 0.00 / 0.00,0.05 | +Y | 3 / không (màu material) | 12 | — / — | 4 (0) · 24 | Như trên | MEDIUM | scale 0,554 (đã có prop-tu-bep-3ngan) | Tạm |
| kitchen-fridge | 404 | 1.30×3.31×1.30 | 0.01 / 0.00,0.07 | +Y | 2 / không (màu material) | 17 | — / — | 5 (0) · 0 | Sai tỉ lệ: cao 3,31 m | MEDIUM | scale về 1,75 m (đã có prop-tu-lanh) | Tủ lạnh — có trong moodboard |
| kitchen-oven | 524 | 1.01×1.62×1.12 | 0.00 / 0.00,0.05 | +Y | 6 / không (màu material) | 28 | — / — | 10 (0) · 56 | Sai tỉ lệ: cao 1,62 m; lò nướng kiểu Tây | MEDIUM | bỏ (bếp Việt dùng bếp gas) | Không khớp |
| kitchen-sink | 444 | 1.01×1.92×1.12 | 0.00 / 0.00,0.05 | +Y | 4 / không (màu material) | 24 | — / — | 6 (0) · 8 | Sai tỉ lệ: cao 1,92 m | MEDIUM | scale 0,554 (đã có prop-bon-rua) | Tạm |
| light-floor1 | 226 | 0.28×1.60×0.30 | 0.01 / 0.00,0.00 | +Y | 3 / không (màu material) | 9 | — / — | 4 (0) · 8 | Kích thước đúng (1,60 m) | OK | giữ | Phụ |
| shelf-small1 | 132 | 1.94×0.58×0.55 | -0.02 / 0.00,0.00 | +Y | 1 / không (màu material) | 8 | — / — | 9 (0) · 0 | Rộng 1,94 m, cao 0,58 — hơi to; trắng trơn | LOW | giữ dự phòng | Không khớp |
| table-round-small | 592 | 1.94×1.15×1.94 | -0.00 / 0.00,0.00 | +Y | 1 / không (màu material) | 18 | — / — | 2 (0) · 0 | Sai tỉ lệ: Ø 1,94 m, cao 1,15 m (bàn tròn nhỏ ~0,8 m) | MEDIUM | bỏ | Không khớp |
| table | 1108 | 1.42×0.82×2.78 | 0.00 / 0.00,0.00 | +Y | 2 / không (màu material) | 45 | — / — | 14 (0) · 0 | Sai tỉ lệ nhẹ: dài 2,78 m | LOW | bỏ (đã có ban-bep-go) | Không khớp |
| window-large1 | 252 | 1.83×1.70×0.14 | 0.00 / 0.00,0.00 | +Y | 2 / không (màu material) | 13 | — / — | 10 (0) · 0 | Kích thước chấp nhận được; trắng trơn | LOW | giữ dự phòng | Moodboard dùng cửa chớp gỗ |


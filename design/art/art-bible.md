# Art Bible: Paw-spective

> **Status**: Draft
> **Owned By**: art-director
> **Last Updated**: 2026-12-10
> **Art Director Sign-Off (AD-ART-BIBLE)**: SKIPPED 2026-12-10 — lean mode

`/art-bible` writes these nine sections in this order and replaces each
section's `[To be designed]` line as that section is approved. A section still
holding its placeholder is incomplete; a later run fills only those.

## 1. Visual Identity Statement

**Quy tắc một dòng:** Mọi thứ là mặt phẳng low-poly sáng, cạnh gãy, phủ texture ô pixel thô, dưới nắng ban ngày ấm. Buổi tối cũng là nắng ban ngày được nhuộm xanh đêm, không phải bóng tối.

*Loại trừ ngay:* texture mịn hoặc PBR, gradient liền, bóng đổ mềm, màu lạnh hoặc xám bẩn ở buổi sáng/trưa/chiều, và cảnh tối đen.

**Nguyên tắc 1: Phẳng trước, chi tiết sau** (Pillar 4: Vui, ngắn, đọc được)
- *Design test:* khi không rõ nên thêm chi tiết hay giữ phẳng, chọn mặt phẳng một màu với texture ô pixel. Chi tiết chỉ được thêm khi nó vẫn đọc được ở kích thước ô pixel đó.
- Loại trừ: normal map, gradient, đồ trang trí không có vai trò trong tình huống chơi.

**Nguyên tắc 2: Vật to, đáy lộ, hình khối lớn** (Pillar 1: Nhìn từ mắt chó)
- *Design test:* khi không rõ kích thước hay mức chi tiết của một vật, chọn bản to hơn, ít mặt hơn, và dựng kỹ phần dưới 1 m (chân bàn, gầm ghế, mép bậc) mà camera 0,45 m nhìn thấy. Phần cao hơn 1,2 m chỉ cần khối đơn giản.
- Loại trừ: đồ nhỏ li ti đặt cao, và chi tiết chỉ đẹp khi nhìn từ trên xuống.

**Nguyên tắc 3: Mỗi cảnh một màu chủ, đọc được trong một cái nhìn** (Pillar 4; Pillar 2 cho nhận diện Boss)
- *Design test:* khi không rõ màu hay độ tương phản, chọn một màu chủ cho mỗi buổi (bạc hà, kem, xanh trời + cỏ, xanh đêm). Đồ tương tác và chữ phải tách khỏi nền bằng độ sáng, không chỉ bằng sắc độ. Chữ luôn nằm trên thẻ kem `#FFF8EC` viền nâu `#8B5A3C` 4 px, đọc được ở 2 m trong kính. Mỗi Boss nhận ra được chỉ bằng bóng.
- Loại trừ: chữ đặt thẳng lên cảnh, hai màu chủ cạnh tranh trong một cảnh, Boss chỉ khác nhau ở màu lông.

**Quyết định tự động (autonomous, 2026-12-10):**
1. Cảnh tối = "nắng ban ngày nhuộm xanh đêm" (giữ rule một dòng).
2. Buổi chiều: màu chủ là xanh trời `#CFE8F5` + cỏ `#8CC36A`, ánh sáng nhuộm vàng ấm `#F7D9A8` (đọc là "chiều" nhờ ánh sáng, không nhờ đổi màu đất).
3. Kích thước ô pixel: để Section 8 chốt.

## 2. Mood & Atmosphere

Mỗi trạng thái có một màu chủ riêng (Nguyên tắc 3). Nhiệt độ màu đổi theo buổi, độ tương phản đổi theo năng lượng.

| Trạng thái | Cảm xúc | Ánh sáng | Tính từ | Năng lượng | Một yếu tố mang mood |
|---|---|---|---|---|---|
| **Title/menu** | Ấm, háo hức, "hôm nay có chuyện" | Nắng cửa sổ ~4500K, tương phản thấp. Nền be `#EADBC3`, vệt nắng `#F7D9A8` | ấm, mời gọi, êm, tò mò | Thấp | Vệt nắng chéo qua sàn, ba bóng chó nằm trong đó |
| **Chọn Boss** | Thân mật, so sánh, "chọn bạn" | Ba bục sáng đều ~5000K trên nền kem `#FFF8EC`, tương phản trung bình | rõ, sạch, dễ thương, thân mật | Thấp, hơi nhịp | Ba bục tròn, mỗi chó đứng trong vầng màu lông của nó |
| **Sáng·Bếp** | Tươi, thong thả, đói bụng | ~5200K, nắng sớm. Màu chủ bạc hà `#BFE3CC`/`#A9D4BA`, sàn kem `#E2D2B0`, gạch `#B9563F` | tươi, gọn, mát vừa, thơm | Thấp-vừa | Nắng chiếu lên mép bát ăn, nổi trên nền bạc hà |
| **Trưa·Pet Town** | Rộn ràng, tò mò, mua sắm | ~4800K, nắng đứng, ít bóng. Màu chủ kem `#FDF1DD`, sàn `#C9B68F`, gỗ `#C98A5B` | nhộn, ấm, đông vui, bày biện | Vừa | Mái hiên gạch `#B9563F` sọc kem, dẫn mắt dọc phố |
| **Chiều·Sân nhặt bóng** | Hào hứng, gấp gáp, thi đua 60 giây | ~3800K, nắng vàng thấp `#F7D9A8` trên trời `#CFE8F5` và cỏ `#8CC36A`. Tương phản cao nhất game | sáng, bật nảy, nóng, rộng | Cao | Quả bóng, vật duy nhất tròn hoàn hảo, kèm bóng đổ tròn rõ dưới đất |
| **Tối·Phòng khách có trộm** | Hồi hộp nhưng hài, kiểu "rón rén" | Nắng ban ngày nhuộm xanh đêm ~7500K (`#26314F`, `#1F2944`, `#2D2433`). `#1E2740` chỉ ở gầm và góc khuất, không phủ cả sàn. Tương phản vừa | nín thở, ngộ nghĩnh, lấp ló, xanh thẳm | Thấp, căng | Một vệt đèn vàng ấm `#F7D9A8` (đèn bàn/đèn pin) lia ngang, ló ra cái bao tải của tên trộm |
| **Kết cục** | Ấm, hoài niệm, "gom kỷ niệm" | ~4500K. Polaroid kem `#FFF8EC` viền nâu trên nền `#EADBC3` | ấm, sưu tầm, tự hào, buồn cười | Thấp, thưởng thức | Khung polaroid hơi nghiêng. Trang sưu tập 13 kết cục là lưới ô, ô chưa mở để xám be |

**Phân biệt trong một cái nhìn:** bạc hà (sáng), kem (trưa), xanh trời + cỏ (chiều), xanh đêm (tối) là bốn họ màu tách nhau. Title, chọn Boss và kết cục đều ở họ kem/be và tách nhau bằng bố cục (cửa sổ, ba bục, polaroid), không bằng màu.

**Tối vẫn hài:** đủ sáng để đọc dáng; tên trộm là hình khối bự ngố, không chi tiết hung hãn (Anti-Pillar bạo lực).

*Quyết định tự động (2026-12-10):* màu Title/Chọn Boss/Kết cục (be, kem, vệt nắng) là đề xuất của art-director, brief chưa cho hex; chấp nhận, sửa khi có thiết kế màn hình mới.

## 3. Shape Language

**Triết lý bóng:** mỗi nhân vật đọc được ở cỡ thumbnail chỉ bằng bóng đen. Mỗi nhân vật có một hình gốc và một nét riêng, không chỉ khác màu lông (Pillar 2). Cả ba vẫn theo low-poly cạnh gãy: hình gốc quyết định bóng, không phải số mặt.

**Ba Boss, ba hình gốc:**
- **Chanh Vàng (Bull Terrier):** HÌNH CHỮ NHẬT NGANG, thân đô chắc. Đầu hình trứng cong liền xuống mõm (không có "stop"), tai tam giác nhỏ dựng, đuôi ngắn như củ cà rốt. Nét riêng: cái đầu quả trứng.
- **Thầy Đồ (Xoloitzcuintli):** TAM GIÁC ĐỨNG, gầy và cao. Cổ dài, chân dài, tai dơi rất to dựng, không bờm lông. Nét riêng: đôi tai to bằng khoảng 1/3 chiều cao đầu.
- **Bánh Bao (be):** HÌNH TRÒN, thấp, mềm. Thân phồng như cái bánh, tai cụp, đuôi cuộn. Nét riêng: bóng không có góc nhọn nào. (Giống chó chưa chốt trong concept: giả định dáng tròn mềm theo tên; sửa khi có quyết định.)

**Người chủ:** HÌNH THANG, to hơn chó khoảng 3 lần; chân và dép chiếm phần lớn khung hình từ camera 0,45 m. Mặt ít chi tiết, phản ứng bằng dáng và tay (Pillar 3). **Tên trộm:** vai vuông, mũ lưỡi trai, bao tải tròn to ("chữ nhật + tròn", không nhọn), nên khác Thầy Đồ và không gợi bạo lực.

**Hình học môi trường (nhà Việt cũ):** mái ngói dốc, cột gỗ, cửa vòm, gạch bông. Nội thất là khối hộp to, chân bàn/ghế như cột trụ dày. Dựng kỹ phần dưới 1 m, đáy lộ (Nguyên tắc 2). Đường dọc nhấn cảm giác ngước nhìn.

**UI:** thẻ bo tròn (bán kính ~20), viền 4 px `#8B5A3C`; chip hình viên thuốc (pill); nút lựa chọn 4 cột đều nhau. UI mềm tròn, thế giới góc cạnh: sự đối lập này tách UI khỏi cảnh.

**Hero và phụ:**
- **Hero** (đồ tương tác, bóng, bát, Boss): hình bo tròn, to, bão hòa, tách khỏi nền.
- **Phụ** (nội thất, tường): khối hộp phẳng, ít bão hòa, tương phản thấp.
- Quả bóng là hình cầu hoàn hảo duy nhất trong thế giới.

## 4. Color System

**7 màu lõi:**

| Màu | Hex | Ý nghĩa |
|---|---|---|
| Nâu đen | `#2E2118` | Chữ, nét viền. Trên `#FFF8EC` tương phản rất cao |
| Kem thẻ | `#FFF8EC` | Nền thẻ và chữ, "nơi đọc" |
| Nâu viền | `#8B5A3C` | Viền thẻ, cấu trúc, gỗ trung tính |
| Đỏ gạch | `#B9563F` | Nhấn, mái hiên, gạch. Chữ kem trên nền này chỉ dùng cỡ lớn (tương phản ~4,5:1) |
| Vàng nắng | `#FFD166` | **Đang chọn / phần thưởng.** Viền `#E0703A`, bóng cứng không mờ `#C4561F` |
| Nâu đỏ đậm | `#7E3626` | Nhấn tối, nút pressed, hậu quả xấu |
| Be | `#EADBC3` | Nền phụ, chip, ô chưa mở/vô hiệu |

Màu chủ từng buổi (bạc hà, kem, xanh trời + cỏ, xanh đêm; xem Section 2) nằm ở thế giới, không thuộc bảng lõi.

**Quy tắc ngữ nghĩa:** tốt/thưởng = vàng + ngôi sao. Xấu/phạt = nâu đỏ + dấu X. KHÔNG dùng xanh lá cho "đúng" hay đỏ cho "sai".

**Nhiệt độ màu theo cảnh:** sáng ~5200K; trưa ~4800K; chiều ~3800K (ấm nhất); tối ~7500K (lạnh duy nhất) kèm một điểm ấm `#F7D9A8` để mắt có chỗ đậu; kết cục ~4500K.

**UI vs thế giới:** UI luôn giữ kem/nâu ở mọi buổi, kể cả tối (thẻ không nhuộm xanh) vì chữ phải đọc được ở 2 m. Đây là ngoại lệ có chủ ý so với "nhuộm xanh đêm" của Section 1, chỉ áp cho thế giới.

**Cặp màu dễ hỏng với mù màu và phương án dự phòng:**
1. **Đỏ/xanh lá:** bóng trên cỏ `#8CC36A`. Bóng dùng nền kem viền `#2E2118`, có vòng chỉ báo và bóng đổ dưới đất. Nhặt được: sao +1 nảy lên và tiếng "ting" tăng dần; trượt: "bụp" thấp và bóng lăn đi.
2. **Đỏ/nâu:** `#B9563F` với `#8B5A3C`/`#C98A5B` (mái hiên so với gỗ ở Pet Town). Mái hiên có sọc kem; đỏ gạch không bao giờ tự mang nghĩa một mình.
3. **Xanh dương/tím:** `#26314F` với `#2D2433` ở cảnh đêm. Tách bằng bậc sáng và viền sáng `#F7D9A8` cho đồ tương tác.
4. **Xanh lá/vàng:** `#FFD166`/`#F7D9A8` trên cỏ hoặc bạc hà. "Đang chọn" dùng thêm viền dày `#E0703A`, dấu tick, phóng to 1.05 và tiếng "tách", không chỉ màu vàng.
5. **Bậc kết cục:** phân bằng biểu tượng trên tem (sao / tròn / X) và số, không bằng màu.

*Quyết định tự động (2026-12-10):* màu quả bóng = kem viền nâu đen (đề xuất, chờ xác nhận); UI không nhuộm xanh đêm là ngoại lệ đã ghi trên.

## 5. Character Design Direction

**Nhân vật người chơi:** người chơi là một trong ba Boss, nhìn từ camera 0,45 m nên *hiếm khi thấy thân mình*: chỉ thấy hai chân trước/mõm ở rìa tầm nhìn và bóng trên sàn. Vì vậy thiết kế chó phải đẹp ở hai chỗ: (a) trên màn Chọn Boss và Kết cục, nhìn cận từ ngoài; (b) trong cảnh, khi chó còn lại hoặc bóng soi ra. Dùng chung một bộ khung (rig) cho cả ba; hình gốc ở Section 3 quyết định phần còn lại.

**Phân biệt trong một cái nhìn (bóng → màu → đồ kèm):**
- **Boss (người chơi/đối thủ chó):** bóng đứng đầu (chữ nhật / tam giác / tròn), màu lông thứ hai (vàng / xám / be), đồ kèm thứ ba (vòng cổ khác màu: nâu đỏ, kem, cam).
- **Người chủ (NPC):** hình thang to, luôn *lớn hơn khung hình*, mặc áo màu trung tính (be, nâu) để không cạnh tranh với Boss. Không nhân vật người nào dùng vàng `#FFD166` (dành cho "đang chọn/thưởng").
- **Tên trộm (cản trở, không phải kẻ ác):** vai vuông + bao tải tròn, áo xanh than gần màu nền đêm nhưng có viền sáng `#F7D9A8` để vẫn đọc ở cảnh tối; mặt ngố, không răng nhọn, không vũ khí.
- **Đồ tương tác:** hình bo tròn, bão hòa hơn nền (Section 3, hero).

**Biểu cảm và dáng:** phóng đại, ít xương. Cảm xúc đọc bằng *tai, đuôi và tư thế cả thân*, không bằng mặt (mặt chó low-poly quá nhỏ ở xa). Mỗi Boss có 4 dáng bắt buộc: đứng nghỉ, vui (đuôi vẫy), tò mò (nghiêng đầu), hối lỗi/hài (cụp tai, nằm rạp). Người chủ có dáng "đáp lại" cho mỗi lựa chọn (Pillar 3): tay chống hông, ôm đầu, cười, cúi xuống xoa. Chuyển dáng bằng đổi keyframe cứng (chuyển động "gãy" kiểu low-poly), không nội suy mượt.

**LOD và chi tiết theo khoảng cách (camera 0,45 m):**
- Cận (< 1,5 m; Boss ở màn chọn, người chủ đứng sát): đủ mặt, tai, vòng cổ, texture ô pixel đọc rõ.
- Trung (1,5–5 m): bóng + màu + 1 nét riêng; bỏ chi tiết mặt nhỏ.
- Xa (> 5 m, sân, phòng khách): chỉ khối và màu. Không dựng LOD riêng cho NPC: dùng một mức mesh thấp duy nhất (xem Section 8) vì số nhân vật cùng lúc ít.

## 6. Environment Design Language

**Kiến trúc và văn hóa:** một ngôi nhà phố Việt cũ, có sân: gạch bông, cửa gỗ sơn nâu, mái ngói âm dương, bếp có bếp gas và ấm tích, phòng khách có tủ thờ/kệ, Pet Town là một con phố nhỏ có mái hiên. Mọi chi tiết văn hóa là *đồ thật người Việt nhận ra* (ấm trà, bình gas, bao tải, dép tổ ong), không phải bối cảnh "châu Á chung chung".

**Triết lý texture:** *stylised, không PBR*. Mỗi bề mặt là một màu phẳng + một texture ô pixel thô (nearest-neighbour, không mipmap mịn), không normal/roughness map. Lý do: (a) Quest 3 giữ 72 fps; (b) khớp moodboard kiểu PS1 và Nguyên tắc 1; (c) đồ chạy trên Hunyuan3D + Blender bake dễ giữ nhất quán ở độ phân giải thấp. Ánh sáng: một đèn hướng + ambient, bóng đổ chỉ cho vật hero (bóng, chó), phần còn lại dùng bóng giả (blob) trên sàn.

**Mật độ đồ theo loại không gian (đếm theo phần < 1,2 m):**
- **Bếp (sáng):** thưa-vừa. Mỗi khu vực chơi có 1 vật hero (bát ăn) + 4–6 vật phụ chạm đất; mặt bàn cao chỉ khối hộp.
- **Pet Town (trưa):** đông nhất. Kệ hàng thấp dày món đồ, nhưng mỗi kệ có *một* món hero nổi (bão hòa, to) cho mua sắm đọc được.
- **Sân (chiều):** thưa nhất. Sân phẳng gần như trống để bóng là thứ duy nhất tròn và nổi (Section 3).
- **Phòng khách đêm:** vừa. Đồ che khuất có chủ ý (ghế, bàn) tạo chỗ trốn; đường nhìn tới tên trộm luôn thông.

**Kể chuyện bằng môi trường (không chữ):** dấu vết một ngày đã xảy ra: bát còn thức ăn, giày lệch, bao tải hé cửa. Không biển chữ nhỏ; nếu cần chữ (tên cửa hàng) dùng thẻ kem lớn theo Section 7. Mỗi cảnh có tối đa 3 "đồ kể chuyện" để không rối.

**Đọc rõ giữa nhân vật và nền:** nền phụ luôn ít bão hòa và tương phản thấp, nên bóng Boss (đậm, bão hòa) tách nền ngay cả khi texture ô pixel dày.

## 7. UI/HUD Visual Direction

### 7a. Art view

**Diegetic hay screen-space:** *thẻ giấy kem treo trong thế giới* (world-anchored, đặt cách mắt ~1,5–2 m, hơi nghiêng về phía người chơi), không phải HUD dính vào mắt (head-locked gây say trong VR). Chip trạng thái ("Sáng · Bếp · 1/4", "Boss: X") nằm ở rìa trên của thẻ chính; 4 nút lựa chọn xếp 4 cột ở đáy tầm nhìn; thẻ lời chủ đứng cạnh người chủ. HUD nhặt bóng (Điểm / Còn lại / Liên tiếp) là thẻ nhỏ gắn ở mép khung nhìn trái-phải, không che giữa. Thẻ là *giấy kem viền nâu* thuộc thế giới nhưng không chịu ánh sáng cảnh (Section 4, UI không nhuộm xanh đêm).

**Chữ:** *Baloo 2* (800/600) cho tiêu đề, nút, số điểm: tròn, dày, thân thiện, hợp mascot. *Be Vietnam Pro* cho lời thoại và mô tả: dấu tiếng Việt rõ. Thứ bậc: Tiêu đề (Baloo 800) > Nút/số điểm (Baloo 600) > Lời chủ (Be Vietnam Pro 500) > Chú thích (Be Vietnam Pro 400, tối thiểu, xem 7b).

**Icon:** phẳng, nét dày 4 px màu `#2E2118`, tô một màu phẳng + một bóng cứng lệch (`#C4561F` kiểu nút chọn), góc bo; không gradient. Mỗi icon có sẵn dạng "đã chọn" (có tick) và "bị khóa" (be + ổ khóa).

**Chuyển động UI:** nảy nhẹ (overshoot ~8%) khi xuất hiện, 120–180 ms; nút nhấn lún 4 px (mất bóng cứng) rồi bật lại. Không mờ dần, không rung. Mọi chuyển động có thể tắt (giảm chuyển động).

### 7b. UX view (lens kiểm tra khả dụng)

- **Phù hợp tương tác:** chọn bằng tay cầm trỏ tia vào nút; 4 nút đều nhau, đủ lớn để trỏ trúng khi tay run. Nút tối thiểu ~8° chiều ngang ở 2 m (≈28 cm) và khoảng cách giữa nút ≥ 2°. *Cần xác nhận trên Quest thật* (con số chưa có nguồn trong repo: **NOT SOURCEABLE** từ `docs/engine-reference/web/`).
- **Dễ đọc:** thông tin quan trọng nhất ở mỗi trạng thái là to nhất: chọn lựa (sáng/trưa/tối), điểm số và đồng hồ (chiều), lời chủ (mọi lúc). Chữ thân bài tối thiểu **1,5° chiều cao chữ hoa** (≈5 cm ở 2 m), tiêu đề ≥ 2,5°. Đây là mục tiêu ban đầu, chờ thử kính.
- **Mức tối thiểu khả dụng:** không dựa vào màu đơn lẻ (xem Section 4, 5 cặp màu); không nhấp nháy; chơi được hoàn toàn bằng tay cầm (Anti-Pillar: không bắt buộc nói); có phụ đề cho mọi lời chủ; chữ có thể phóng lớn 125%/150%.
- **Phản hồi:** mỗi lựa chọn có phản ứng nhìn thấy (dáng chủ) + nghe thấy + chữ trong ≤ 3 giây (Pillar 3).

### 7c. Xung đột Art ↔ UX và cách quyết

| Xung đột | Art muốn | UX lo | Quyết (autonomous, 2026-12-10) |
|---|---|---|---|
| Texture ô pixel trên thẻ | Nền giấy kem có ô pixel nhẹ cho "cùng thế giới" | Họa tiết dưới chữ làm dấu tiếng Việt khó đọc | **UX thắng**: vùng chữ là kem phẳng; ô pixel chỉ ở viền và góc |
| Chữ kem trên đỏ gạch `#B9563F` | Nút nhấn đỏ gạch như mái hiên | Tương phản ~4,5:1, chỉ đạt cho chữ lớn | Chỉ dùng chữ Baloo ≥ 2,5° trên đỏ gạch; chữ nhỏ luôn trên kem `#FFF8EC` |
| Chip nhỏ dạng pill | Chip mảnh, tinh tế | Dễ quá nhỏ trong kính | Chip chỉ để hiển thị (không chọn), vẫn theo cỡ chữ tối thiểu |
| Cảnh tối xanh đêm | UI nhuộm xanh cho đồng bộ | Chữ kém đọc | **UX thắng** (đã ghi ở Section 4) |

Accessibility không bị đổi lấy hình thức trong bất kỳ dòng nào ở trên.

## 8. Asset Standards

### 8a. Art view

- **Định dạng:** mô hình `.glb` (từ Blender / img-to-3d); ảnh `.png` cho texture và UI; font `.woff2`. Mỗi `.glb` một vật, gốc tọa độ ở chân vật, đơn vị mét, +Y lên.
- **Đặt tên:** `[loại]_[tên]_[biến thể]_[kích thước].[đuôi]`, snake_case, ví dụ `char_chanh_vang_idle_01.glb`, `prop_bat_an_02.glb`, `env_bep_san_gach_01.png`, `ui_the_kem_9slice.png`. Loại: `char`, `prop`, `env`, `ui`, `fx`. (Tệp mã nguồn theo `naming.files: kebab-case` của `project.yaml`; tệp tài sản art dùng snake_case riêng như trên, cùng kiểu với `naming.scenes`.)
- **Texture:** ô pixel thô, lọc nearest, không mipmap mịn; màu lấy từ bảng Section 4, **lượng tử hóa** về ≤ 32 màu mỗi texture để giữ chất PS1.
- **Kích thước ô pixel (chốt theo Section 1):** **32 ô trên mỗi mét** bề mặt (mỗi ô ≈ 3 cm). Vật cận (Boss, bát, bóng) có thể 64 ô/m. Không trộn mật độ trong cùng một vật.
- **Bậc độ phân giải:** vật nhỏ 128 px, vật vừa / nhân vật 256 px, mảng môi trường (sàn, tường) 512 px, tối đa 1024 px.
- **LOD:** một mức duy nhất cho mọi vật (Section 5); không dựng LOD riêng.
- **Xuất:** chỉ vertex colour + 1 texture màu (diffuse), không normal/roughness/AO map; vật hero cho phép viền đậm (inverted hull) nếu ngân sách cho phép.
- **Mô hình từ ảnh (img-to-3d):** là đầu vào thô; bắt buộc giảm mặt (decimate), đổi sang texture ô pixel theo bảng màu và kiểm trên 5 góc trước khi vào game.

### 8b. Technical view (giới hạn cứng)

Ngân sách dự án (từ `.claude/docs/technical-preferences.md`; `project.yaml` chưa có khóa `performance`): **72 fps** trên Quest 3 (13,9 ms/khung), **< 150 draw call/khung**, **< 512 MB** texture + mesh (chờ xác nhận trên máy). **Chưa có ngân sách riêng cho số tam giác hay bộ nhớ texture từng loại**: các con số dưới đây là *đề xuất khởi điểm* của art bible, chưa được đo (cần `/perf-profile` trên Quest).

| Loại | Tam giác / vật (đề xuất) | Texture | Ghi chú |
|---|---|---|---|
| Boss chó (`char`) | ≤ 3 000 | 256², 1 vật liệu | Ba Boss dùng chung rig |
| Người chủ, tên trộm | ≤ 2 500 | 256², 1 vật liệu | |
| Đồ hero (`prop` bát, bóng) | ≤ 800 | 128², 1 vật liệu | Bóng là cầu đủ tròn nhưng ≤ 300 tam giác |
| Đồ phụ / nội thất | ≤ 400 | atlas chung cảnh | Gộp theo cảnh |
| Môi trường mỗi cảnh | ≤ 25 000 tổng | 1–2 atlas 1024² | Gộp mesh tĩnh để giữ draw call |
| UI thẻ | quad | 9-slice, chữ vẽ vào canvas texture | Chữ là canvas texture trong 3D (đã ghi ở platform notes) |

- **Draw call:** mục tiêu mỗi cảnh ≤ ~100 (chừa dư cho UI, chó, hiệu ứng). Dùng atlas + gộp mesh tĩnh theo cảnh; instancing cho đồ lặp.
- **Vật liệu:** 1 vật liệu cho mỗi `char`/`prop`, `MeshBasicMaterial` hoặc `MeshLambertMaterial` (không PBR, không shader tùy chỉnh trừ khi cần).
- **Bộ nhớ:** 512 MB là trần rất rộng so với nhu cầu; mục tiêu thực tế **≤ 128 MB** texture + mesh cho cả game để chừa chỗ cho trình duyệt.
- **Bản đóng gói một tệp (`build:single`):** mọi tài sản nhúng vào HTML, nên tổng kích thước tài sản ảnh hưởng thời gian tải: ưu tiên GLB nén (meshopt/Draco chưa cài; **chưa kiểm** trong tài liệu engine-reference, không khẳng định).
- **three.js 0.186.1:** mọi API cần khớp `docs/engine-reference/web/threejs.md`; không dùng API đã bỏ trước r186.

### 8c. Xung đột Art ↔ Kỹ thuật và cách quyết

| Xung đột | Art lý tưởng | Giới hạn | Quyết (autonomous, 2026-12-10) |
|---|---|---|---|
| Một texture riêng cho mỗi đồ phụ | Mỗi đồ có texture ô pixel riêng | Draw call / vật liệu tăng | **Giới hạn thắng**: đồ phụ dùng atlas chung mỗi cảnh |
| Mô hình img-to-3d đẹp, nhiều mặt | Giữ chi tiết từ Hunyuan3D | 72 fps, ≤ 3 000 tam giác/Boss | **Giới hạn thắng**: bắt buộc decimate rồi bake lại ô pixel |
| Viền đậm (outline) | Mọi vật hero có viền | Thêm một lượt vẽ | **Cả hai**: chỉ Boss và đồ tương tác đang được chọn; đo lại khi có bản chơi |
| Texture 1024 cho mọi vật | Rõ nét | Bộ nhớ, thời gian tải bản một tệp | **Giới hạn thắng**: bậc 128/256/512 như 8a |

Ghi chú: quy tắc cuộc thi (tài sản phải tạo trong 24 giờ) là rủi ro nguồn gốc tài sản, không phải tiêu chuẩn kỹ thuật; được theo dõi ở `design/gdd/game-concept.md` (Risks) và sẽ chốt ở ADR về tài sản.

## 9. Reference Direction

Mỗi nguồn chỉ cho một thứ cụ thể, ứng với một nhu cầu riêng; năm nguồn đi năm hướng khác nhau. Chỗ chưa kiểm được ghi "chưa kiểm", không trích số liệu.

### 1. Crash Bandicoot (Naughty Dog, 1996): xử lý low-poly/PS1
- **Lấy:** màu phủ bằng vertex colour và mảng màu phẳng lớn, ít texture nhỏ; nướng sáng tối vào đỉnh thay cho bóng đổ mềm. Khớp Section 8 (vertex colour + 1 texture diffuse, ≤ 32 màu, nearest).
- **Chưa kiểm:** tỉ lệ vertex colour thực tế của game; không nêu con số.
- **Tránh:** bảng màu rừng bão hòa và màn tối; hiệu ứng "PS1 hỏng" (đỉnh giật, méo texture affine) vì dễ khó chịu trong VR (nhận định, cần thử trên Quest) và trái "đọc được trong một cái nhìn"; thẩm mỹ "PS1 horror".

### 2. Stray (BlueTwelve Studio, 2022): camera thấp, thế giới to
- **Lấy:** bố cục từ mắt động vật nhỏ: đồ lớn làm khung tiền cảnh (chân ghế, ống, bậc), mỗi cảnh có một cột mốc cao dẫn mắt tới mục tiêu. Khớp Nguyên tắc 2 và Section 3.
- **Chưa kiểm:** chiều cao camera chính xác của Stray; chỉ lấy nguyên tắc (0,45 m của mình đã chốt riêng).
- **Tránh:** neon, tối, bụi hậu tận thế; chi tiết thực tế/PBR; nhịp khám phá cô độc (game này ngắn, Pillar 3–4). Stray không phải VR: tỉ lệ trong kính phải tự thử.

### 3. Mùi đu đủ xanh (Trần Anh Hùng, 1993): ánh sáng nhà Việt
- **Lấy:** ánh sáng ban ngày vào nhà qua sân và cửa gỗ, vệt nắng chéo trên sàn và gỗ nâu ấm (Title, cảnh sáng/trưa); đồ gia dụng Việt nhận ra được làm nền (Section 6).
- **Chưa kiểm:** phim dựng chủ yếu trong trường quay, bối cảnh nhà có sân thập niên 1950; chỉ dùng cho ánh sáng và màu. Kiến trúc lấy từ ảnh nhà phố cũ thật.
- **Tránh:** tông trầm, xanh lá-ochre ẩm; nhịp chậm hoài niệm; bối cảnh thời kỳ (áo dài, đồ cổ) vì nhà mình là "nhà phố cũ còn sống" (dép tổ ong, bình gas).

### 4. Papers, Please (Lucas Pope, 2013): chỉ lấy cú đóng tem
- **Lấy:** cảm giác đóng tem: hạ xuống, dừng một nhịp, dấu in hơi nghiêng và dày, âm dứt khoát. Dùng cho tem bậc kết cục (sao / tròn / X) ở trang sưu tập 13 kết cục và polaroid.
- **Tránh:** cặp xanh lá = duyệt / đỏ = từ chối (Section 4 cấm; tem mình dùng biểu tượng + số: sao vàng `#FFD166` = tốt, X nâu đỏ `#7E3626` = xấu); tông xám, chữ rất nhỏ, UI dày thông tin; sắc thái ngột ngạt (dấu tem phải đáng yêu, nảy ~8% theo Section 7a).

### 5. Untitled Goose Game (House House, 2019): bóng nhân vật hài
- **Lấy:** bóng quyết định nhận diện: con ngỗng là hình đơn giản đọc ngay từ xa; người trong làng là khối đơn giản phản ứng bằng tư thế. Hợp Section 3 và 5 (chữ nhật / tam giác / tròn / thang / chữ nhật + tròn).
- **Chưa kiểm:** số mặt và kỹ thuật hoạt họa cụ thể; chỉ dùng làm ví dụ đọc bóng.
- **Tránh:** pastel nhạt kiểu màu nước (mình giữ màu phẳng đậm, hero bão hòa); vai "kẻ phá phách" làm trục (Anti-Pillar bạo lực); bo tròn mọi thứ (mình giữ cạnh gãy).

*Quyết định tự động (2026-12-10):* loại đỉnh giật/méo texture khỏi "PS1" vì VR (xác nhận trên Quest sau); bổ sung ảnh nhà phố Việt thật làm tham chiếu kiến trúc khi làm `/asset-spec`.

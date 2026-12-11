# Asset Specs — MVP: Paw-spective

> **Source**: design/gdd/game-concept.md, boss-traits.md, world-asset-loading.md, day-flow-scenes.md, ball-fetch-minigame.md
> **Art Bible**: design/art/art-bible.md
> **Generated**: 2026-12-11 (art-director, lean mode: technical-artist skipped, ràng buộc kỹ thuật chưa được kiểm chứng)
> **Status**: 14 assets specced / 0 approved / 0 in production / 0 done

## Quy ước chung
- `.glb`, một vật một tệp, gốc ở chân vật, mét, +Y lên. Tên kebab-case có tiền tố `char-`, `prop-`, `env-` (chốt: theo `naming.files` của project.yaml, thay cho snake_case trong art bible 8a).
- Một vật liệu mỗi hero, `MeshBasicMaterial` hoặc `MeshLambertMaterial`; vertex colour + 1 texture diffuse, lọc nearest, không mipmap, ≤ 32 màu lấy từ bảng Section 4 của art bible.
- Mật độ ô pixel 32 ô/m (Boss và bát ăn 64 ô/m). Bậc texture: vật nhỏ 128, nhân vật 256, sàn/tường 512, atlas cảnh 1024.
- Không vertex jitter. Một mức LOD. Viền đậm (inverted hull) chỉ cho Boss và đồ đang được chọn.
- Kích thước (m) là đề xuất, chưa đo trong engine. Số tam giác là trần theo art bible 8b.
- Provenance (ADR-0005): mỗi tệp một bản ghi trong `assets/provenance.yaml` (id, đường dẫn, skill nguồn, công cụ và phiên bản, prompt hoặc hash script, ảnh đầu vào, thời điểm tạo trong khung giờ thi, người chạy).
- Quy trình `img-to-3d`: ảnh thô → decimate → bake texture ô pixel theo bảng màu → ≤ 32 màu → kiểm 5 góc.

## Nhân vật

### ASSET-001 — Chanh Vàng (Boss, Bull Terrier)
| Field | Value |
|---|---|
| Category | char (Boss dùng chung) |
| Dimensions | dài thân ~0,75 m, cao vai ~0,45 m, cao đầu ~0,55 m |
| Polycount | ≤ 3 000 |
| Format | .glb (mesh + rig + clip) |
| Naming | char-chanh-vang.glb |
| Texture Res | 256², 1 vật liệu, ≤ 32 màu |

**Visual Description:** thân chữ nhật ngang đô chắc; đầu quả trứng cong liền xuống mõm (không có stop); tai tam giác nhỏ dựng; đuôi ngắn như củ cà rốt. Lông `#FFD166`/`#FFE9A8`, vòng cổ nâu đỏ `#7E3626`. Rig dùng chung cho 3 Boss (cột sống, cổ 2 đốt, 2 tai, đuôi 3 đốt, 4 chân). 4 dáng: `idle`, `happy`, `curious`, `sorry`; luật riêng `chase_tail` xoay 1,5 s. Keyframe cứng.
**Art Bible Anchors:** Section 3, 4, 5, 8b, 8c.
**Source skill:** `img-to-3d` → Blender decimate/rig/bake.
**Generation Prompt:** "Stylised low-poly Bull Terrier dog, full body, three-quarter front view, standing neutral pose, egg-shaped head curving smoothly into the muzzle (no stop), small upright triangular ears, short carrot-shaped tail, stocky horizontal rectangular body, warm yellow coat (#FFD166), brown-red collar (#7E3626), flat shading, hard-edged faceted polygons, chunky pixel-grid texture, PS1 era look, plain cream background (#FFF8EC), no text, no shadow, single character."
**Status:** Needed

### ASSET-002 — Chủ nhà (Owner)
| Field | Value |
|---|---|
| Category | char (NPC dùng chung) |
| Dimensions | cao ~1,6 m |
| Polycount | ≤ 2 500 |
| Format | .glb (mesh + rig + clip) |
| Naming | char-chu-nha.glb |
| Texture Res | 256², 1 vật liệu, ≤ 32 màu |

**Visual Description:** hình thang to (vai rộng, thân thu xuống, chân và dép tổ ong dày); áo be/nâu, tuyệt đối không dùng `#FFD166`; mặt ít chi tiết. 4 dáng đáp lại: chống hông, ôm đầu, cười, cúi xuống xoa.
**Art Bible Anchors:** Section 3, 5, 6, 8b.
**Source skill:** `img-to-3d` → Blender.
**Generation Prompt:** "Stylised low-poly Vietnamese homeowner, full body, three-quarter front view, trapezoid silhouette, plain beige/brown shirt, loose trousers, chunky honeycomb rubber slippers (dép tổ ong), minimal face, relaxed pose, flat shading, faceted polygons, pixel-grid texture, PS1 era, plain cream background (#FFF8EC), no yellow clothing, no text, single character."
**Status:** Needed

### ASSET-003 — Tên trộm (Thief)
| Field | Value |
|---|---|
| Category | char (NPC, chỉ cảnh tối) |
| Dimensions | cao ~1,7 m, bao tải tròn ~0,6 m |
| Polycount | ≤ 2 500 (gồm bao tải) |
| Format | .glb (mesh + rig + clip) |
| Naming | char-ten-trom.glb |
| Texture Res | 256², 1 vật liệu, ≤ 32 màu |

**Visual Description:** vai vuông, mũ lưỡi trai, bao tải tròn to khoác vai; áo xanh than `#26314F` với viền sáng `#F7D9A8` ở vai/mũ để đọc được trong cảnh tối; mặt ngố, không răng nhọn, không vũ khí.
**Art Bible Anchors:** Section 2, 3, 4, 5, 8b.
**Source skill:** `img-to-3d` → Blender.
**Generation Prompt:** "Stylised low-poly clumsy cartoon burglar, full body, three-quarter front view, square broad shoulders, flat peaked cap, huge round burlap sack over the shoulder, dark navy clothes (#26314F), goofy blank face, no sharp teeth, no weapon, tiptoe sneaking pose, flat shading, faceted polygons, pixel-grid texture, PS1 era, thin warm rim light (#F7D9A8), plain cream background (#FFF8EC), no text, single character."
**Status:** Needed

*Boss sau MVP (không làm ASSET):* Thầy Đồ (Xoloitzcuintli: tam giác đứng, cổ dài, tai dơi) và Bánh Bao (tròn, thấp, tai cụp, đuôi cuộn). Rig MVP phải chịu được cổ dài và tai cụp. Status: Sau MVP.

## Props

| ID | Tên | Naming | Polycount | Kích thước (m) | Texture | Mô tả ngắn | Skill |
|---|---|---|---|---|---|---|---|
| ASSET-004 | Quả bóng | prop-bong.glb | ≤ 300 | Ø 0,14 | 128² | cầu hoàn hảo, kem `#FFF8EC`, viền nâu đen `#2E2118` (màu bóng: chốt theo đề xuất) | blender-scripting |
| ASSET-005 | Bát ăn (hero Bếp) | prop-bat-an.glb | ≤ 800 | Ø 0,28 × cao 0,10 | 128², 64 ô/m | bát đỏ gạch `#B9563F` sọc kem, lòng bát thức ăn nâu `#C98A5B`, viền sáng ở mép | blender-scripting |
| ASSET-006 | Bàn bếp | prop-ban-bep.glb | ≤ 400 | 1,2 × 0,7 × cao 0,75 | atlas Bếp | mặt hộp phẳng, chân trụ dày 0,10 m, thanh giằng thấp, gỗ `#C98A5B` | blender-scripting |
| ASSET-007 | Ghế đẩu | prop-ghe-dau.glb | ≤ 250 | 0,32 × 0,32 × 0,40 | atlas Bếp | 4 chân trụ dày xòe nhẹ; instancing 2 cái | blender-scripting |
| ASSET-008 | Bếp gas + bình gas | prop-bep-gas.glb | ≤ 400 | bếp 0,7 × 0,45 × 0,15; bình Ø 0,30 × 0,35 | atlas Bếp | bình đỏ gạch sọc kem, bếp hộp phẳng, nằm ở rìa | blender-scripting |
| ASSET-009 | Ấm tích | prop-am-tich.glb | ≤ 350 | Ø 0,18 × 0,22 | atlas Bếp | tròn có quai và vòi, kem/nâu; 1 trong tối đa 3 đồ kể chuyện | blender-scripting |
| ASSET-010 | Dép tổ ong | prop-dep-to-ong.glb | ≤ 200 | 0,26 × 0,10 × 0,05 | atlas Bếp | cam, đặt lệch, một chiếc nằm sấp ("dấu vết một ngày") | blender-scripting |
| ASSET-011 | Đoạn hàng rào | prop-hang-rao.glb | ≤ 150 | dài 1,0 × cao 0,9 | atlas Sân | gỗ nâu ít bão hòa, cọc dày thấp; instancing ~12 đoạn quanh `area` | blender-scripting |
| ASSET-012 | Chậu cây | prop-chau-cay.glb | ≤ 300 | chậu 0,35, tán 0,5 | atlas Sân | gốm đỏ gạch, tán khối cạnh gãy `#8CC36A` nhạt hơn cỏ; 2–3 cái | blender-scripting |

Art Bible Anchors chung: Section 3 (hero bo tròn, phụ hộp), Section 4 (cặp màu, đỏ gạch luôn kèm sọc), Section 6 (mật độ, tối đa 3 đồ kể chuyện), Section 8b. Tất cả: **Status: Needed**.

## Cảnh

### ASSET-013 — Cảnh Bếp (buổi sáng)
| Field | Value |
|---|---|
| Category | env |
| Dimensions | phòng ~4,0 × 5,0 m, cao ~2,8 m; quãng đi ≥ 4 m tới chủ |
| Polycount | vỏ ~3 500 (trần cứng ≤ 8 000); cả cảnh ≤ 25 000 |
| Format | .glb + tệp mô tả cảnh `data/scenes/kitchen.json` (vùng đi được, hộp va chạm) |
| Naming | env-bep.glb (+ env-bep-atlas.png) |
| Texture Res | atlas 1024², 1–2 atlas |

**Visual Description:** nhà phố Việt cũ; tường bạc hà `#BFE3CC`/`#A9D4BA`, sàn gạch bông kem `#E2D2B0`, gạch đỏ `#B9563F` nhấn, cửa vòm gỗ nâu, ô cửa sổ cho nắng sớm ~5200K. Tủ, quầy là khối hộp liền vỏ; chủ đứng cuối bếp.
**Art Bible Anchors:** Section 2, 3, 6, 8b. **Source skill:** blender-scripting. **Status:** Needed

### ASSET-014 — Cảnh Sân (buổi chiều)
| Field | Value |
|---|---|
| Category | env |
| Dimensions | sân ~8 × 9 m, bao `area` nhặt bóng (x 6,0..11,4; z −5,4..1,4) |
| Polycount | vỏ ~4 000 (trần cứng ≤ 8 000) |
| Format | .glb + tệp mô tả cảnh `data/scenes/yard.json` |
| Naming | env-san.glb (+ env-san-atlas.png) |
| Texture Res | atlas 1024² |

**Visual Description:** cỏ `#8CC36A`, vài ô gạch bông, thềm bậc và tường sau nhà có mái ngói âm dương, trời `#CFE8F5`, nắng vàng thấp `#F7D9A8`; gần như trống để bóng là vật duy nhất tròn và nổi.
**Art Bible Anchors:** Section 1, 2, 3, 6, 8b. **Source skill:** blender-scripting. **Status:** Needed

### Cảnh dùng lại (chốt)
Pet Town và Phòng khách đêm **dùng lại vỏ và atlas của Bếp/Sân**, đổi bằng màu đèn hướng, ambient và tint (đêm = ánh ngày pha xanh): `#26314F`, `#1F2944`, `#2D2433`, góc khuất `#1E2740`; giữ một điểm ấm `#F7D9A8`; UI không nhuộm. Không dựng atlas đêm riêng.

## Ngân sách ước lượng (chưa đo)
Bếp ~11 750 tam giác (47% của 25 000), Sân ~12 490 (50%), Phòng khách đêm ~11 750–14 250. Draw call ~15–20 so với trần 100. Bộ nhớ ~10–20 MB so với 128 MB.

## Thứ tự làm (đường găng)
1. ASSET-001 Chanh Vàng + rig chung. 2. ASSET-013 Bếp + ASSET-005 bát. 3. ASSET-002 chủ nhà. 4. ASSET-003 tên trộm (tint đêm vỏ Bếp). 5. props Bếp 006–010. 6. ASSET-014 Sân + 004 bóng. 7. props Sân 011–012.

## Quyết định đã chốt (autonomous, 2026-12-11)
- Tên tệp kebab-case có tiền tố; art bible 8a (snake_case) coi là lỗi thời cho tên tệp.
- Màu bóng kem + viền nâu đen như đề xuất. Lông Chanh Vàng giữ `#FFD166`, phân biệt với trạng thái "đang chọn" bằng viền `#E0703A` và dấu tick (đúng Section 4).
- Giống Bánh Bao hoãn tới sau MVP. Tên clip animation làm sau khi rig ASSET-001 chạy.

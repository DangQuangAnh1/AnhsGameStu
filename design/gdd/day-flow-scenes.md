# Day Flow & Scenes

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 4 (Vui, ngắn, đọc được), Pillar 1
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, level-designer, systems-designer not consulted — Lean mode. Review manually before production.

## Summary

Hệ thống điều khiển một ngày: Title → Chọn Boss → bốn buổi (Sáng Bếp, Trưa Pet Town, Chiều Sân, Tối Phòng khách) → Kết cục → Bộ sưu tập. Nó chuyển cảnh, quản lý màu theo buổi và giữ cho một ngày vừa trong 8–12 phút.

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `World & Asset Loading`

## Overview

Day Flow là máy trạng thái của cả game. Mỗi buổi là một cảnh với một mục tiêu đi tới ("Bụng réo rồi: đi lại gần chủ ở cuối bếp"), một nhân vật cần lại gần để mở tình huống, và một màu chủ riêng. Hệ thống quyết định thứ tự, khi nào chuyển cảnh, khi nào đưa người chơi sang tình huống, và lưu kết quả từng buổi (lựa chọn và điểm) cho Ending & Collection. Một ngày phải ngắn: chọn lựa chọn xong là sang buổi sau.

## Detailed Design

### Core Rules

1. **Thứ tự cố định** gồm bốn buổi:

| # | id | Buổi · Nơi | Loại | Mục tiêu | Nhân vật | Màu chủ |
|---|---|---|---|---|---|---|
| 1 | `bep` | Sáng · Bếp | choice | Bụng réo rồi: đi lại gần chủ ở cuối bếp | Chủ | bạc hà `#BFE3CC` |
| 2 | `cua-hang` | Trưa · Pet Town | choice | Đến quầy tiệm Pet Town | Ông chủ tiệm | kem `#FDF1DD` |
| 3 | `san` | Chiều · Sân | fetch | Ra sân sau, lại gần chủ để chơi nhặt bóng | Chủ | trời `#CFE8F5` + cỏ `#8CC36A` |
| 4 | `phong-khach` | Tối · Phòng khách | choice | Có tiếng động: lại gần tên trộm | Tên trộm | xanh đêm `#26314F` |

2. Màn hình ngoài ngày: Title (tên game, tagline "Một ngày làm Boss"), Chọn Boss, Kết cục, Bộ sưu tập.
3. Mỗi cảnh bắt đầu bằng **dòng mục tiêu** (thẻ nhỏ ở mép trên, 4 giây rồi thu lại) và chip "Sáng · Bếp · 1/4".
4. Khi `enteredInteractZone(npc)` phát ra và cảnh chưa có kết quả, Day Flow chuyển sang Situation & Choice (hoặc Ball Fetch ở cảnh 3).
5. Khi một buổi có kết quả (lựa chọn đã chọn hoặc ván nhặt bóng xong) và chủ phản ứng xong, Day Flow chờ `SCENE_END_DELAY_S = 1,5 s` rồi chuyển cảnh kế; cảnh 4 chuyển sang Kết cục.
6. **Giới hạn thời gian tìm nhân vật**: nếu người chơi chưa vào vùng kích hoạt sau `FIND_HINT_AFTER_S = 40 s`, hiện mũi tên chỉ hướng sáng (không có thất bại); sau `AUTO_LEAD_AFTER_S = 90 s` nhân vật tự bước tới gần chó.
7. Dữ liệu ngày (`data/story.json`): tên cảnh, mục tiêu, vị trí NPC, câu hỏi, lựa chọn, thoại; vị trí vật thể nằm ở tệp mô tả cảnh (World & Asset Loading).
8. Ngày mới chỉ bắt đầu từ màn Kết cục ("Ngày mới" giữ Boss, "Đổi Boss" về màn chọn).

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| Title | Mở game | Bấm Bắt đầu |
| BossSelect | Bắt đầu / Đổi Boss | Xác nhận Boss |
| SceneIntro | Cảnh sẵn sàng | Hết 4 s hoặc người chơi đi |
| Explore | Sau intro | `enteredInteractZone` |
| Situation | Vào vùng, cảnh loại choice | Chọn xong + chủ phản ứng xong |
| Fetch | Vào vùng, cảnh loại fetch | Ván 60 s kết thúc + chủ phản ứng xong |
| SceneEnd | Có kết quả | Hết `SCENE_END_DELAY_S` |
| Ending | Sau cảnh 4 | Ngày mới / Đổi Boss / Bộ sưu tập |
| Collection | Từ Ending hoặc Title | Quay lại |

Chuyển cảnh: Explore → Situation/Fetch → SceneEnd → SceneIntro (cảnh kế). Không có đường quay lại cảnh cũ.

### Interactions with Other Systems

- **World & Asset Loading**: `loadScene`, `preloadScene` (cảnh kế được preload khi vào Situation), nhận `sceneReady`.
- **Dog Controller**: nhận `enteredInteractZone`; gọi khóa/mở điều khiển.
- **Situation & Choice / Ball Fetch**: giao quyền khi vào vùng; nhận kết quả buổi (`choiceIndex` + `points`).
- **Ending & Collection**: gửi mảng kết quả 4 buổi khi ngày kết thúc.
- **UI Screens & HUD**: chip buổi, dòng mục tiêu, màn Title/Chọn Boss.
- **Boss Traits**: điều chỉnh theo cảnh.
- **Pet Town Shop**: cảnh 2 có kệ hàng.

## Formulas

**Độ dài một ngày (mục tiêu thiết kế)**

`dayLength = Σ sceneTime` với `sceneTime = walkTime + situationTime + reactionTime + SCENE_END_DELAY_S`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| walkTime | float (s) | 15–60 | calculated (khoảng cách / tốc độ) | Thời gian đi tới NPC |
| situationTime | float (s) | 5–20 | calculated | Đọc + chọn |
| reactionTime | float (s) | 3–8 | data file | Thoại và dáng của chủ |
| SCENE_END_DELAY_S | float | 0,5–3 | data file | 1,5 |

**Output Range:** 8–12 phút cho cả ngày (cảnh Sân chiếm 60 s cộng phần đi và phản ứng); dưới 8 phút là ổn (Pillar 4: rút ngắn).
**Example:** Bếp: đi 20 s + chọn 10 s + phản ứng 5 s + 1,5 s ≈ 37 s; Pet Town ≈ 45 s; Sân ≈ 60 + 25 + 6 = 91 s; Tối ≈ 45 s; cộng Title + Chọn Boss + Kết cục (~90 s) ≈ 5–6 phút cho người chơi thẳng, đến 8–12 phút khi khám phá.

**Khoảng cách tối đa tới NPC (thiết kế cảnh)**

`maxWalkDistance = walkTimeTarget × BASE_WALK_SPEED × boss.speedMultiplier` với Bánh Bao (chậm nhất) `walkTimeTarget = 30 s` ⇒ `30 × 1,6 × 0,7 = 33,6 m`; mỗi cảnh đặt NPC cách điểm xuất phát tối đa 25 m.

## Edge Cases

- **Nếu người chơi vào vùng NPC trước khi dòng mục tiêu hiện xong**: tình huống bắt đầu ngay, dòng mục tiêu ẩn.
- **Nếu người chơi rời vùng khi Situation đang mở**: không rời được; Situation khóa chó trong vùng (Locked).
- **Nếu tải cảnh kế chưa xong khi SceneEnd hết giờ**: giữ màn tải, không bỏ qua.
- **Nếu người chơi đóng trang giữa ngày**: ngày mất (bản đầu không lưu giữa ngày); mở lại về Title. Bộ sưu tập kết cục thì giữ (Save).
- **Nếu hai sự kiện vào vùng đến cùng khung**: ưu tiên NPC của cảnh hiện tại (mỗi cảnh chỉ có một NPC tình huống).
- **Nếu cảnh Sân kết thúc khi chủ chưa nhận bóng cuối**: tính điểm theo số bóng đã mang về; bóng đang ngậm bị bỏ.
- **Nếu người chơi bấm "Ngày mới" liên tục**: chỉ nhận lệnh đầu, bỏ qua các lệnh sau trong 1 s.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| World & Asset Loading | này ↔ | Hard | `loadScene`, `preloadScene`, `sceneReady` |
| Dog Controller & XR Input | Controller → này | Hard | `enteredInteractZone` |
| Boss Traits | Boss Traits → này | Soft | điều chỉnh theo cảnh |
| Situation & Choice | này → | Hard | bắt đầu tình huống; nhận kết quả |
| Ball Fetch Mini-game | này → | Hard | bắt đầu ván; nhận kết quả |
| Ending & Collection | này → | Hard | mảng kết quả bốn buổi |
| UI Screens & HUD | này → | Hard | chip, mục tiêu, màn Title/Chọn Boss |
| Pet Town Shop | này → | Soft | cảnh 2 có kệ |
| Audio | này → Audio | Soft | nốt chuyển buổi, nền theo cảnh |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| SCENE_END_DELAY_S | 1,5 | 0,5–3 | Nhịp chuyển cảnh |
| FIND_HINT_AFTER_S | 40 | 15–90 | Mức hỗ trợ tìm NPC |
| AUTO_LEAD_AFTER_S | 90 | 45–180 | Không để kẹt |
| Số buổi trong ngày | 4 | cố định | Cấu trúc game |

## Visual/Audio Requirements

- Màu chủ từng buổi theo art bible Section 2 và 4; chuyển cảnh bằng mờ sang kem 0,4 s (không nháy sáng).
- Chuyển buổi có một nốt nhạc ngắn khác nhau theo buổi (sáng: sáng; tối: chùng); không nhạc nền liên tục bắt buộc ở bản đầu.

## Game Feel

- Chuyển cảnh không quá 3 s (Pillar 4).
- Không có thất bại: luôn có đường đi tiếp (gợi ý, rồi NPC tự đến).

## UI Requirements

Chip "Sáng · Bếp · 1/4" (viên thuốc, cố định mép trên thẻ), dòng mục tiêu (thẻ kem nhỏ, chữ Be Vietnam Pro), mũi tên chỉ hướng sáng `#FFD166`. Theo art bible Section 7.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| `enteredInteractZone` | dog-controller-xr-input.md | `INTERACT_RADIUS` 1,6 m |
| `loadScene` | world-asset-loading.md | Mục tiêu tải 3 s |
| Điều chỉnh theo cảnh | boss-traits.md | Cảnh giác, mùi |
| Kết quả bốn buổi | ending-collection.md | Điểm 0–3 mỗi buổi |
| Màu chủ buổi | art-bible.md Section 2, 4 | Bảng mood |

## Acceptance Criteria

- **GIVEN** một ngày bắt đầu, **WHEN** người chơi hoàn thành mọi buổi, **THEN** thứ tự cảnh luôn là Bếp → Pet Town → Sân → Phòng khách rồi Kết cục.
- **GIVEN** chó vào vùng NPC cảnh Bếp, **WHEN** `enteredInteractZone` phát, **THEN** Situation mở trong ≤ 0,5 s và chó bị khóa di chuyển.
- **GIVEN** chưa vào vùng sau 40 s, **WHEN** hết ngưỡng, **THEN** hiện mũi tên chỉ hướng; sau 90 s NPC tự bước tới trong tầm chó.
- **GIVEN** có kết quả cảnh, **WHEN** chủ phản ứng xong, **THEN** sau 1,5 s ± 0,1 s chuyển cảnh kế.
- **GIVEN** cảnh Tối xong, **WHEN** Day Flow gửi kết quả, **THEN** Ending nhận đúng mảng bốn kết quả theo thứ tự cảnh.
- **GIVEN** đang trong Situation, **WHEN** người chơi đẩy cần, **THEN** chó không rời vùng.
- Một ngày chơi thẳng (không khám phá, Chanh Vàng) hoàn thành trong ≤ 8 phút (đo thực tế).

## Open Questions

- Có nên lưu giữa ngày cho Quest (phiên dài, bị thoát)? Bản đầu không lưu.
- Nhạc nền: bản đầu chỉ có nốt chuyển cảnh; xem Audio.

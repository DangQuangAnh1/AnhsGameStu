# UI Screens & HUD

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 4 (Vui, ngắn, đọc được)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, ux-designer, ui-programmer, art-director, technical-artist not consulted — Lean mode. Review manually before production.

## Summary

Tất cả thẻ giao diện của game: Title, Chọn Boss, thẻ tình huống, thẻ lời chủ, HUD nhặt bóng, polaroid kết cục, bộ sưu tập và menu tạm dừng. Mọi thẻ là giấy kem trong thế giới 3D, đọc được ở 2 m trong kính và chơi được hoàn toàn bằng tay cầm.

> **Quick reference** — Layer: `Presentation` · Priority: `MVP` · Key deps: `Dog Controller & XR Input, Situation & Choice, Ending & Collection`

## Overview

UI Screens & HUD vẽ giao diện bằng canvas texture gắn lên các tấm phẳng trong thế giới (world-anchored), đặt cách mắt 1,5–2 m, hơi nghiêng về phía người chơi; không có thẻ dính vào đầu (head-locked). Thẻ tuân theo art bible: nền kem `#FFF8EC`, viền nâu `#8B5A3C` 4 px, bo tròn, chip hình viên thuốc, bốn nút lựa chọn xếp bốn cột. Trên máy tính, cùng một giao diện hiển thị trên màn hình bằng cùng canvas. Hệ thống không chứa logic game: nhận dữ liệu từ các hệ thống khác và trả sự kiện chọn lại.

## Detailed Design

### Core Rules

1. **Danh sách màn hình/thẻ**:

| Thẻ | Nội dung | Nguồn dữ liệu |
|---|---|---|
| Title | "Paw-spective", "Một ngày làm Boss", tagline, nút Bắt đầu / Bộ sưu tập | Day Flow, `data/story.json` |
| Chọn Boss | Ba bục tròn, tên, giống, ba thẻ đặc điểm, câu đặc điểm, nút Chọn | Boss Traits |
| Mục tiêu | Dòng một câu + mũi tên chỉ hướng | Day Flow |
| Tình huống | Chip buổi, câu hỏi, lời mở đầu NPC, bốn nút | Situation & Choice |
| Lời chủ | Nhãn người nói, câu thoại, pose, thanh thân thiết | Owner Reaction |
| Kết cục buổi | Tiêu đề + đoạn theo Boss | Owner Reaction |
| HUD nhặt bóng | Điểm, Còn lại m:ss, Liên tiếp xN | Ball Fetch |
| Polaroid kết cục | Hình, tiêu đề, đoạn, điểm, tem bậc, 3 nút | Ending & Collection |
| Bộ sưu tập | Lưới 13 ô, bộ đếm n/13 | Ending & Collection |
| Tạm dừng / Cài đặt | Tiếp tục, phụ đề, cỡ chữ, xoay, vignette, thoát | Save, Settings & Comfort |

2. **Kích thước và đọc được**: chữ thân bài ≥ **1,5°** chiều cao chữ hoa ở 2 m; tiêu đề ≥ 2,5°; nút lựa chọn rộng ≥ 8° ở 2 m, cách nhau ≥ 2° (mục tiêu ban đầu, xác nhận trên Quest).
3. **Typography**: Baloo 2 (800 tiêu đề, 600 nút/số) và Be Vietnam Pro (500 lời thoại, 400 chú thích), theo art bible Section 7.
4. **Nút lựa chọn bốn cột đều nhau ở đáy tầm nhìn**; trạng thái: thường / trỏ vào / nhấn (lún 4 px) / đã chọn (vàng `#FFD166`, viền `#E0703A`, bóng cứng `#C4561F`, tick, phóng 1,05) / khóa (be `#EADBC3`, ổ khóa).
5. **Không dựa vào màu đơn lẻ**: mọi trạng thái có thêm tick, biểu tượng, vòng chỉ báo hoặc âm thanh (art bible Section 4).
6. **Không có HUD dính vào đầu**; HUD nhặt bóng là hai thẻ nhỏ ở mép trái/phải khung nhìn, neo vào thế giới theo hướng nhìn mặc định.
7. **Chuyển động**: xuất hiện nảy vượt ~8% trong 120–180 ms; nút lún khi nhấn; có thể tắt (giảm chuyển động).
8. **Phụ đề luôn có** cho mọi câu thoại chủ; cỡ chữ phóng 100/125/150%.
9. **Chữ trên đỏ gạch** chỉ khi chữ lớn (≥ 2,5°); chữ nhỏ luôn trên kem.
10. **Mic** (tùy chọn) hiện thành một nút micro nhỏ trên thẻ tình huống; không bắt buộc.

### States and Transitions

Mỗi thẻ có ba trạng thái hiển thị: `Hidden → Entering (nảy 150 ms) → Visible → Exiting (mờ + thu 100 ms) → Hidden`. Chỉ một thẻ "chính" hiện cùng lúc (Tình huống hoặc Kết cục hoặc Chọn Boss…) cộng chip buổi và HUD phụ.

### Interactions with Other Systems

- **Dog Controller & XR Input** → UI: tia trỏ và xác nhận; UI → Controller: yêu cầu khóa/mở trỏ.
- **Situation & Choice / Ball Fetch / Owner Reaction / Ending & Collection / Boss Traits / Day Flow**: cấp dữ liệu hiển thị; UI trả sự kiện chọn (`onChoice(i)`, `onNewDay`, `onChangeBoss`, `onOpenCollection`).
- **Save, Settings & Comfort** → UI: cỡ chữ, phụ đề, giảm chuyển động.
- **World & Asset Loading** → UI: điểm neo thẻ trong cảnh.

## Formulas

**Kích thước thẻ theo khoảng cách (góc nhìn)**

`heightWorld(m) = 2 × distance × tan(angle / 2)`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| distance | float (m) | 1,5–2,5 | data file | Khoảng cách thẻ tới mắt (mặc định 2,0) |
| angle | float (độ) | 1,5–10 | data file | Góc nhìn yêu cầu |

**Output Range:** ở 2 m: chữ thân 1,5° ⇒ 5,2 cm; tiêu đề 2,5° ⇒ 8,7 cm; nút 8° ⇒ 28 cm.
**Example:** thẻ tình huống ở 2 m, chữ câu hỏi cao 8,7 cm; nếu phóng chữ 150% ⇒ 13 cm.

## Edge Cases

- **Nếu hai thẻ chính định hiện cùng lúc**: thẻ có độ ưu tiên cao hơn hiện trước (Kết cục > Tình huống > Mục tiêu); thẻ còn lại xếp hàng.
- **Nếu chữ dài hơn khung (tên, thoại tiếng Việt)**: giảm cỡ xuống tối thiểu 1,5° rồi cuộn/chia trang; không bao giờ cắt chữ.
- **Nếu phông chưa tải**: dùng phông hệ thống sans-serif tạm, thay khi phông tải xong; không chặn giao diện.
- **Nếu tia trỏ không giao với thẻ**: không có phản hồi; phím 1–4 vẫn chọn được.
- **Nếu người chơi phóng chữ 150% làm tràn nút**: nút lớn lên theo, vùng nút kéo dài chiều dọc, không thu hẹp chữ.
- **Nếu chế độ giảm chuyển động bật**: bỏ nảy, chỉ hiện/ẩn ngay.
- **Nếu bốn nhãn lựa chọn dài**: mỗi nhãn tối đa hai dòng; nhãn dài hơn bị yêu cầu rút ở dữ liệu (kiểm bằng test độ dài).
- **Nếu canvas texture vượt kích thước tối đa**: giảm xuống 1024 px chiều rộng, không đổi bố cục.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Dog Controller & XR Input | này ← | Hard | trỏ, xác nhận |
| Situation & Choice | này ← | Hard | thẻ tình huống |
| Ending & Collection | này ← | Hard | polaroid, bộ sưu tập |
| Day Flow & Scenes | này ← | Hard | Title, Chọn Boss, chip, mục tiêu |
| Owner Reaction | này ← | Hard | thẻ lời chủ |
| Ball Fetch Mini-game | này ← | Soft | HUD |
| Boss Traits | này ← | Hard | thẻ Boss |
| Save, Settings & Comfort | này ← | Soft | tuỳ chọn hiển thị |
| World & Asset Loading | này ← | Soft | điểm neo |
| Audio | này → Audio | Soft | âm giao diện |
| Pet Town Shop | này ← | Soft | thẻ thông tin sản phẩm |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| CARD_DISTANCE_M | 2,0 | 1,5–2,5 | Cỡ chữ thực |
| BODY_TEXT_DEG | 1,5 | 1,2–2,5 | Đọc được |
| TITLE_TEXT_DEG | 2,5 | 2–4 | Phân cấp |
| BUTTON_DEG | 8 | 6–12 | Dễ trỏ |
| TEXT_SCALE | 100% | 100/125/150 | Hỗ trợ tiếp cận |
| POP_OVERSHOOT | 8% | 0–15% | Cảm giác |

## Visual/Audio Requirements

- Mọi màu, viền, bo, phông theo art bible Section 4 và 7; icon phẳng nét dày 4 px `#2E2118` với bóng cứng lệch `#C4561F`.
- Tem bậc (sao / tròn / X) kiểu đóng dấu; polaroid nghiêng nhẹ.
- Âm: "tách" trỏ vào nút, "ting" xác nhận; thẻ xuất hiện không có âm riêng ngoài nốt nhẹ.
- 📌 **Asset Spec** — Visual/Audio đã định nghĩa; chạy `/asset-spec system:ui-screens-hud` để ra mô tả tài sản.

## Game Feel

- Phản hồi trỏ trong ≤ 1 khung; xác nhận → nút lún tức thì, kết quả thấy ngay.
- Thẻ không bao giờ che người chủ hay NPC đang nói.
- Không nhấp nháy.

## UI Requirements

Hệ thống này chính là UI. 📌 **UX Flag — UI Screens & HUD**: ở giai đoạn Pre-Production, chạy `/ux-design` để tạo spec cho từng màn hình/HUD (Title, Chọn Boss, Tình huống, HUD nhặt bóng, Kết cục, Bộ sưu tập, Cài đặt) trước khi viết epic; story cần dẫn `design/ux/[screen].md`.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| Palette, phông, kích thước chữ | art-bible.md Section 4, 7 | `#FFF8EC`, Baloo 2, ≥ 1,5° |
| `onChoice(i)` | situation-choice.md | bốn nút |
| Thẻ lời chủ, thanh thân thiết | owner-reaction.md | công thức affinity |
| Polaroid, lưới | ending-collection.md | 13 ô |
| HUD Điểm / Còn lại / Liên tiếp | ball-fetch-minigame.md | định dạng m:ss, xN |
| Tuỳ chọn hiển thị | save-settings-comfort.md | cỡ chữ, phụ đề, giảm chuyển động |

## Acceptance Criteria

- **GIVEN** thẻ tình huống ở 2 m, **WHEN** đo chiều cao chữ thân, **THEN** ≥ 5,2 cm (1,5°); tiêu đề ≥ 8,7 cm.
- **GIVEN** bốn nút lựa chọn, **WHEN** đo, **THEN** mỗi nút rộng ≥ 28 cm ở 2 m, khoảng cách ≥ 7 cm.
- **GIVEN** mọi trạng thái nút, **WHEN** kiểm tra, **THEN** trạng thái "đã chọn" có tick và phóng 1,05, không chỉ đổi màu.
- **GIVEN** bật phụ đề 150%, **WHEN** hiện thẻ lời chủ, **THEN** không cắt chữ, không chồng lên nút.
- **GIVEN** giảm chuyển động bật, **WHEN** thẻ xuất hiện, **THEN** không có nảy (hiện tức thì).
- **GIVEN** chạy trên máy tính không có WebXR, **WHEN** mở game, **THEN** cùng thẻ hiển thị và chọn được bằng chuột và phím 1–4.
- **GIVEN** phông Baloo 2 chưa tải, **WHEN** vẽ thẻ, **THEN** dùng phông hệ thống, chữ vẫn đọc được, không lỗi.
- **GIVEN** mọi chữ trong dữ liệu, **WHEN** chạy test, **THEN** không có nhãn lựa chọn nào dài hơn hai dòng ở cỡ chữ thân.
- Hiệu năng (cần đo trên Quest): vẽ canvas thẻ không làm khung hình vượt 13,9 ms; chỉ vẽ lại khi nội dung đổi.

## Open Questions

- Con số 1,5° / 8° chưa có nguồn trong repo; xác nhận trên Quest thật.
- Canvas texture hay DOM overlay cho máy tính? Chốt ở ADR kiến trúc UI.

# Boss Traits

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 2 (Cơ thể quyết định luật)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, systems-designer not consulted — Lean mode. Review manually before production.

## Summary

Hệ thống định nghĩa ba Boss (Chanh Vàng, Thầy Đồ, Bánh Bao): tính cách, đặc điểm sinh học và các tham số số làm đổi luật chơi. Cùng một lựa chọn, ba Boss cho phản ứng và kết cục khác nhau vì chủ đọc hồ sơ này. Đây là nơi Pillar 2 được thực thi.

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `Dog Controller & XR Input`

## Overview

Mỗi Boss là một bản ghi dữ liệu: tên, giống, tính cách, thẻ đặc điểm, câu mô tả đặc điểm ("perk"), hệ số tốc độ, giây cộng thêm mỗi lượt nhặt bóng, màu, và hồ sơ tính cách cho chủ. Các hệ thống khác đọc bản ghi này, không hệ thống nào tự quyết khác biệt giữa các Boss. Người chơi chọn một Boss ở màn chọn và giữ nó cho cả ngày. Design test của Pillar 2: một cơ chế mà cả ba Boss chơi y hệt nhau bị trả lại để gắn vào một đặc điểm riêng.

## Detailed Design

### Core Rules

1. Có đúng ba Boss trong bản phát hành: `chanh-vang`, `thay-do`, `banh-bao`.
2. Mỗi Boss có các trường sau (nguồn dữ liệu: `data/story.json` → `bosses`):

| Boss | Giống | Tính cách | Thẻ đặc điểm | Đặc điểm luật (perk) | `speedMultiplier` | `bonusSeconds` | Màu / tint |
|---|---|---|---|---|---|---|---|
| Chanh Vàng | Bull Terrier | tăng động, điệu đà, mê được khen | Năng lượng cao, Hay đuổi đuôi, Bướng, Da mỏng | Chạy nhanh hơn, nhưng không đứng yên được lâu | 1,3 | 0 | `#FFD166` / `#FFE9A8` |
| Thầy Đồ | Xoloitzcuintli | điềm đạm, nghiêm khắc, hay phán xét | Dễ cháy nắng, Sợ lạnh, Cảnh giác, Giữ nhà giỏi | Cảnh giác cao, giữ nhà giỏi | 1,0 | 0 | `#A2A3AA` / `#E4E5EA` |
| Bánh Bao | chưa chốt (chó béo da nhăn) | ham ăn, lười, tỉnh bơ | Mũi rất thính, Chậm, Hay kẹt khe cửa | Chậm hơn, nhưng mỗi lượt nhặt bóng được thêm 1 giây | 0,7 | 1 | `#E9C9A4` / `#F6E0C8` |

3. **Luật riêng "đứng yên" của Chanh Vàng**: nếu đứng yên liên tục quá `FIDGET_AFTER_S = 4 s` (không có tín hiệu cần analog), chó bắt đầu đuổi đuôi (hoạt ảnh) trong 1,5 s; trong thời gian đó vẫn điều khiển được, chỉ có hiệu ứng nhìn.
4. **Luật riêng "cảnh giác" của Thầy Đồ**: ở cảnh Tối, vùng kích hoạt tên trộm rộng thêm `GUARD_RADIUS_BONUS = 0,6 m` (chó phát hiện từ xa hơn); ở cảnh Bếp buổi sáng có phụ đề "nhăn mũi vì lạnh" (chỉ nội dung chủ nói, không đổi điểm).
5. **Luật riêng "mũi thính" của Bánh Bao**: ở cảnh Bếp, ký hiệu mùi thức ăn hiện trong tầm `SCENT_RADIUS = 4 m`; và cảnh có khe cửa hẹp, Bánh Bao có thể kẹt (xem Edge Cases) nhưng không phạt điểm.
6. Hồ sơ tính cách cho chủ (Owner Reaction và AI Owner Service đọc): chuỗi `trait` và các thẻ ở bảng trên. Hệ thống khác không được tự thêm đặc điểm; muốn thêm đặc điểm phải sửa bản ghi này.
7. Boss được chọn ở màn Chọn Boss; không đổi giữa ngày; "Đổi Boss" chỉ có ở màn kết cục (bắt đầu ngày mới).

### States and Transitions

| State | Mô tả | Vào bằng | Thoát bằng |
|---|---|---|---|
| Unselected | Chưa chọn | Mở game | Chọn Boss |
| Selected(id) | Boss hiện tại cho cả ngày | Xác nhận ở màn chọn | Kết thúc ngày |

### Interactions with Other Systems

- **Boss Traits** → Dog Controller: `speedMultiplier`; → Ball Fetch: `bonusSeconds`, `speedMultiplier`.
- **Boss Traits** → Owner Reaction / AI Owner Service: hồ sơ tính cách (`trait`, thẻ).
- **Boss Traits** → Day Flow: các điều chỉnh theo cảnh (bán kính vùng, ký hiệu mùi).
- **Boss Traits** → Ending & Collection: id Boss để chọn kết cục.
- **Boss Traits** → UI Screens: tên, giống, thẻ, màu cho thẻ chọn Boss.

## Formulas

**Thời gian nhặt bóng hiệu dụng**

`effectiveSeconds(t) = baseSeconds + bonusSeconds × ballsBroughtBack(t)`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| baseSeconds | int | 30–120 | data file (Ball Fetch) | 60 |
| bonusSeconds | int | 0–3 | data file (Boss) | 0 / 0 / 1 |
| ballsBroughtBack | int | 0–40 | calculated | Số bóng đã mang về đến lúc t |

**Output Range:** 60 đến 60 + 40 = 100 giây cho Bánh Bao nếu mang 40 bóng (không xảy ra thực tế); 60 giây cố định cho hai Boss còn lại.
**Example:** Bánh Bao mang về 5 bóng: `60 + 1 × 5 = 65 s`.

**Độ chênh Boss (kiểm tra thiết kế)**

`differentiation = |speed(a) − speed(b)| ≥ 0,3` cho mọi cặp Boss; cặp nhỏ nhất hiện tại: Chanh Vàng–Thầy Đồ = 0,3.

## Edge Cases

- **Nếu Bánh Bao kẹt khe cửa**: mỗi Boss có `bodyRadius` (Chanh Vàng 0,25 m, Thầy Đồ 0,25 m, Bánh Bao 0,30 m) và cần khe ≥ `2 × bodyRadius` để lọt (0,50 / 0,50 / 0,60 m). Khe 0,50–0,59 m: Chanh Vàng và Thầy Đồ lọt, Bánh Bao kẹt, hiện dòng thoại hài "kẹt rồi", đẩy ra 0,2 m trong 1 s, không phạt điểm. Khe < 0,50 m là tường với cả ba Boss. Đường bắt buộc của mọi cảnh phải có khe ≥ 0,60 m (không ai kẹt).
- **Nếu người chơi đổi Boss giữa ngày bằng cách mở lại trang**: coi như ngày mới, mất tiến trình ngày (không lưu giữa ngày ở bản đầu).
- **Nếu dữ liệu một Boss thiếu trường bắt buộc**: dùng giá trị mặc định (`speedMultiplier 1,0`, `bonusSeconds 0`) và ghi cảnh báo; không chặn game.
- **Nếu hai Boss có cùng `speedMultiplier` sau khi chỉnh dữ liệu**: kiểm tra thiết kế (Formulas) báo lỗi ở bước test, vì vi phạm Pillar 2.
- **Nếu Chanh Vàng đang trong hoạt ảnh đuổi đuôi khi vào vùng kích hoạt**: hoạt ảnh bị ngắt ngay, tình huống bắt đầu.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Dog Controller & XR Input | này → Controller | Hard | `speedMultiplier` |
| Ball Fetch Mini-game | này → Ball Fetch | Hard | `bonusSeconds`, `speedMultiplier` |
| Owner Reaction | này → Owner Reaction | Hard | hồ sơ tính cách |
| AI Owner Service | này → AI | Hard | hồ sơ tính cách |
| Day Flow & Scenes | này → Day Flow | Soft | điều chỉnh theo cảnh |
| Ending & Collection | này → Ending | Hard | id Boss |
| UI Screens & HUD | này → UI | Hard | tên, thẻ, màu |
| Situation & Choice | này → Situation | Hard | id Boss chọn kết cục buổi |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| speedMultiplier (mỗi Boss) | 1,3 / 1,0 / 0,7 | 0,5–1,5 | Nhịp đi, khác biệt Boss |
| bonusSeconds | 0 / 0 / 1 | 0–3 | Độ khó nhặt bóng |
| FIDGET_AFTER_S | 4 s | 2–8 | Mức "tăng động" của Chanh Vàng |
| GUARD_RADIUS_BONUS | 0,6 m | 0–1,5 | Sức mạnh "cảnh giác" |
| SCENT_RADIUS | 4 m | 2–8 | Mũi thính |
| bodyRadius | 0,25 / 0,25 / 0,30 m | 0,2–0,35 | Khe lọt được, Bánh Bao hay kẹt |

## Visual/Audio Requirements

- Hình gốc từng Boss theo art bible Section 3 (chữ nhật / tam giác / tròn), màu theo bảng trên.
- Tiếng thở/vẫy đuôi riêng cho từng Boss (Chanh Vàng nhanh, Thầy Đồ nhẹ, Bánh Bao nặng).
- Đuổi đuôi của Chanh Vàng: hoạt ảnh xoay tròn 1,5 s, tiếng "gừ gừ" vui.

## Game Feel

- Khác biệt tốc độ phải cảm nhận được trong 5 giây đầu đi bộ (chênh ≥ 0,3).
- Bánh Bao chậm nhưng không bực: có thêm 1 s mỗi bóng làm "chậm mà có lợi".

## UI Requirements

Thẻ chọn Boss hiện tên, giống, ba thẻ đặc điểm và một dòng đặc điểm luật; nền thẻ theo `tint`. Theo art bible Section 7.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| `speedMultiplier` | dog-controller-xr-input.md | Nhân vào `BASE_WALK_SPEED` |
| `bonusSeconds`, `baseSeconds` | ball-fetch-minigame.md | Công thức thời gian hiệu dụng |
| Hồ sơ tính cách | owner-reaction.md, ai-owner-service.md | `trait` + thẻ |
| Hình gốc / màu Boss | art-bible.md Section 3, 4 | Chữ nhật / tam giác / tròn |

## Acceptance Criteria

- **GIVEN** từng Boss được chọn, **WHEN** đọc `speedMultiplier`, **THEN** bằng 1,3 / 1,0 / 0,7 đúng thứ tự Chanh Vàng / Thầy Đồ / Bánh Bao.
- **GIVEN** Bánh Bao mang về 5 bóng, **WHEN** tính thời gian hiệu dụng, **THEN** bằng 65 s; Chanh Vàng và Thầy Đồ luôn 60 s.
- **GIVEN** Chanh Vàng đứng yên 4 s, **WHEN** hết ngưỡng, **THEN** hoạt ảnh đuổi đuôi chạy 1,5 s và người chơi vẫn điều khiển được.
- **GIVEN** Thầy Đồ ở cảnh Tối, **WHEN** đến cách tên trộm 2,2 m, **THEN** `enteredInteractZone` phát (1,6 + 0,6 m); Chanh Vàng ở 2,2 m thì không.
- **GIVEN** bản ghi dữ liệu của ba Boss, **WHEN** chạy test, **THEN** mọi cặp Boss có chênh `speedMultiplier ≥ 0,3`.
- **GIVEN** thiếu trường `speedMultiplier` của một Boss, **WHEN** nạp, **THEN** dùng 1,0 và ghi cảnh báo; game không dừng.

## Open Questions

- Giống chó chính xác của Bánh Bao (ảnh hưởng hình gốc "tròn", art bible Section 3).
- Luật riêng của Thầy Đồ ở cảnh Bếp (đang chỉ là phụ đề): có cần hiệu ứng chơi thật không? (tùy thời gian)

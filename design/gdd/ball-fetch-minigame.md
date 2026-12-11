# Ball Fetch Mini-game

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 2 (Cơ thể quyết định luật), Pillar 4 (Vui, ngắn, đọc được)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, systems-designer, art-director not consulted — Lean mode. Review manually before production.

## Summary

Buổi chiều ở sân: chủ ném bóng, chó chạy nhặt về chân chủ, lặp lại trong 60 giây; mang về càng nhiều bóng, càng liên tiếp thì điểm càng cao. Đây là phần hành động duy nhất có đồng hồ, và là nơi tốc độ và đặc điểm Boss thể hiện rõ nhất.

> **Quick reference** — Layer: `Feature` · Priority: `Vertical Slice` · Key deps: `Dog Controller & XR Input, Boss Traits, Day Flow & Scenes`

## Overview

Khi người chơi lại gần chủ ở sân sau, ván bắt đầu. Chủ ném bóng tới một điểm ngẫu nhiên (có seed) trong sân; chó chạy tới, chạm bóng để ngậm, mang về chân chủ để giao; chủ nhận, ném tiếp. Ván 60 giây (cộng thêm `bonusSeconds` mỗi bóng cho Bánh Bao). Kết quả là số bóng mang về (`ballsCaught`), quy ra 0–3 điểm cho ngày và một điểm số hiển thị trên HUD. Nhặt bóng là cảnh duy nhất chạy bằng đồng hồ; không có thất bại, chỉ có bậc điểm.

## Detailed Design

### Core Rules

1. **Thông số ván** (`data/story.json` → `scenes[san].fetch`): `seconds = 60`, `thresholds = [0, 3, 6, 10]`, `speedBoost = 1,6`, `throwSeconds = 1,1`, `pickup = 0,5 m`, `deliver = 1,0 m`, `minThrow = 2,2 m`, `maxThrow = 4,6 m`, `area` (vùng sân): `x 6,0..11,4`, `z −5,4..1,4`.
2. **Vòng chơi**: `ready` (chủ giơ bóng, chờ ≥ 0,8 s) → `flying` (bóng bay, mất `throwSeconds`) → `ground` (bóng nằm trên cỏ) → `carry` (chó ngậm) → giao (trong `deliver` mét quanh chủ) → `ready`. Hết giờ → `over`.
3. **Điểm đáp**: ngẫu nhiên có seed trong vòng `minThrow`–`maxThrow` m quanh chủ, bị cắt trong `area`, và chỉ chọn điểm chó đứng được (World & Asset Loading); thử tối đa 40 lần, nếu thất bại đáp tại `owner.x + minThrow`.
4. **Nhặt bóng**: khi chó cách bóng ≤ `pickup` m trong pha `ground`, chuyển sang `carry`.
5. **Tăng tốc**: trong pha `flying` và `ground` (đang đuổi bóng), tốc độ nhân thêm `speedBoost` (1,6); trong pha `carry` đi bình thường.
6. **Giao bóng**: ở pha `carry`, khi chó cách chủ ≤ `deliver` m, tính một bóng mang về.
7. **Chuỗi (streak)**: bóng mang về trong vòng `STREAK_GAP_S = 14 s` kể từ bóng trước thì chuỗi +1 (tối đa tính điểm ở `STREAK_CAP = 5`); quá 14 s chuỗi về 1.
8. **Điểm số ván** (hiển thị): mỗi bóng `ballScore = 10 × (1 + 0,5 × (min(streak, STREAK_CAP) − 1))`.
9. **Đặc điểm Boss**: Bánh Bao +1 s mỗi bóng mang về; hệ số tốc độ đi từ Boss Traits.
10. **Điểm cho ngày** `fetchPoints = số lớn nhất i thỏa ballsCaught ≥ thresholds[i]` ⇒ 0–3: 0–2 bóng = 0, 3–5 = 1, 6–9 = 2, ≥ 10 = 3.
11. **Phản ứng chủ** theo bậc (Owner Reaction): 0 "Mới khởi động", 1 "Chạy cho vui", 2 "Cún bắt bóng giỏi", 3 "Vua nhặt bóng" (dữ liệu `scenes[san].choices`).
12. Bóng là vật tròn hoàn hảo duy nhất, kem viền nâu đen, có bóng đổ tròn rõ dưới sàn (art bible Section 3, 4).

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| NotStarted | Cảnh Sân bắt đầu | Chó vào vùng chủ |
| Ready | Bắt đầu ván / giao xong | chờ 0,8 s |
| Flying | Chủ ném | Bóng chạm đất sau `throwSeconds` |
| Ground | Bóng chạm đất | Chó cách ≤ `pickup` |
| Carry | Nhặt | Giao hoặc hết giờ |
| Over | `left ≤ 0` | Day Flow nhận kết quả |

### Interactions with Other Systems

- **Day Flow** → này: bắt đầu ván; này → Day Flow: `SceneResult{ points = fetchPoints }`.
- **Dog Controller** → này: vị trí chó; này → Controller: pha chạy (hệ số `speedBoost`).
- **Boss Traits** → này: `bonusSeconds`.
- **World & Asset Loading** → này: vùng sân, hàm đứng được.
- **UI Screens & HUD**: HUD Điểm / Còn lại / Liên tiếp.
- **Owner Reaction**: câu phản ứng theo bậc.
- **Audio**: ném, nhặt, giao, đếm ngược.

## Formulas

**Thời gian còn lại**

`left(t) = seconds + bonusSeconds × ballsCaught − t`

**Điểm cho ngày**

`fetchPoints = max{ i | ballsCaught ≥ thresholds[i] }`

**Điểm số ván**

`ballScore(n) = 10 × (1 + 0,5 × (min(n, 5) − 1))`, `n` là chuỗi hiện tại.

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| seconds | int | 30–120 | data file | 60 |
| bonusSeconds | int | 0–3 | data file (Boss) | 0 / 0 / 1 |
| ballsCaught | int | 0–40 | calculated | Bóng đã mang về |
| thresholds | int[4] | tăng dần | data file | [0, 3, 6, 10] |
| speedBoost | float | 1,0–2,0 | data file | 1,6 khi đuổi bóng |
| STREAK_GAP_S | float | 5–30 | data file | 14 |
| STREAK_CAP | int | 2–8 | data file | 5 |

**Output Range:** `fetchPoints` 0–3; `ballScore` 10, 15, 20, 25, 30.
**Example:** 7 bóng, chuỗi 3 ở bóng thứ 7 ⇒ `fetchPoints = 2` (6 ≤ 7 < 10); bóng thứ 7 được `10×(1+0,5×2) = 20` điểm. Bánh Bao mang 7 bóng ⇒ còn lại thêm 7 s.
**Tốc độ đuổi bóng tối đa**: Chanh Vàng `1,6 × 1,3 × 1,6 = 3,33 m/s`; thời gian đi hết 4,6 m ≈ 1,4 s, ngắn hơn `throwSeconds` (1,1 s) cộng chờ — nhịp ném là nút cổ chai, không phải tốc độ chó.

## Edge Cases

- **Nếu bóng đáp ngoài chỗ chó đứng được**: thử lại điểm khác (40 lần), nếu hết thì đáp gần chủ.
- **Nếu hết giờ khi chó đang ngậm bóng**: bóng đó không tính; ván kết thúc ngay.
- **Nếu chó giao bóng đúng lúc hết giờ**: tính nếu khoảng cách ≤ `deliver` ở khung cuối cùng trước `left = 0`.
- **Nếu chó đứng chắn tại điểm đáp**: bóng nảy sang điểm kế (chọn lại), không đè lên chó.
- **Nếu người chơi bỏ đi xa chủ (> 12 m)**: chủ gọi bằng câu viết sẵn; ván vẫn chạy.
- **Nếu bóng rơi giữa chướng ngại**: chọn lại điểm đáp (xem trên).
- **Nếu Bánh Bao nhận thêm giây khiến đồng hồ vượt ban đầu**: hiển thị lên tới giá trị mới; không giới hạn trên ngoài giới hạn số bóng.
- **Nếu người chơi mang bóng nhiều lần bằng cùng một vị trí**: không giới hạn; thuộc cơ chế bình thường.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Dog Controller & XR Input | này ← | Hard | vị trí chó, pha chạy |
| Boss Traits | này ← | Hard | `bonusSeconds`, `speedMultiplier` |
| Day Flow & Scenes | này ↔ | Hard | bắt đầu ván; `SceneResult` |
| World & Asset Loading | này ← | Hard | vùng sân, đứng được |
| UI Screens & HUD | này → | Hard | HUD |
| Owner Reaction | này → | Soft | bậc phản ứng |
| Audio | này → | Soft | tiếng ném, nhặt, đếm ngược |
| Ending & Collection | này → | Hard | `points` qua `SceneResult` |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| seconds | 60 | 30–90 | Độ dài cảnh |
| thresholds | [0,3,6,10] | tăng dần | Độ khó bậc 3 điểm |
| throwSeconds | 1,1 | 0,6–2,0 | Nhịp |
| speedBoost | 1,6 | 1,0–2,0 | Cảm giác đuổi |
| minThrow / maxThrow | 2,2 / 4,6 m | 1,5–8 | Độ xa |
| STREAK_GAP_S | 14 | 5–30 | Độ dễ giữ chuỗi |

## Visual/Audio Requirements

- Sân phẳng gần như trống, trời `#CFE8F5`, cỏ `#8CC36A`, ánh nắng vàng `#F7D9A8` (art bible Section 2).
- Bóng tròn kem viền nâu đen, bóng đổ tròn; vòng chỉ báo quanh bóng ở pha `ground` (cho người khó phân biệt màu).
- Âm: "vút" khi ném, "tách" khi nhặt, "ting" tăng cao theo chuỗi khi giao, "bụp" thấp khi trượt; đếm ngược 3 giây cuối.
- Bay bóng và hiệu ứng sao +1 nảy lên khi giao.

## Game Feel

- Chó phản hồi tức thì với cần; tăng tốc 0,15 s.
- Ném mới ≤ 1,1 s sau lần giao; không có thời gian chờ chết.
- Chuỗi thấy được (HUD "Liên tiếp x3") và nghe được (cao dần).

## UI Requirements

HUD ở mép khung nhìn: Điểm, Còn lại (m:ss), Liên tiếp (xN); không che giữa tầm nhìn. Theo art bible Section 7.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| `bonusSeconds`, `speedMultiplier` | boss-traits.md | 0/0/1 giây; 1,3/1,0/0,7 |
| `SceneResult` | day-flow-scenes.md | `points = fetchPoints` |
| Bậc điểm → kết cục | ending-collection.md | tổng ngày 0–12 |
| Tốc độ đi gốc | dog-controller-xr-input.md | `BASE_WALK_SPEED` 1,6 |
| Phản hồi mù màu bóng | art-bible.md Section 4 | vòng chỉ báo + âm tăng |

## Acceptance Criteria

- **GIVEN** ván bắt đầu, **WHEN** 60 s trôi qua với Chanh Vàng không mang bóng nào, **THEN** ván kết thúc đúng lúc `left = 0`, `fetchPoints = 0`.
- **GIVEN** Bánh Bao mang 7 bóng, **WHEN** đo đồng hồ, **THEN** thời gian hiệu dụng 67 s (60 + 7).
- **GIVEN** ballsCaught lần lượt 2, 3, 5, 6, 9, 10, **WHEN** tính, **THEN** `fetchPoints` lần lượt 0, 1, 1, 2, 2, 3.
- **GIVEN** hai bóng giao cách nhau 10 s, **WHEN** tính chuỗi, **THEN** chuỗi tăng 1; cách 15 s thì về 1.
- **GIVEN** chuỗi 6, **WHEN** tính `ballScore`, **THEN** 30 (kẹp ở 5).
- **GIVEN** chó cách bóng 0,4 m ở pha `ground`, **WHEN** khung kế tiếp, **THEN** pha chuyển sang `carry`.
- **GIVEN** cùng một seed, **WHEN** chơi lại hai lần, **THEN** chuỗi điểm đáp giống hệt nhau.
- **GIVEN** hết giờ khi đang ngậm bóng, **WHEN** kết thúc, **THEN** bóng đó không được tính.
- Hiệu năng (cần đo trên Quest): cảnh Sân giữ 72 fps khi bóng bay và chó chạy.

## Open Questions

- Cân bằng ngưỡng `[0,3,6,10]` cho Chanh Vàng/Bánh Bao: cần chơi thật; có thể điều chỉnh theo Boss.
- Điểm số ván hiển thị không vào điểm ngày; có cần xếp hạng cục bộ? (Full Vision)

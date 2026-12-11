# Dog Controller & XR Input

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 1 (Nhìn từ mắt chó), Pillar 4 (Vui, ngắn, đọc được)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, ux-designer, gameplay-programmer not consulted — Lean mode. Review manually before production.

## Summary

Hệ thống đưa người chơi vào thân một chú chó: đi lại, xoay, chọn bằng tia từ tay cầm hoặc bàn phím, ở độ cao mắt 0,45 m. Nó là cửa vào của mọi tương tác trong game và là nơi Pillar 1 được giữ hay mất. Đồng thời lo chống say VR.

> **Quick reference** — Layer: `Foundation` · Priority: `MVP` · Key deps: `None`

## Overview

Controller dựng camera ở độ cao 0,45 m, di chuyển mượt theo cần analog (hoặc WASD trên máy tính), xoay bằng xoay nhanh từng nấc (snap turn) hoặc xoay mượt, và trả về cho các hệ thống khác ba thứ: vị trí/hướng của chó, tia trỏ để chọn thẻ, và tín hiệu "đã bấm xác nhận". Bộ nhập liệu gói cả hai nền tảng: Quest 3 (WebXR) và trình duyệt máy tính (bàn phím + chuột, hoặc `?xr=emulate` để thử không cần kính). Người chơi không bao giờ phải nói để chơi.

## Detailed Design

### Core Rules

1. **Độ cao mắt cố định** `CAMERA_HEIGHT = 0.45 m` so với sàn, không phụ thuộc chiều cao thật của người chơi (trong WebXR dùng mốc "local-floor", không cộng chiều cao thật; trên máy tính camera đặt cứng).
2. **Di chuyển mượt (smooth locomotion)** theo hướng đầu hoặc hướng tay (mặc định hướng đầu). Không có dịch chuyển tức thời (teleport) ở bản đầu.
3. Tốc độ đi = `BASE_WALK_SPEED × boss.speedMultiplier` (hệ số do Boss Traits sở hữu).
4. **Xoay**: mặc định xoay nhanh từng nấc `SNAP_TURN_DEG = 30°` bằng cần analog trái/phải; tùy chọn xoay mượt `SMOOTH_TURN_DEG_PER_S = 90`. Trên máy tính, chuột xoay đầu.
5. **Chống say**: khi đang di chuyển, phủ viền tối (vignette) cường độ `COMFORT_VIGNETTE = 0.35`, tắt trong 0,3 s sau khi dừng; không bao giờ rung camera hay bob đầu.
6. **Va chạm**: chó là hình trụ bán kính `bodyRadius` của Boss (Boss Traits sở hữu: 0,25 / 0,25 / 0,30 m; mặc định `DOG_RADIUS = 0,25 m`); trượt dọc theo tường và đồ vật, không xuyên qua; chân bàn ghế là vật cản, gầm bàn đi lọt nếu cao hơn `0,5 m`.
7. **Trỏ và chọn**: tia từ tay phải (tay cầm), hoặc từ giữa màn hình (máy tính). Trigger / chuột trái / phím Enter = xác nhận. Phím `1`–`4` chọn trực tiếp thẻ lựa chọn thứ 1–4.
8. **Vùng kích hoạt**: khi chó ở trong `INTERACT_RADIUS = 1.6 m` của một nhân vật có tình huống, hệ thống phát tín hiệu `enteredInteractZone(id)`; rời vùng thì `leftInteractZone(id)`.
9. **Khóa điều khiển**: trong lúc chủ đang phản ứng (Owner Reaction) và ở màn kết cục, di chuyển bị khóa; trỏ và xác nhận vẫn hoạt động.

### States and Transitions

| State | Mô tả | Vào bằng | Thoát bằng |
|---|---|---|---|
| Free | Đi lại tự do | Cảnh bắt đầu, hết phản ứng | Vào vùng kích hoạt chọn / bắt đầu nhặt bóng |
| Locked | Chỉ trỏ và xác nhận | Chủ phản ứng, màn hình toàn thẻ | Day Flow trả điều khiển |
| Chasing | Đuổi bóng (Ball Fetch, pha bóng bay/nằm trên cỏ): tốc độ nhân thêm `speedBoost` (1,6) | Chủ ném bóng | Nhặt bóng |
| Carrying | Ngậm bóng (Ball Fetch): đi bình thường, không nhân thêm | Nhặt bóng | Giao bóng cho chủ |

### Interactions with Other Systems

- **Boss Traits** → controller: `speedMultiplier` (đọc mỗi khung; đổi Boss thì đổi ngay).
- **Controller** → Day Flow & Scenes: `enteredInteractZone`, `leftInteractZone`.
- **Controller** → UI Screens & HUD: tia trỏ (điểm giao với thẻ), sự kiện xác nhận.
- **Controller** → Ball Fetch: vị trí chó, trạng thái Carrying.
- **Save, Settings & Comfort** → controller: kiểu xoay, bật/tắt vignette, chiều chuộng thuận tay (trái/phải).

## Formulas

**Tốc độ đi**

`walkSpeed = BASE_WALK_SPEED × boss.speedMultiplier × stickMagnitude`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| BASE_WALK_SPEED | float | 1.0–2.5 m/s | data file | Tốc độ cơ sở (mặc định 1,6) |
| boss.speedMultiplier | float | 0.5–1.5 | data file (Boss Traits) | 1,3 / 1,0 / 0,7 |
| stickMagnitude | float | 0–1 | calculated | Độ nghiêng cần analog, đã cắt vùng chết 0,15 |

**Output Range:** 0 đến 2,1 m/s khi đi bình thường (Chanh Vàng, cần hết cỡ); trong pha Chasing của Ball Fetch nhân thêm `speedBoost` 1,6 ⇒ tối đa 3,33 m/s. Ở cần chưa vượt vùng chết kết quả là 0.
**Example:** Chanh Vàng, cần nghiêng hết cỡ: `1,6 × 1,3 × 1,0 = 2,08 m/s`; Bánh Bao nghiêng nửa: `1,6 × 0,7 × 0,5 = 0,56 m/s`.

**Vignette**

`vignette = COMFORT_VIGNETTE × clamp(speedNow / (BASE_WALK_SPEED × 1.3), 0, 1)`

Ở tốc độ tối đa của Chanh Vàng (2,08 m/s) giá trị bằng `0,35`; đứng yên bằng 0.

## Edge Cases

- **Nếu cần analog dưới vùng chết (0,15)**: coi như 0, không trôi (drift).
- **Nếu chó kẹt giữa hai vật cản**: đẩy nhẹ ra ngoài theo hướng pháp tuyến gần nhất tối đa `0.05 m` mỗi khung, không bao giờ dịch chuyển tức thời.
- **Nếu người chơi bước thật ngoài phạm vi chơi (room-scale)**: bỏ qua dịch chuyển thật, chỉ dùng cần analog; vị trí chó chỉ đổi bằng cần.
- **Nếu tay cầm mất kết nối**: dừng di chuyển, hiện thẻ "Cắm lại tay cầm" 2 giây, chuyển sang trỏ bằng ánh nhìn 1,5 giây nếu có thể (gaze dwell); nếu không, giữ nguyên.
- **Nếu trình duyệt không hỗ trợ WebXR**: chạy chế độ máy tính (WASD + chuột), không báo lỗi.
- **Nếu hai nút xác nhận được nhấn cùng khung**: chỉ tính một lần xác nhận.
- **Nếu người chơi xoay đầu thật khi snap turn**: góc nấc cộng vào hướng nhìn thật, không thay thế.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Boss Traits | Boss Traits → này | Hard | `speedMultiplier` |
| Day Flow & Scenes | này → Day Flow | Hard | `enteredInteractZone`, `leftInteractZone` |
| UI Screens & HUD | này → UI | Hard | tia trỏ, xác nhận, phím 1–4 |
| Ball Fetch Mini-game | này ↔ Ball Fetch | Hard | vị trí chó; nhận pha Chasing/Carrying và `speedBoost` |
| Save, Settings & Comfort | Settings → này | Soft | kiểu xoay, vignette, tay thuận |
| World & Asset Loading | World → này | Hard | vùng đi được, hộp va chạm |
| Situation & Choice | này → Situation | Soft | phím 1–4, xác nhận, khóa/mở di chuyển |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| CAMERA_HEIGHT | 0,45 m | 0,35–0,6 | Pillar 1; cao hơn mất cảm giác "to hơn mình" |
| BASE_WALK_SPEED | 1,6 m/s | 1,0–2,5 | Nhịp một ngày; nhanh quá gây say |
| SNAP_TURN_DEG | 30° | 15–45 | Chống say |
| COMFORT_VIGNETTE | 0,35 | 0–0,6 | Chống say, che tầm nhìn |
| INTERACT_RADIUS | 1,6 m | 1,0–2,5 | Dễ kích hoạt tình huống |
| DOG_RADIUS (mặc định khi thiếu `bodyRadius`) | 0,25 m | 0,2–0,35 | Va chạm |

## Visual/Audio Requirements

- Chân trước/mõm của chó nhìn thấy ở rìa dưới tầm mắt (một khối thấp, màu theo Boss); bóng tròn dưới sàn.
- Bước chân: tiếng móng nhẹ trên gạch/gỗ, nhịp theo tốc độ; không tiếng khi đứng.
- Nguyên tắc art bible áp dụng: Nguyên tắc 2 (Vật to, đáy lộ).

## Game Feel

- Tăng tốc `0,15 s`, giảm tốc `0,1 s` (cảm giác nhẹ, linh hoạt, không trượt).
- Phản hồi xác nhận tức thì: phản hồi rung tay cầm 40 ms khi trỏ vào thẻ, 80 ms khi xác nhận.
- Không bao giờ mất quyền trỏ khi đang Locked.

## UI Requirements

Tia trỏ là một vạch sáng ngắn màu `#FFD166`, kết thúc bằng chấm; đổi sang dấu tick khi ở trên thẻ chọn được. Thẻ "Cắm lại tay cầm" theo Section 7 của art bible.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| speedMultiplier | boss-traits.md | 1,3 / 1,0 / 0,7 |
| Khóa điều khiển khi chủ phản ứng | owner-reaction.md | Locked trong lúc phản ứng |
| Vùng kích hoạt | day-flow-scenes.md | `enteredInteractZone` |
| Xoay, vignette, tay thuận | save-settings-comfort.md | Tuỳ chọn |
| Camera 0,45 m | art-bible.md Section 3 | Nguyên tắc 2 |

## Acceptance Criteria

- **GIVEN** cảnh Bếp đang chạy, **WHEN** đo vị trí camera, **THEN** độ cao so với sàn bằng 0,45 m ± 0,01 m trên cả Quest và máy tính.
- **GIVEN** Chanh Vàng và cần nghiêng hết cỡ, **WHEN** đi thẳng 5 s, **THEN** quãng đường 10,4 m ± 0,2 m (2,08 m/s).
- **GIVEN** Bánh Bao nghiêng hết cỡ, **WHEN** đi 5 s, **THEN** 5,6 m ± 0,2 m.
- **GIVEN** cần analog nghiêng 0,1, **WHEN** giữ 2 s, **THEN** vị trí chó không đổi.
- **GIVEN** chó đi vào tường chéo, **WHEN** giữ cần về phía tường, **THEN** chó trượt dọc tường, không xuyên.
- **GIVEN** chó ở cách NPC 1,5 m, **WHEN** vào vùng, **THEN** `enteredInteractZone` phát đúng một lần; ở 1,7 m không phát.
- **GIVEN** đang Locked, **WHEN** đẩy cần, **THEN** chó đứng yên và tia trỏ vẫn hoạt động.
- **GIVEN** không có WebXR, **WHEN** mở trang, **THEN** chơi được bằng WASD + chuột, không lỗi trên console.
- **GIVEN** đang đi với Chanh Vàng ở tốc độ tối đa, **WHEN** đo vignette, **THEN** bằng 0,35; sau khi dừng 0,3 s thì bằng 0.
- Hiệu năng (trên Quest, cần đo): controller dùng dưới 0,5 ms mỗi khung.

## Open Questions

- Có cần xoay mượt làm mặc định cho người chơi quen VR? (playtest)
- Chiều cao 0,45 m có làm tia trỏ xuống thẻ UI khó chịu không? Có thể cần thẻ nghiêng về phía mắt. (thử trên Quest)
- Hỗ trợ IWSDK hay WebXR trực tiếp? Quyết bằng ADR.

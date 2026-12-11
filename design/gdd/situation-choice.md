# Situation & Choice

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 3 (Chủ luôn đáp lại), Pillar 4 (Vui, ngắn, đọc được)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, narrative-director, writer not consulted — Lean mode. Review manually before production.

## Summary

Mỗi buổi có một tình huống: một câu hỏi và đúng bốn lựa chọn. Người chơi chọn bằng tia trỏ, phím 1–4 hoặc (tùy chọn) nói vào mic; lựa chọn cho điểm 0–3 và quyết định phản ứng của chủ cùng kết cục buổi. Đây là vòng lặp 30 giây của game.

> **Quick reference** — Layer: `Feature` · Priority: `MVP` · Key deps: `Day Flow & Scenes, Boss Traits`

## Overview

Khi người chơi vào vùng NPC, thẻ tình huống hiện lên: chip buổi, câu hỏi (headline), lời mở đầu của nhân vật, và bốn nút lựa chọn xếp bốn cột ở đáy tầm nhìn. Người chơi chọn một. Hệ thống ghi lại `choiceIndex` và `points` rồi giao cho Owner Reaction. Có ba tình huống dạng chọn (Bếp, Pet Town, Phòng khách); cảnh Sân là nhặt bóng và dùng hệ thống Ball Fetch, nhưng kết quả cũng quy về cùng thang điểm 0–3.

## Detailed Design

### Core Rules

1. Mỗi tình huống có đúng **4 lựa chọn**, mỗi lựa chọn có: `label`, `react` (câu chủ nói tức thì), `points` (0–3), và kết cục buổi riêng cho từng Boss (`title`, `text`).
2. **Dữ liệu** nằm ở `data/story.json` → `scenes[].choices[]`; mã không chứa chữ hay điểm. Bảng điểm hiện hành:

| Cảnh | Lựa chọn (điểm) |
|---|---|
| Bếp | Vẫy đuôi long lanh (3) · Ngậm bát đi theo chủ (2) · Sủa thật to (1) · Nằm vật ra giả chết đói (0) |
| Pet Town | Xương gặm (3) · Bóng chít chít (2) · Gà cao su (1) · Cắp dép ông chủ tiệm (0) |
| Phòng khách | Đuổi theo (3) · Sủa inh ỏi (2) · Ngồi nhìn chằm chằm (2) · Vẫy đuôi làm quen (0) |

   Thứ tự nút trên màn hình là thứ tự trong dữ liệu (nút 1–4 trùng phím 1–4); chỉ số `choiceIndex` đếm từ 0.
3. Chỉ cho chọn **một lần** mỗi buổi; sau khi chọn, các nút khóa ngay.
4. Câu hỏi và lựa chọn luôn đọc được **không cần mic**; mic (nếu bật) chỉ là cách chọn khác, khớp lời nói với `label` gần nhất (xem Edge Cases).
5. Thông tin trên thẻ theo thứ bậc: câu hỏi (to nhất) > bốn nút > lời mở đầu NPC > chip buổi.
6. Sau khi chọn, thẻ chuyển sang chế độ phản ứng (Owner Reaction), rồi kết thúc buổi (kết cục buổi: tiêu đề + một câu theo Boss).
7. Lựa chọn đúng bốn không đồng nghĩa "đúng/sai": điểm chỉ ảnh hưởng bậc kết cục ngày; mọi lựa chọn đều có phản ứng hài.
8. Lựa chọn bí mật: chuỗi lựa chọn `[3, 3, —, 3]` (Giả chết · Cắp dép · bỏ qua Sân · Vẫy đuôi làm quen) mở kết cục bí mật (thuộc Ending & Collection).

### States and Transitions

| State | Mô tả | Vào bằng | Thoát bằng |
|---|---|---|---|
| Hidden | Chưa có tình huống | Cảnh bắt đầu | Vào vùng NPC |
| Asking | Thẻ hiển thị, chờ chọn | Vào vùng | Chọn một nút |
| Chosen | Đã chọn, nút khóa | Xác nhận | Owner Reaction bắt đầu |
| Resolved | Kết cục buổi hiện | Chủ phản ứng xong | Day Flow chuyển cảnh |

### Interactions with Other Systems

- **Day Flow** → này: mở tình huống cảnh `id`; này → Day Flow: `SceneResult{ sceneId, choiceIndex, points }`.
- **Boss Traits** → này: id Boss để chọn kết cục buổi.
- **This** → **Owner Reaction**: `choiceIndex`, `react`, id Boss.
- **UI Screens & HUD**: vẽ thẻ, nút, trạng thái nhấn/đã chọn.
- **Dog Controller**: tia trỏ, xác nhận, phím 1–4; khóa di chuyển.
- **AI Owner Service** (tùy chọn): có thể thay phản ứng bằng câu AI khi trả về trong 3 s.

## Formulas

**Điểm buổi**

`scenePoints = choice.points` (0–3) cho cảnh dạng chọn; `scenePoints = fetchPoints(ballsCaught)` cho cảnh Sân (Ball Fetch sở hữu bảng này).

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| choice.points | int | 0–3 | data file | Điểm của lựa chọn |
| ballsCaught | int | 0–40 | calculated | Số bóng mang về |

**Output Range:** 0–3 mỗi buổi; tổng ngày 0–12.
**Example:** Bếp "Vẫy đuôi long lanh" = 3; Pet Town "Gà cao su" = 1.

## Edge Cases

- **Nếu người chơi bấm hai nút cùng khung**: nhận nút có chỉ số thấp hơn (đầu tiên theo thứ tự trên màn hình), bỏ nút còn lại.
- **Nếu người chơi bấm khi thẻ chưa hiện xong hiệu ứng nảy (0,18 s)**: nhận ngay; không bỏ phím.
- **Nếu mic nhận lời nói khớp nhiều nút**: chọn nút có độ khớp cao nhất; nếu cách nhau < 0,1 thì hỏi lại bằng thẻ "Ý bạn là…?" với hai nút đó và bốn nút vẫn bấm được.
- **Nếu mic nhận lời không khớp nút nào**: bỏ qua, không chọn; chủ nói một câu "Hả?" viết sẵn; bốn nút vẫn hoạt động.
- **Nếu người chơi không chọn sau 60 s**: chủ nhắc một câu viết sẵn; không tự chọn thay.
- **Nếu dữ liệu một cảnh có số lựa chọn ≠ 4**: dùng tối đa 4 đầu và ghi cảnh báo; thiếu thì bỏ nút trống (không phải bốn cột).
- **Nếu hai lựa chọn có cùng điểm** (Phòng khách: hai lựa chọn 2 điểm): vẫn phân biệt bằng phản ứng và kết cục; điểm chỉ quyết định bậc.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Day Flow & Scenes | này ↔ | Hard | mở tình huống; `SceneResult` |
| Boss Traits | Boss → này | Hard | id Boss |
| Owner Reaction | này → | Hard | lựa chọn đã chọn |
| UI Screens & HUD | này → | Hard | trạng thái thẻ |
| Dog Controller & XR Input | Controller → này | Hard | trỏ, xác nhận, phím 1–4 |
| Ending & Collection | này → | Hard | điểm, chỉ số lựa chọn |
| AI Owner Service | này → | Soft | ngữ cảnh lựa chọn |
| Pet Town Shop | này ↔ | Soft | lựa chọn ở cửa hàng |
| Audio | này → Audio | Soft | âm trỏ, xác nhận |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| points mỗi lựa chọn | 0–3 | 0–3 | Phân bố bậc kết cục |
| NO_CHOICE_NUDGE_S | 60 | 20–120 | Nhắc khi chần chừ |
| MIC_MATCH_MIN | 0,6 | 0,4–0,9 | Độ khắt khe khớp lời nói |

## Visual/Audio Requirements

- Thẻ kem `#FFF8EC` viền nâu 4 px; nút "đang chọn" vàng `#FFD166` viền `#E0703A` bóng cứng `#C4561F`, phóng 1,05 và tick (art bible Section 4, 7).
- Âm "tách" khi trỏ vào nút; "ting" khi xác nhận.
- Nút đã chọn nảy lún 4 px; ba nút còn lại mờ tối đa 40% (không làm mất chữ đọc được).

## Game Feel

- Phản hồi trỏ trong ≤ 1 khung; xác nhận → phản ứng chủ trong ≤ 0,3 s (câu viết sẵn, không đợi AI).
- Người chơi không bao giờ thấy màn hình "đang suy nghĩ" quá 3 s.

## UI Requirements

Bốn nút xếp bốn cột đều nhau ở đáy tầm nhìn, nút tối thiểu 8° rộng ở 2 m, khoảng cách ≥ 2°; chữ nhãn Baloo 2 600; câu hỏi Baloo 2 800 ≥ 2,5°. Chi tiết cụ thể tại `design/ux/` khi chạy `/ux-design`.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| `SceneResult` | day-flow-scenes.md | gửi sau mỗi buổi |
| Bảng điểm tổng, bậc, bí mật | ending-collection.md | Tổng 0–12; `[3,3,—,3]` |
| Phản ứng sau chọn | owner-reaction.md | câu `react` tức thì |
| Phím 1–4, trỏ | dog-controller-xr-input.md | xác nhận một lần |
| Điểm cảnh Sân | ball-fetch-minigame.md | `fetchPoints` |

## Acceptance Criteria

- **GIVEN** cảnh Bếp và thẻ đã hiện, **WHEN** chọn "Vẫy đuôi long lanh", **THEN** `SceneResult` có `choiceIndex = 0`, `points = 3` và chủ nói đúng câu `react` của lựa chọn đó.
- **GIVEN** mỗi tình huống, **WHEN** đếm nút, **THEN** có đúng 4 nút trong ba cảnh chọn.
- **GIVEN** đã chọn một nút, **WHEN** bấm nút khác, **THEN** không có kết quả thứ hai, `SceneResult` chỉ phát một lần.
- **GIVEN** phím `3`, **WHEN** bấm, **THEN** chọn đúng lựa chọn có `choiceIndex = 2`.
- **GIVEN** mic bật và lời nói không khớp nút nào, **WHEN** nhận xong, **THEN** không chọn, chủ nói "Hả?", bốn nút vẫn bấm được.
- **GIVEN** ba Boss với cùng một lựa chọn, **WHEN** chọn, **THEN** `title` và `text` kết cục buổi khác nhau ở cả ba Boss (kiểm tra trên dữ liệu).
- **GIVEN** 60 s không chọn, **WHEN** hết giờ, **THEN** chủ nhắc đúng một lần và không tự chọn.

## Open Questions

- Có nên cho chọn lại sau khi thấy phản ứng (nút "Thử lại")? Hiện không, để giữ ngày ngắn.
- Mic: nhà cung cấp STT nào (AI Owner Service).

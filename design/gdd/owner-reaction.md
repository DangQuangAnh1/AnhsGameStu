# Owner Reaction

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 3 (Chủ luôn đáp lại)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: narrative-director, writer, game-designer not consulted — Lean mode. Review manually before production.

## Summary

Sau mỗi lựa chọn, người trong cảnh (chủ, ông chủ tiệm, tên trộm) đáp lại bằng một câu thoại và một dáng điệu, và thanh "chủ đang thấy Boss thế nào" cập nhật. Phản ứng viết sẵn luôn có tức thì; câu của AI chỉ là phần thêm. Đây là bản thể của Pillar 3.

> **Quick reference** — Layer: `Feature` · Priority: `MVP` · Key deps: `Situation & Choice, Boss Traits`

## Overview

Owner Reaction nhận `(sceneId, choiceIndex, bossId)` và trả về một gói phản ứng: câu thoại, dáng điệu (pose), nét mặt/tín hiệu và giá trị thân thiết (affinity) mới. Gói luôn đến từ dữ liệu viết sẵn trong `data/story.json` và hiện trong ≤ 0,3 s. Nếu AI Owner Service trả câu bổ sung trong 3 giây, câu đó hiện thêm ngay dưới câu viết sẵn, không thay nó. Phản ứng thể hiện cả tính cách Boss: cùng một hành động, mỗi Boss có một câu kết cục buổi riêng.

## Detailed Design

### Core Rules

1. **Phản ứng viết sẵn tức thì**: câu `react` của lựa chọn hiện trong thẻ lời chủ ngay khi chọn; dáng điệu bắt đầu cùng lúc.
2. **Mỗi lựa chọn có dáng (`pose`)** trong dữ liệu; bộ dáng cố định:

| pose | Ý nghĩa | Dùng cho (ví dụ) |
|---|---|---|
| `melt` | tan chảy vì dễ thương | Vẫy đuôi long lanh |
| `shush` | "suỵt!" đặt ngón tay lên môi | Sủa thật to |
| `photo` | giơ điện thoại chụp ảnh | Ngậm bát đi theo chủ |
| `worry` | hoảng, cúi xuống xem | Nằm vật ra giả chết đói |
| `amused` | cười, chỉ tay | Bóng chít chít, Gà cao su |
| `warn` | cảnh báo "cứng lắm" | Xương gặm |
| `shock` | giật mình | Cắp dép, Đuổi theo, Sủa inh ỏi |
| `charmed` | ngạc nhiên rồi mềm lòng | Vẫy đuôi làm quen |
| `cheer` | reo hò | Nhặt bóng (mọi bậc ≥ 2) |

3. **Kết cục buổi** theo Boss: sau câu `react`, hiện tiêu đề và một đoạn ngắn (`title`, `text`) của kết cục buổi đó cho Boss hiện tại.
4. **Thanh thân thiết (affinity)**: 0–100, hiển thị chữ ("Chủ mê mệt, đúng là cục cưng" ...), cập nhật sau mỗi buổi theo công thức bên dưới. Không hiện số nếu bật "Chế độ đơn giản".
5. **AI bổ sung**: nếu AI Owner Service trả câu trong `AI_WAIT_S = 3 s`, hiện thêm câu AI dưới câu viết sẵn, ghi nhãn nhỏ "chủ nói thêm" (không đổi điểm, dáng hay kết cục). Nếu quá 3 s, bỏ câu AI (kể cả khi đến sau).
6. **Khóa điều khiển** trong lúc phản ứng: `REACTION_DURATION_S` mỗi lựa chọn (mặc định 4 s, 3–8 s trong dữ liệu).
7. Giọng chủ (TTS) chỉ phát cho câu viết sẵn hoặc câu AI đã hiện; có phụ đề luôn bật.
8. Mọi câu thoại phải phù hợp tông: không bạo lực, không xúc phạm người chơi (Anti-Pillar).

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| Idle | Cảnh bắt đầu | Có lựa chọn |
| Scripted | Chọn xong | Hết `REACTION_DURATION_S` |
| ScriptedPlusAI | Có câu AI trong 3 s | Hết `REACTION_DURATION_S` (cộng 1,5 s để đọc câu AI) |
| Done | Hết phản ứng | Day Flow chuyển cảnh |

### Interactions with Other Systems

- **Situation & Choice** → này: `(sceneId, choiceIndex, points)`.
- **Boss Traits** → này: hồ sơ tính cách (`trait`, thẻ) cho kết cục và prompt AI.
- **Này → UI Screens & HUD**: câu thoại, pose, tiêu đề/đoạn kết cục buổi, affinity.
- **Này → AI Owner Service**: gửi ngữ cảnh để xin câu bổ sung (không chờ).
- **Này → Audio**: phát TTS/âm phản ứng.
- **Này → Ending & Collection**: affinity cuối ngày.

## Formulas

**Thân thiết sau k buổi**

`affinity(k) = round(100 × Σ_{i=1..k} points_i / (3 × k))`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| points_i | int | 0–3 | data file (Situation & Choice) | Điểm buổi i |
| k | int | 1–4 | calculated | Số buổi đã xong |

**Output Range:** 0–100. Mức chữ: ≥ 80 "Chủ mê mệt, đúng là cục cưng"; ≥ 55 "Dễ thương nhưng hơi phiền"; ≥ 30 "Chủ đang lắc đầu cười"; còn lại "Chủ hơi mệt với bạn".
**Example:** Bếp 3 điểm ⇒ `100×3/3 = 100`. Thêm Pet Town 1 điểm ⇒ `100×4/6 = 67` ("Dễ thương nhưng hơi phiền"). Cuối ngày 3+1+2+0 = 6 ⇒ `100×6/12 = 50`.

## Edge Cases

- **Nếu AI trả câu rỗng hoặc lạc đề (bộ lọc từ khóa/độ dài)**: bỏ câu AI, giữ viết sẵn.
- **Nếu AI trả câu quá dài (> 140 ký tự)**: cắt ở dấu câu gần nhất; nếu không có dấu thì bỏ.
- **Nếu AI trả sau 3 s**: bỏ, không hiện trễ.
- **Nếu hai lựa chọn có cùng pose**: không sao; câu thoại và kết cục vẫn khác.
- **Nếu thiếu dữ liệu `pose` cho một lựa chọn**: dùng `amused` và ghi cảnh báo.
- **Nếu TTS lỗi hoặc mic tắt**: chỉ hiện phụ đề; không đợi tiếng.
- **Nếu người chơi bấm xác nhận liên tục trong lúc phản ứng**: bỏ qua, chỉ cho phép "bỏ qua" bằng nút rõ ràng sau 1,5 s (rút thoại ngắn hơn).
- **Nếu cảnh là Sân (fetch)**: dùng bảng câu phản ứng theo bậc, không theo `choiceIndex`.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Situation & Choice | này ← | Hard | `(sceneId, choiceIndex, points)` |
| Boss Traits | này ← | Hard | hồ sơ tính cách |
| UI Screens & HUD | này → | Hard | thoại, pose, affinity |
| AI Owner Service | này ↔ | Soft | xin/nhận câu bổ sung (3 s) |
| Audio | này → | Soft | TTS, âm phản ứng |
| Ending & Collection | này → | Hard | affinity cuối ngày |
| Ball Fetch Mini-game | này ← | Soft | bậc điểm cảnh Sân |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| REACTION_DURATION_S | 4 | 3–8 | Nhịp một buổi |
| AI_WAIT_S | 3 | 1–5 | Pillar 3: tức thì hơn thông minh |
| AI_MAX_CHARS | 140 | 60–240 | Dễ đọc trong kính |
| SKIP_AFTER_S | 1,5 | 0,5–3 | Quyền bỏ qua |

## Visual/Audio Requirements

- Người chủ hình thang to, dáng phóng đại bằng keyframe cứng (art bible Section 5); mặt ít chi tiết.
- Thẻ lời chủ kem, viền nâu, đuôi trỏ vào miệng nhân vật; chữ Be Vietnam Pro 500.
- Giọng TTS tiếng Việt, ấm, tốc độ vừa; có tiếng động nền nhẹ khi chủ cử động.
- Tên trộm: tông "ngố", không răng nhọn, không vũ khí.

## Game Feel

- Phản ứng đầu tiên phải đến trong ≤ 0,3 s kể từ lúc xác nhận.
- Dáng điệu có "giật nhẹ" ở khung đầu để thấy được là phản hồi.
- Không bao giờ để thẻ lời chủ trống.

## UI Requirements

Thẻ lời chủ (có nhãn người nói), tiêu đề + đoạn kết cục buổi, thanh thân thiết với chữ mô tả. Theo art bible Section 7; chữ thân ≥ 1,5° ở 2 m.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| `(sceneId, choiceIndex, points)` | situation-choice.md | gửi sau xác nhận |
| Hồ sơ tính cách | boss-traits.md | `trait` + thẻ |
| Câu AI trong 3 s | ai-owner-service.md | giới hạn 3 s |
| Affinity cuối ngày | ending-collection.md | hiển thị ở màn kết cục |
| TTS/Âm | audio.md | phát khi hiện câu |

## Acceptance Criteria

- **GIVEN** chọn bất kỳ lựa chọn, **WHEN** xác nhận, **THEN** câu `react` đúng của lựa chọn hiện trong ≤ 0,3 s kể cả khi AI tắt.
- **GIVEN** AI trả câu sau 2 s, **WHEN** đang trong Scripted, **THEN** câu AI hiện dưới câu viết sẵn với nhãn "chủ nói thêm"; **GIVEN** AI trả sau 3,5 s, **THEN** không hiện.
- **GIVEN** 3 buổi có điểm 3, 1, 2, **WHEN** tính affinity sau buổi 3, **THEN** bằng `round(100×6/9) = 67`.
- **GIVEN** affinity 67, **WHEN** hiển thị, **THEN** chữ là "Dễ thương nhưng hơi phiền".
- **GIVEN** ba Boss cùng chọn "Sủa thật to" ở Bếp, **WHEN** hiện kết cục buổi, **THEN** ba `title` khác nhau.
- **GIVEN** thiếu `pose`, **WHEN** phản ứng, **THEN** dùng `amused` và game không dừng.
- **GIVEN** TTS tắt, **WHEN** phản ứng, **THEN** phụ đề hiện đầy đủ.
- Không có câu thoại nào chứa nội dung bạo lực hay xúc phạm (kiểm tra bộ dữ liệu bằng danh sách từ cấm trong test).

## Open Questions

- Độ dài tối ưu của một phản ứng trong kính (3–8 s): playtest.
- Giọng TTS tiếng Việt nào: chọn ở ADR/AI Owner Service.

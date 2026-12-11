# AI Owner Service

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 3 (Chủ luôn đáp lại)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: narrative-director, writer, lead-programmer not consulted — Lean mode. Review manually before production.

## Summary

Dịch vụ tùy chọn cho phép chủ nghe lời nói hoặc tiếng sủa của người chơi (STT), nghĩ ra một câu đáp theo tính cách Boss (LLM) và đọc thành tiếng (TTS). Nếu chậm hơn 3 giây hay hỏng, game vẫn chạy bằng thoại viết sẵn. Đây là điểm khác biệt (Unique Hook) nhưng chỉ là lớp thêm.

> **Quick reference** — Layer: `Feature` · Priority: `Vertical Slice` · Key deps: `Owner Reaction`

## Overview

AI Owner Service là một cổng nhỏ giữa game và một máy chủ nhẹ (ngoài trình duyệt). Khi bật, nó nhận lời nói đã được nhận dạng thành chữ (hoặc nhãn tiếng sủa), cùng ngữ cảnh (Boss, cảnh, lựa chọn, lịch sử rất ngắn), và trả về một câu thoại ngắn kèm âm thanh. Câu AI chỉ được thêm vào phản ứng viết sẵn, không thay điểm hay kết cục. Mọi đầu ra phải qua bộ lọc an toàn và lược đồ (schema). Game mặc định chạy ở chế độ ngoại tuyến với thoại viết sẵn.

## Detailed Design

### Core Rules

1. **Mặc định tắt**: `AI_ENABLED = false` trừ khi cấu hình bật và máy chủ trả lời kiểm tra sức khỏe.
2. **Đầu vào** (JSON): `bossId`, `sceneId`, `choiceIndex` (nếu có), `playerUtterance` (chữ hoặc nhãn `[bark]`), `affinity`, một dòng lịch sử `lastReact`.
3. **Đầu ra** (JSON theo schema): `line` (chuỗi ≤ 140 ký tự), `pose` (một trong bộ pose của Owner Reaction), `mood` (`warm|amused|annoyed|worried`). Thiếu trường hoặc sai kiểu ⇒ bỏ.
4. **Giới hạn 3 giây**: toàn bộ chu trình (STT → LLM → TTS) phải xong trong `AI_BUDGET_S = 3 s` tính từ lúc người chơi xác nhận/nói xong; quá hạn ⇒ hủy yêu cầu, dùng viết sẵn.
5. **Bộ lọc an toàn** trước khi hiển thị: không bạo lực, không xúc phạm, không dữ liệu cá nhân, không nội dung ngoài vai chủ nhà; trúng bộ lọc ⇒ bỏ câu.
6. **AI không quyết định luật chơi**: điểm, bậc, kết cục luôn lấy từ dữ liệu `choice.points`; AI chỉ thêm lời và dáng.
7. **Nói tự do**: người chơi có thể nói thay vì chọn thẻ; STT chuyển thành chữ, Situation & Choice khớp với lựa chọn gần nhất (`MIC_MATCH_MIN`). Tiếng sủa được gán nhãn `[bark]` (không cố nhận dạng từ).
8. **Quyền riêng tư**: chỉ gửi chữ đã nhận dạng hoặc âm đã chuyển; không lưu âm thanh; không gửi định danh người chơi; hiện thông báo bật mic một lần và nút tắt ở cài đặt.
9. **Không bắt buộc**: game chơi được 100% khi AI tắt hoặc mic bị từ chối.
10. **Khóa API / bí mật** chỉ ở máy chủ, không bao giờ trong mã trình duyệt hay trong gói `build:single`.

### States and Transitions

| State | Mô tả | Vào bằng | Thoát bằng |
|---|---|---|---|
| Off | AI tắt | Mặc định / lỗi liên tiếp | Bật cài đặt và kiểm tra sức khỏe thành công |
| Idle | Sẵn sàng | Bật xong | Có yêu cầu |
| Waiting | Đang chờ phản hồi | Gửi yêu cầu | Trả về hợp lệ / hết 3 s / lỗi |
| Delivered | Có câu hợp lệ | Phản hồi vượt bộ lọc | Gửi cho Owner Reaction |
| Degraded | Đã hết hạn hoặc lỗi | Quá 3 s / lỗi | Yêu cầu kế (Idle), hoặc Off sau `AI_FAIL_LIMIT` lỗi liên tiếp |

### Interactions with Other Systems

- **Owner Reaction** → này: yêu cầu câu bổ sung; này → Owner Reaction: câu hợp lệ trong 3 s.
- **Situation & Choice** ↔ này: lời nói (chữ) khớp lựa chọn.
- **Audio**: phát TTS.
- **Boss Traits** → này: hồ sơ tính cách đưa vào prompt.
- **Save, Settings & Comfort** → này: bật/tắt AI, quyền mic.

## Formulas

**Ngân sách thời gian**

`totalLatency = sttLatency + llmLatency + ttsLatency + networkOverhead ≤ AI_BUDGET_S`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| AI_BUDGET_S | float | 1–5 | data file | 3,0 (Pillar 3) |
| sttLatency | float (s) | 0,2–1,5 | calculated (đo) | Nhận dạng |
| llmLatency | float (s) | 0,3–2,5 | calculated (đo) | Sinh câu |
| ttsLatency | float (s) | 0,2–1,5 | calculated (đo) | Tổng hợp tiếng |
| AI_FAIL_LIMIT | int | 1–10 | data file | 3 lỗi liên tiếp ⇒ Off |

**Output Range:** hợp lệ khi `totalLatency ≤ 3,0`; phần `textLatency = stt + llm` ≤ 2,2 s để còn thời gian TTS (nếu TTS đến muộn, hiện chữ trước, tiếng sau nếu còn kịp, không thì bỏ tiếng).
**Example:** 0,6 + 1,2 + 0,7 + 0,2 = 2,7 s ⇒ hợp lệ; 0,8 + 1,9 + 0,9 = 3,6 s ⇒ hủy, dùng viết sẵn.

## Edge Cases

- **Nếu mạng mất hoặc máy chủ không trả lời**: Degraded ngay sau timeout kết nối 1 s; dùng viết sẵn; sau `AI_FAIL_LIMIT` lỗi liên tiếp chuyển Off cho đến khi người chơi bật lại.
- **Nếu LLM trả JSON sai schema**: bỏ; ghi một lần lỗi.
- **Nếu câu bị bộ lọc an toàn chặn**: bỏ; không hiện lý do cho người chơi.
- **Nếu người chơi từ chối mic**: không STT; nút chọn vẫn hoạt động; ẩn nút mic.
- **Nếu STT trả chuỗi rỗng hoặc chỉ tạp âm**: coi như không nói; không gửi yêu cầu.
- **Nếu tiếng sủa**: gán `[bark]`; chủ phản ứng bằng một câu viết sẵn riêng "tiếng sủa" theo Boss; AI có thể thêm một câu.
- **Nếu hai yêu cầu chồng nhau**: huỷ yêu cầu cũ, chỉ giữ yêu cầu mới nhất.
- **Nếu phản hồi đến sau khi buổi đã chuyển cảnh**: bỏ.
- **Nếu người chơi cố dụ AI nói nội dung cấm (prompt injection qua lời nói)**: system prompt cố định, bộ lọc đầu ra, và AI không có quyền đổi điểm hay kết cục; câu vi phạm bị bỏ.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Owner Reaction | này ↔ | Soft (game chạy không cần AI) | yêu cầu/nhận câu |
| Situation & Choice | này ↔ | Soft | lời nói ↔ lựa chọn |
| Boss Traits | này ← | Soft | hồ sơ tính cách |
| Audio | này → | Soft | TTS |
| Save, Settings & Comfort | này ← | Soft | bật/tắt, quyền mic |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| AI_ENABLED | false | bool | Bật AI |
| AI_BUDGET_S | 3,0 | 1–5 | Pillar 3 (≤ 3 s) |
| AI_MAX_CHARS | 140 | 60–240 | Dễ đọc trong kính |
| AI_FAIL_LIMIT | 3 | 1–10 | Khi nào ngừng thử |
| MIC_MATCH_MIN | 0,6 | 0,4–0,9 | Độ khớp lời nói với nút |

## Visual/Audio Requirements

- Giọng TTS tiếng Việt, ấm; câu AI có nhãn nhỏ "chủ nói thêm" và biểu tượng micro khi đang nghe.
- Khi chờ AI: chủ vẫn diễn dáng viết sẵn, không có màn hình "đang nghĩ".
- Nút micro nhỏ trên thẻ tình huống, trạng thái: tắt / nghe (vòng sáng + âm "tách") / lỗi.

## Game Feel

- Phản hồi viết sẵn luôn trước; AI chỉ "bồi thêm".
- Không bao giờ chặn người chơi quá 3 s.

## UI Requirements

Nút micro, thông báo quyền mic một lần, mục "Giọng nói/AI" trong cài đặt (bật/tắt). Chi tiết ở `design/ux/` khi chạy `/ux-design`.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| Câu AI không đổi điểm | situation-choice.md, ending-collection.md | điểm lấy từ dữ liệu |
| Giới hạn 3 s | owner-reaction.md | `AI_WAIT_S = 3` |
| Hồ sơ tính cách | boss-traits.md | `trait` + thẻ |
| Phát TTS | audio.md | kênh giọng chủ |
| Bật/tắt AI | save-settings-comfort.md | cài đặt |

## Acceptance Criteria

- **GIVEN** AI tắt, **WHEN** chơi một ngày đầy đủ, **THEN** mọi phản ứng dùng thoại viết sẵn và game không gọi mạng.
- **GIVEN** máy chủ trả sau 2,5 s một câu hợp lệ, **WHEN** đang Scripted, **THEN** câu hiện dưới câu viết sẵn.
- **GIVEN** máy chủ trả sau 3,2 s, **WHEN** quá hạn, **THEN** câu bị bỏ, không hiện trễ.
- **GIVEN** phản hồi thiếu trường `line`, **WHEN** kiểm tra schema, **THEN** bỏ và không lỗi console.
- **GIVEN** phản hồi chứa từ bạo lực trong bộ kiểm thử, **WHEN** qua bộ lọc, **THEN** bị chặn.
- **GIVEN** 3 lỗi liên tiếp, **WHEN** lỗi thứ 3, **THEN** chuyển Off và hiện biểu tượng "AI tắt" ở cài đặt.
- **GIVEN** từ chối quyền mic, **WHEN** chơi, **THEN** vẫn chọn được bốn nút, nút mic ẩn.
- **GIVEN** nói lời không khớp, **WHEN** xử lý, **THEN** chủ nói "Hả?" viết sẵn và bốn nút không bị khóa.
- **GIVEN** bản `build:single`, **WHEN** tìm khóa API trong gói, **THEN** không có khóa nào.

## Open Questions

- Nhà cung cấp STT/TTS tiếng Việt và LLM: chọn trong giờ thi; ADR sẽ ghi.
- Nhận dạng tiếng sủa: chỉ gán nhãn hay phân loại (sủa to/nhỏ)? Bản đầu chỉ nhãn.
- Hạ tầng máy chủ nhẹ (miễn phí?): quyết ở ADR.

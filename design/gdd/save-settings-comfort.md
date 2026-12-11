# Save, Settings & Comfort

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 4 (Vui, ngắn, đọc được), Anti-pillar "không bắt buộc nói"
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: systems-designer, accessibility-specialist, gameplay-programmer not consulted — Lean mode. Review manually before production.

## Summary

Lưu bộ sưu tập kết cục và các cài đặt (âm lượng, cỡ chữ, phụ đề, kiểu xoay, vignette, bật/tắt AI) vào bộ nhớ cục bộ của trình duyệt, và gom các tùy chọn thoải mái/tiếp cận. Đây là phần giúp game chơi được cho nhiều người hơn và không mất bộ sưu tập khi tải lại trang.

> **Quick reference** — Layer: `Polish` · Priority: `Alpha` · Key deps: `Ending & Collection, UI Screens & HUD, Dog Controller & XR Input`

## Overview

Save, Settings & Comfort lưu hai thứ vào `localStorage` dưới khóa có tiền tố `pawspective.v1.`: (1) bộ sưu tập (danh sách id kết cục đã mở) và (2) cài đặt người chơi. Hệ thống cũng định nghĩa các tuỳ chọn tiếp cận: phụ đề, cỡ chữ, giảm chuyển động, kiểu xoay, vignette, tay thuận, chế độ đơn giản (ẩn số thân thiết), tắt AI/mic. Dữ liệu không rời máy người chơi.

## Detailed Design

### Core Rules

1. **Khóa lưu**: `pawspective.v1.collection` (mảng id kết cục: ví dụ `["chanh-vang-0","secret"]`) và `pawspective.v1.settings` (đối tượng cài đặt), kèm số phiên bản `version: 1`.
2. **Giá trị mặc định cài đặt**:

| Cài đặt | Mặc định | Giá trị |
|---|---|---|
| masterVolume | 0,7 | 0–1 |
| subtitles | bật | bật/tắt (bắt buộc bật nếu tắt tiếng) |
| textScale | 100% | 100/125/150 |
| reduceMotion | tắt | bật/tắt |
| turnMode | snap | snap / smooth |
| snapDegrees | 30 | 15–45 |
| vignette | bật (0,35) | tắt / 0,2 / 0,35 / 0,5 |
| dominantHand | phải | trái/phải |
| simpleMode | tắt | ẩn số thân thiết |
| aiEnabled | tắt | bật/tắt (cần máy chủ) |
| micEnabled | tắt | bật/tắt |

3. **Lưu ngay** khi mở kết cục mới hoặc đổi cài đặt (không có nút Lưu).
4. **Tải khi khởi động**: đọc, kiểm tra phiên bản và kiểu dữ liệu; trường lỗi dùng mặc định.
5. **Bộ sưu tập** chỉ thêm, không bao giờ xóa trừ khi người chơi bấm "Xóa dữ liệu" (có xác nhận hai bước).
6. **Tiếp cận**: mọi tuỳ chọn có hiệu lực ngay (không khởi động lại). Phụ đề luôn đủ nội dung; cỡ chữ phóng áp lên toàn bộ thẻ UI.
7. **Thoải mái VR**: vignette và xoay snap là mặc định; không có tùy chọn nào làm tăng nguy cơ say là mặc định.
8. **Không thu thập số liệu**: không gửi cài đặt hay bộ sưu tập ra ngoài.
9. **Menu Cài đặt** mở từ nút tạm dừng ở mọi cảnh và từ Title.

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| Loading | Khởi động | Đọc xong |
| Ready | Tải xong | Có thay đổi |
| Dirty | Cài đặt/kết cục đổi | Ghi xong |
| Unavailable | Bộ nhớ cục bộ bị chặn | — (chạy trong bộ nhớ) |

### Interactions with Other Systems

- **Ending & Collection** ↔ này: đọc/ghi các ô đã mở.
- **UI Screens & HUD** ↔ này: menu Cài đặt, cỡ chữ, phụ đề, giảm chuyển động.
- **Dog Controller & XR Input** ← này: kiểu xoay, vignette, tay thuận.
- **Audio** ← này: âm lượng, tắt tiếng.
- **AI Owner Service** ← này: bật/tắt AI, quyền mic.

## Formulas

**Số kết cục đã mở**

`unlockedCount = |collection ∩ ALL_ENDINGS|`, hiển thị `unlockedCount / 13`.

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| collection | string[] | 0–13 phần tử duy nhất | calculated | Kết cục đã mở |
| ALL_ENDINGS | string[13] | cố định | data file | 12 kết cục thường + `secret` |

**Output Range:** 0–13.
**Example:** `["chanh-vang-0","chanh-vang-0","secret"]` ⇒ loại trùng, `unlockedCount = 2`.

## Edge Cases

- **Nếu `localStorage` bị chặn hoặc đầy**: chạy trong bộ nhớ, hiện nhãn "chưa lưu được" ở bộ sưu tập; không lỗi.
- **Nếu dữ liệu lưu hỏng (JSON sai)**: bỏ phần hỏng, dùng mặc định, ghi đè khi có thay đổi tiếp; không sập.
- **Nếu phiên bản cao hơn bản hiện tại**: không đọc phần mới lạ, giữ nguyên dữ liệu khi lưu (không xóa trường lạ).
- **Nếu id kết cục không còn trong `ALL_ENDINGS`**: giữ nhưng không tính vào bộ đếm.
- **Nếu người chơi bấm "Xóa dữ liệu"**: hỏi xác nhận hai bước; xóa chỉ khóa `pawspective.v1.*`.
- **Nếu tắt tiếng bật mà phụ đề đang tắt**: bắt buộc bật phụ đề (xung đột được giải bằng bật phụ đề).
- **Nếu đổi tay thuận giữa cảnh**: áp ngay, tia trỏ chuyển tay.
- **Nếu hai tab cùng mở**: lần ghi sau thắng; bộ sưu tập ghép hợp (union) để không mất kết cục.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Ending & Collection | này ↔ | Soft | ô đã mở |
| UI Screens & HUD | này ↔ | Soft | menu, cỡ chữ, phụ đề |
| Dog Controller & XR Input | này → | Soft | xoay, vignette, tay thuận |
| Audio | này → | Soft | âm lượng |
| AI Owner Service | này → | Soft | bật/tắt, mic |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| SAVE_KEY_PREFIX | `pawspective.v1.` | cố định | Tương thích dữ liệu |
| Mặc định cài đặt | xem bảng | xem bảng | Thoải mái, tiếp cận |

## Visual/Audio Requirements

Không có yêu cầu riêng; menu Cài đặt theo thẻ kem (art bible Section 7).

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| 13 kết cục | ending-collection.md | `ALL_ENDINGS` |
| Xoay, vignette | dog-controller-xr-input.md | 30°, 0,35 |
| Âm lượng | audio.md | master 0,7 |
| Bật/tắt AI | ai-owner-service.md | `AI_ENABLED` |
| Cỡ chữ, phụ đề | ui-screens-hud.md | 100/125/150% |

## Acceptance Criteria

- **GIVEN** mở một kết cục mới, **WHEN** tải lại trang, **THEN** ô đó vẫn mở và bộ đếm giữ nguyên.
- **GIVEN** `localStorage` bị chặn, **WHEN** mở kết cục, **THEN** không lỗi, bộ sưu tập chạy trong phiên, hiện "chưa lưu được".
- **GIVEN** dữ liệu lưu là JSON sai, **WHEN** khởi động, **THEN** dùng mặc định và game chạy bình thường.
- **GIVEN** đổi cỡ chữ 150%, **WHEN** quay lại cảnh, **THEN** mọi thẻ UI đã phóng và không cắt chữ.
- **GIVEN** bật "Tắt tiếng", **WHEN** kiểm tra phụ đề, **THEN** phụ đề bắt buộc bật.
- **GIVEN** đổi tay thuận, **WHEN** trỏ, **THEN** tia xuất phát từ tay mới, ngay lập tức.
- **GIVEN** bộ sưu tập trùng id, **WHEN** tính bộ đếm, **THEN** loại trùng đúng.
- **GIVEN** "Xóa dữ liệu", **WHEN** xác nhận hai bước, **THEN** chỉ khóa `pawspective.v1.*` bị xóa, khóa khác không đụng.
- Mặc định mở lần đầu: vignette bật, snap 30°, AI tắt, mic tắt.

## Open Questions

- Có đồng bộ đám mây? Không (Full Vision: không cần).
- Chế độ một tay hoàn toàn? Chưa; cần kiểm trên Quest.

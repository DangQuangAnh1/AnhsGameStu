# Interaction Pattern Library

> **Status**: In Design (bản nháp tự động, chưa review độc lập)
> **Author**: Claude (autonomous, `/ux-design patterns`)
> **Last Updated**: 2026-12-11
> **Version**: 0.1
> **Engine**: Web — three.js 0.186.1
> **UI Framework**: Canvas 2D → CanvasTexture trên quad trong cảnh 3D (ADR-0004)
> **Related Documents**:
> - `design/art/art-bible.md` — Section 7 (UI/HUD), thẻ kem viền nâu
> - `design/accessibility-requirements.md`
> - `design/gdd/ui-screens-hud.md`, `design/ux/situation-card.md`
>
> **Template**: Interaction Pattern Library

> **Why this document exists**: nguồn duy nhất cho các hành vi tương tác dùng lại. Màn hình viết "dùng Button (Choice)" thay vì mô tả lại.

---

## Pattern Catalog

| Pattern | Category | Used In |
|---|---|---|
| Choice Button | Input | Thẻ tình huống (bốn lựa chọn) |
| World Card | Overlay | Tình huống, lời chủ, kết cục, bộ sưu tập |
| Ray Pointer | Navigation | Mọi thẻ trong kính |
| Keyboard/Mouse Fallback | Input | Máy tính |
| Reaction Subtitle | Feedback | Lời chủ, phụ đề AI |
| Locked Slot | Data Display | Bộ sưu tập kết cục |

---

### Choice Button

**Category**: Input
**Used In**: Thẻ tình huống

**Description**: nút lựa chọn lớn, bốn nút xếp cột, mỗi nút có số 1–4 và nhãn tối đa hai dòng.

**Specification**:
- Kích thước ≥ 28 cm rộng ở 2 m (≥ 8° theo art bible), khoảng cách ≥ 7 cm.
- Trạng thái: bình thường, trỏ (viền sáng + phóng 1,05), đã chọn (tick + viền đậm), khóa (xám, không phản hồi).
- Xác nhận bằng một lần bấm trigger/chuột/phím số; không giữ.
- Chọn một lần: sau khi chọn, các nút khác khóa.
- Accessibility: không chỉ dùng màu; tick và số; cỡ chữ theo cài đặt.

**When to Use**: chọn một trong N đáp án.
**When NOT to Use**: hành động cần giữ lâu hoặc kéo.

### World Card

**Category**: Overlay
**Used In**: tất cả thẻ

**Description**: tấm phẳng kem viền nâu bo tròn, đặt cố định trong thế giới cách mắt 1,5–2,5 m, hướng về người chơi.

**Specification**:
- World-anchored, không head-locked.
- Xuất hiện tức thì nếu giảm chuyển động bật; nếu không, nảy nhẹ ≤ 0,2 s.
- Nền đặc, không đổi sang tối vào ban đêm.
- Chỉ vẽ lại khi nội dung đổi (ADR-0004).

**When to Use**: mọi nội dung chơi trong kính.
**When NOT to Use**: nội dung ngoài kính (DOM) không dùng cho chơi.

### Ray Pointer

**Category**: Navigation
**Used In**: mọi thẻ trong kính

**Description**: tia từ tay cầm (tay thuận) tới thẻ; điểm giao uv xác định nút.

**Specification**:
- Tia hiển thị mảnh, đổi sáng khi trúng nút.
- Trigger xác nhận. Tay thuận đổi được ngay trong cài đặt.
- Không trúng thẻ nào thì tia mờ.

### Keyboard/Mouse Fallback

**Category**: Input
**Used In**: máy tính không có kính

**Specification**: phím 1–4 chọn lựa chọn tương ứng; chuột trỏ và bấm; Esc tạm dừng. Cùng thẻ 3D như trong kính (không có DOM riêng).

### Reaction Subtitle

**Category**: Feedback
**Used In**: lời chủ

**Specification**: câu viết sẵn hiện ≤ 0,3 s sau khi chọn; câu AI (nếu về kịp ≤ 3 s) hiện dưới với nhãn "chủ nói thêm"; phụ đề luôn bật khi tắt tiếng; thẻ không tự biến mất trước khi xác nhận.

### Locked Slot

**Category**: Data Display
**Used In**: bộ sưu tập kết cục

**Specification**: ô chưa mở xám be với "?" không lộ tiêu đề; mở lần đầu hiện nhãn "MỚI!" một lần.

---

## Gaps

- Menu tạm dừng và cài đặt chưa có pattern riêng (Slider, Toggle).
- Chưa quyết định cách hiển thị tia khi người chơi chưa có tay cầm (cử động đầu?).

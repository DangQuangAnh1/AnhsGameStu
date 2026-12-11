# Pet Town Shop

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 4 (Vui, ngắn, đọc được); Anti-pillar "không quảng cáo xen ngang"
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: economy-designer, game-designer not consulted — Lean mode. Review manually before production.

## Summary

Cửa hàng Pet Town (buổi Trưa) có một kệ hàng hiện một hai sản phẩm thật (Shopify) làm đồ vật trong cảnh. Người chơi tự chọn xem; không bao giờ có quảng cáo chen ngang, và game không bán gì trong kính. Đây là lớp thêm, cắt đầu tiên khi trễ.

> **Quick reference** — Layer: `Feature` · Priority: `Full Vision` · Key deps: `Day Flow & Scenes, Situation & Choice`

## Overview

Cảnh Pet Town có một kệ hiển thị tối đa hai sản phẩm (tên, giá, ảnh đơn giản) lấy từ cửa hàng Shopify của đội (hoặc dữ liệu giả "Hàng demo" khi chưa kết nối). Lựa chọn đồ chơi ở tình huống Trưa (Xương gặm, Bóng chít chít, Gà cao su, Cắp dép) là phần của Situation & Choice; kệ hàng là phần **trang trí tương tác tùy chọn** bên cạnh. Chọn một sản phẩm trên kệ chỉ mở thẻ thông tin với mã QR và liên kết để xem trên điện thoại sau; không có thanh toán, không có quảng cáo chen lúc đang chơi.

## Detailed Design

### Core Rules

1. **Hiển thị**: tối đa `SHELF_MAX = 2` sản phẩm; mỗi sản phẩm là một vật 3D (xương, bóng) trên kệ, có bảng giá kem nhỏ.
2. **Dữ liệu**: `data/story.json` → `shop` (mặc định: "Xương gặm da bò" 59.000đ, "Bóng chít chít" 35.000đ, ghi "Hàng demo"); nếu có Shopify, lấy qua máy chủ nhẹ (cùng cổng với AI) với giới hạn 2 mục; lỗi ⇒ dữ liệu mặc định.
3. **Tương tác tùy chọn**: người chơi trỏ vào sản phẩm → thẻ thông tin (tên, giá, ảnh, nhãn "Hàng demo" nếu là dữ liệu mẫu, QR + liên kết); không chọn thì không có gì xảy ra.
4. **Không có mua trong kính**: không nhập thẻ, không đăng nhập, không thanh toán; chỉ QR/liên kết xem trên điện thoại.
5. **Không quảng cáo chen ngang**: kệ không bao giờ hiện thẻ tự động, không nhấp nháy, không âm thanh thu hút; không ảnh hưởng điểm hay kết cục.
6. **Không ảnh hưởng luật chơi**: sản phẩm không đổi điểm; chỉ là bối cảnh (Anti-Pillar).
7. **Minh bạch**: thẻ ghi rõ "Sản phẩm của đội làm game" khi là hàng thật; ghi "Hàng demo" khi là mẫu.
8. **Bỏ được hoàn toàn**: cờ `shopEnabled = false` ẩn kệ mà không đổi cảnh nào khác.

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| Hidden | `shopEnabled = false` | Bật cờ |
| Shelf | Cảnh Pet Town sẵn sàng | Rời cảnh |
| InfoCard | Trỏ + xác nhận một sản phẩm | Đóng thẻ / rời cảnh |

### Interactions with Other Systems

- **Day Flow & Scenes**: cảnh 2 dựng kệ.
- **Situation & Choice**: cùng cảnh; kệ không can thiệp lựa chọn.
- **UI Screens & HUD**: thẻ thông tin sản phẩm.
- **AI Owner Service / máy chủ nhẹ**: nguồn dữ liệu Shopify (nếu có).
- **World & Asset Loading**: mô hình xương, bóng, kệ.

## Formulas

Hệ thống không định nghĩa quy tắc số (giá chỉ hiển thị, không tính toán). Định dạng giá: `formatPrice(v) = nghìn có dấu chấm + "đ"` (ví dụ 59000 ⇒ "59.000đ").

## Edge Cases

- **Nếu Shopify không trả lời trong 2 s**: dùng dữ liệu mẫu, nhãn "Hàng demo".
- **Nếu sản phẩm thiếu ảnh hoặc tên**: bỏ sản phẩm đó khỏi kệ; nếu trống cả hai thì ẩn kệ.
- **Nếu có hơn 2 sản phẩm**: chỉ lấy 2 đầu.
- **Nếu người chơi trỏ vào kệ lúc Situation đang mở**: bỏ qua cho đến khi Situation kết thúc.
- **Nếu giá không phải số hợp lệ**: hiện "Liên hệ".
- **Nếu QR không tạo được**: chỉ hiện liên kết ngắn; không lỗi.
- **Nếu `shopEnabled = false`**: bố cục cảnh không đổi (kệ trống được thay bằng đồ trang trí).

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Day Flow & Scenes | này ← | Soft | cảnh 2 |
| Situation & Choice | này ↔ | Soft | cùng cảnh, không ảnh hưởng |
| UI Screens & HUD | này → | Soft | thẻ sản phẩm |
| World & Asset Loading | này ← | Soft | mô hình |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| SHELF_MAX | 2 | 0–2 | Số sản phẩm |
| shopEnabled | true | bool | Bật/tắt kệ |
| SHOP_FETCH_TIMEOUT_S | 2 | 1–5 | Chờ dữ liệu |

## Visual/Audio Requirements

- Kệ gỗ `#C98A5B`, mái hiên đỏ gạch có sọc kem (art bible Section 6), sản phẩm là hero bão hòa trên nền kem.
- Bảng giá kem viền nâu; không phát sáng, không nhấp nháy.
- Âm: chỉ "tách" của UI khi trỏ vào.

## Game Feel

- Kệ là phần thưởng cho người tò mò, không bao giờ cản trở lựa chọn chính.

## UI Requirements

Thẻ thông tin có tên, giá, ảnh, nhãn, QR; nút Đóng lớn. Chi tiết ở `design/ux/` khi chạy `/ux-design`. 📌 **UX Flag — Pet Town Shop**: thẻ sản phẩm là UI mới, thêm vào spec `/ux-design`.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| Lựa chọn Pet Town | situation-choice.md | bảng điểm Trưa |
| Cảnh 2 | day-flow-scenes.md | màu kem, NPC ông chủ tiệm |
| Quy tắc không quảng cáo | game-concept.md (Anti-Pillars) | không chen ngang |
| Mái hiên sọc kem | art-bible.md Section 4, 6 | tránh nhầm đỏ/nâu |

## Acceptance Criteria

- **GIVEN** `shopEnabled = true`, **WHEN** cảnh Pet Town hiện, **THEN** kệ có đúng 2 sản phẩm (hoặc ít hơn nếu dữ liệu ít hơn), không tự mở thẻ nào.
- **GIVEN** trỏ và xác nhận một sản phẩm, **WHEN** thẻ hiện, **THEN** có tên, giá định dạng "59.000đ", nhãn "Hàng demo" và liên kết/QR; không có nút thanh toán.
- **GIVEN** Shopify lỗi, **WHEN** tải kệ, **THEN** dùng dữ liệu mẫu trong ≤ 2 s và không có lỗi trên console.
- **GIVEN** bất kỳ cách tương tác với kệ, **WHEN** kết thúc ngày, **THEN** điểm ngày và kết cục không đổi so với không tương tác.
- **GIVEN** `shopEnabled = false`, **WHEN** vào cảnh, **THEN** không có kệ sản phẩm, cảnh vẫn chạy bình thường.
- **GIVEN** cả ngày chơi, **WHEN** đếm sự kiện hiển thị thẻ tự động của kệ, **THEN** bằng 0.

## Open Questions

- Có Shopify thật trong 24 giờ thi không? Mặc định dữ liệu mẫu.
- Hình thức xem sau trên điện thoại: QR hay chỉ liên kết ngắn? Quyết khi làm UX.

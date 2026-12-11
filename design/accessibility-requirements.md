# Accessibility Requirements

> **Status**: In Design (bản nháp tự động, chưa review độc lập)
> **Author**: Claude (autonomous, `/ux-design accessibility`); tier do người dùng xác nhận sau
> **Last Updated**: 2026-12-11
> **Accessibility Tier Target**: Standard (điều chỉnh cho VR, xem bên dưới)
> **Platform(s)**: Meta Quest 3 (WebXR trình duyệt), máy tính (trình duyệt, không có kính)
> **External Standards Targeted**:
> - WCAG 2.1 Level AA (chỉ phần chữ và tương phản; chưa kiểm thử chính thức)
> - AbleGamers CVAA Guidelines: Không
> - Xbox Accessibility Guidelines (XAG): Không
> - PlayStation Accessibility: Không
> - Apple / Google Accessibility Guidelines: N/A
> **Accessibility Consultant**: None engaged
> **Linked Documents**: `design/gdd/systems-index.md`, `design/gdd/save-settings-comfort.md`, `design/gdd/ui-screens-hud.md`, `design/art/art-bible.md` (Section 7)
> **Template**: Accessibility Requirements

> **Why this document exists**: cam kết trợ năng toàn dự án. Chi tiết từng màn hình nằm ở UX spec. Nếu một tính năng mâu thuẫn với cam kết ở đây, sửa tính năng.

---

## Accessibility Tier Definition

### Tier Definitions

| Tier | Core Commitment |
|------|----------------|
| **Basic** | Chữ đọc được; không dựa vào màu duy nhất; âm lượng chỉnh được; không nguy cơ nhạy sáng. |
| **Standard** | Basic + phụ đề, chỉnh cỡ chữ, không có thao tác giới hạn thời gian không thể kéo dài, ít nhất một cách bù cho mù màu. |
| **Comprehensive** | Standard + giảm chuyển động, chỉ báo nhìn thấy cho mọi âm thanh quan trọng, bố cục HUD tùy chỉnh. |
| **Exemplary** | Comprehensive + tùy biến phụ đề sâu, chế độ tương phản cao, kiểm toán bên thứ ba. |

### This Project's Commitment

**Target Tier**: Standard

**Rationale**: game là một lần chơi ngắn (≤ 8 phút một ngày) trong VR, người chơi phổ thông, làm trong 24 giờ thi. Rào cản lớn nhất ở VR là say chuyển động và đọc chữ ở khoảng cách 2 m, nên phần thoải mái VR (vignette, snap turn, camera thấp ổn định) được nâng lên mức ưu tiên cao hơn tier Standard thông thường. Không hứa điều chỉnh sâu (tùy biến phụ đề, tương phản cao) vì không đủ thời gian kiểm thử.

**Features explicitly in scope (beyond tier baseline)**:
- Giảm chuyển động (tắt nảy thẻ, vignette bật mặc định) — vì VR dễ gây say.
- Chọn bằng phím 1–4 hoặc chuột trên máy tính — vì không phải ai cũng có kính hay tay cầm.

**Features explicitly out of scope**:
- Trình đọc màn hình, tùy biến phụ đề sâu, chế độ tương phản cao — không đủ thời gian; ghi ở Known Intentional Limitations.

---

## Visual Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---------|-------------|-------|--------|---------------------|
| Cỡ chữ thân thẻ | Standard | Mọi thẻ UI | Not Started | ≥ 1,5° tại 2 m (≥ 5,2 cm cao); tiêu đề ≥ 2,5° (8,7 cm). Chưa kiểm trên Quest. |
| Cỡ chữ người dùng chỉnh | Standard | Mọi thẻ UI | Not Started | 100/125/150%, không cắt chữ ở 150% (GDD save-settings-comfort). |
| Tương phản chữ | Standard | Chữ trên thẻ kem | Not Started | Chữ nâu đậm trên kem; mục tiêu ≥ 4,5:1 (đo bằng công cụ khi chốt màu). Thẻ không tối theo ban đêm (art bible). |
| Tương phản phụ đề | Standard | Lời chủ | Not Started | Thẻ nền đặc, không chữ trên nền trong suốt. |
| Không dùng màu làm tín hiệu duy nhất | Basic | Nút lựa chọn | Not Started | Trạng thái "đã chọn" có dấu tick và phóng 1,05, không chỉ đổi màu. Nút có số 1–4. |
| Chế độ mù màu | Standard | Toàn game | Not Started | Không cần chế độ riêng nếu đạt kiểm toán bên dưới (không dựa vào màu); kiểm bằng mô phỏng. |
| Cảnh báo nhấp nháy | Basic | Toàn game | Not Started | Không có hiệu ứng nhấp nháy > 3 lần/giây; nếu có tia sáng "ting" thì không chớp. |
| Giảm chuyển động | Standard | Chuyển cảnh, thẻ, rung | Not Started | Bật: thẻ hiện tức thì, không nảy, không rung camera. |
| Phụ đề bật/tắt | Basic | Mọi giọng nói | Not Started | Mặc định BẬT (có AI giọng); tắt tiếng thì bắt buộc bật. |

### Color-as-Only-Indicator Audit

| Location | Color Signal | What It Communicates | Non-Color Backup | Status |
|----------|-------------|---------------------|-----------------|--------|
| Nút lựa chọn | viền sáng khi trỏ | đang trỏ | phóng 1,05 + con trỏ tia | Planned |
| Nút lựa chọn | viền đậm khi chọn | đã chọn | dấu tick | Planned |
| Ô kết cục chưa mở | xám be | chưa mở | dấu "?" | Planned |
| Ô kết cục mới | nhãn màu | mới mở | chữ "MỚI!" | Planned |
| Mức affinity | màu thanh | mức hợp nhau | chữ mô tả (vd. "Dễ thương nhưng hơi phiền") | Planned |

---

## Motor Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---------|-------------|-------|--------|---------------------|
| Chọn không cần tay cầm | Standard | Cảnh chọn | Not Started | Phím 1–4 hoặc chuột trên máy tính; trong kính dùng tia trỏ + trigger. |
| Tay thuận | Standard | Tia trỏ | Not Started | Đổi trái/phải trong cài đặt, có hiệu lực ngay. |
| Không giữ nút lâu | Standard | Toàn game | Not Started | Không có thao tác giữ/nhấn liên tục; xác nhận bằng một lần bấm. |
| Không giới hạn thời gian | Standard | Cảnh chọn | Not Started | Không giờ đếm ngược; chỉ nhắc nhẹ sau 60 s, không tự chọn. Mini-game 60 s là ngoại lệ (có thể bỏ qua). |
| Ngưỡng cần analog | Standard | Di chuyển | Not Started | Vùng chết 0,15 (xem GDD controller). |
| Chơi ngồi hoặc đứng | Standard | Quest | Not Started | Tham chiếu local-floor, camera 0,45 m không phụ thuộc chiều cao người chơi. |
| Nhặt bóng có thể bỏ qua | Comprehensive | Buổi chiều | Not Started | Cho phép bỏ qua; kết quả 0 điểm nhặt bóng nhưng không chặn ngày. Cần quyết định thiết kế. |

---

## Cognitive Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---------|-------------|-------|--------|---------------------|
| Chọn một trong bốn, không lỗi sai | Standard | Cảnh chọn | Not Started | Không có lựa chọn "thua"; điểm 0–3 chỉ đổi kết cục. |
| Hướng dẫn rõ | Standard | Mỗi cảnh | Not Started | Mũi tên chỉ NPC sau 40 s. |
| Chữ ngắn | Standard | Nhãn lựa chọn | Not Started | Tối đa 2 dòng ở cỡ chữ thân (test dữ liệu). |
| Không ép đọc nhanh | Standard | Lời chủ | Not Started | Thẻ không tự biến mất khi chưa xác nhận. |
| Tạm dừng | Standard | Toàn game | Not Started | Có thể mở menu tạm dừng bất kỳ lúc. |

---

## Auditory Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---------|-------------|-------|--------|---------------------|
| Âm lượng riêng: nhạc, hiệu ứng, giọng | Basic | Cài đặt | Not Started | Ba thanh trượt. |
| Phụ đề cho giọng chủ | Basic | Lời chủ | Not Started | Luôn có chữ (câu viết sẵn). |
| Cue nhìn thấy cho mọi âm quan trọng | Comprehensive | Âm hiệu ứng | Not Started | Mỗi sự kiện âm có cue nhìn (GDD audio). |
| Ducking khi chủ nói | Standard | Audio | Not Started | Nhạc nền giảm ≥ 7 dB. |

### Gameplay-Critical SFX Audit

| Sound | Meaning | Visual Backup | Status |
|-------|---------|---------------|--------|
| "ting" khi nhặt bóng | điểm | số tăng + hạt sáng | Planned |
| Chủ nói | phản ứng | thẻ lời chủ | Planned |
| Tiếng chuông cửa/trộm (tối) | sự kiện cảnh | chủ ý nhìn về phía cửa | Planned |

---

## Platform Accessibility API Integration

| Platform | API / Standard | Features Integrated | Status |
|----------|---------------|--------------------|-|
| Quest 3 (WebXR) | Không có API trợ năng được kiểm chứng ở repo | NOT SOURCEABLE | Not Assessed |
| Máy tính | Phím tắt chuẩn | Phím 1–4, chuột | Planned |

> NOT SOURCEABLE: engine-reference không có WebXR; không khẳng định tính năng trợ năng của Quest từ trí nhớ.

---

## Per-Feature Accessibility Matrix

| System | Visual | Motor | Cognitive | Auditory | Status |
|--------|--------|-------|-----------|----------|--------|
| Dog Controller & XR Input | vignette, camera thấp | tay thuận, snap turn | — | — | Planned |
| Situation & Choice | tick + số, cỡ chữ | phím 1–4, tia trỏ | 4 lựa chọn, chữ ngắn | phụ đề | Planned |
| Owner Reaction | thẻ nền đặc | — | không tự biến mất | phụ đề | Planned |
| Ending & Collection | "?" và "MỚI!" | — | — | — | Planned |
| Ball Fetch | cue nhìn | có thể bỏ qua | — | cue "ting" nhìn thấy | Planned |
| UI Screens & HUD | cỡ chữ, tương phản | tay thuận | tạm dừng | — | Planned |
| Audio | — | — | — | ba thanh âm lượng, ducking | Planned |
| Save/Settings & Comfort | tất cả tùy chọn | tay thuận | — | tắt tiếng + phụ đề | Planned |

---

## Accessibility Test Plan

| Feature | Test Method | Pass Criteria | Responsible | Status |
|---------|------------|---------------|-------------|--------|
| Cỡ chữ ở 2 m | Đo trên Quest 3 | chữ thân ≥ 5,2 cm | dev | Not Started |
| Tương phản | Công cụ đo tương phản trên giá trị màu chốt | ≥ 4,5:1 | dev | Not Started |
| Mù màu | Mô phỏng ba loại trên ảnh chụp | mọi tín hiệu còn phân biệt được | dev | Not Started |
| Giảm chuyển động | Bật và quan sát | không nảy, không rung | dev | Not Started |
| Chơi không tay cầm | Máy tính, chỉ bàn phím/chuột | hoàn thành một ngày | dev | Not Started |
| Say chuyển động | Người thử 10 phút trên Quest | không khó chịu rõ rệt | người dùng | Not Started |

---

## Known Intentional Limitations

| Feature | Tier | Why Not Included | Mitigation |
|---------|------|-----------------|------------|
| Trình đọc màn hình | Comprehensive | Không có API kiểm chứng trong repo, 24 giờ | Phụ đề + cue nhìn thấy |
| Tùy biến phụ đề sâu | Exemplary | Không đủ thời gian | Cỡ chữ 100/125/150% |
| Chế độ tương phản cao | Exemplary | Không đủ thời gian | Thẻ nền đặc, tương phản mặc định cao |
| Kiểm toán bên thứ ba | Exemplary | Không có ngân sách | Test plan nội bộ |

---

## Audit History

| Date | Auditor | Scope | Findings | Status |
|------|---------|-------|----------|--------|
| — | — | chưa có | — | — |

---

## External Resources

- WCAG 2.1 (tương phản chữ)
- Ghi chú: chưa tra tài liệu trợ năng Quest/WebXR (NOT SOURCEABLE).

---

## Open Questions

- Người dùng xác nhận tier Standard? (Claude tự chọn ở chế độ autonomous)
- Nhặt bóng có cho bỏ qua không? (cần quyết định thiết kế)
- Ngưỡng 1,5° và 8° có đọc được trên Quest thật không? (chưa đo)

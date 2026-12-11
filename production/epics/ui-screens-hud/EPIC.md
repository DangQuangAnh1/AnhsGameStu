# Epic: UI Screens & HUD

> **Layer**: Presentation
> **GDD**: design/gdd/ui-screens-hud.md
> **Architecture Module**: ui
> **Status**: Ready
> **Stories**: 3 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống UI Screens & HUD theo `design/gdd/ui-screens-hud.md` và mô-đun `ui` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: MEDIUM.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0001: WebXR bằng three.js trực tiếp (không dùng IWSDK ở bản đầu) | Accepted | MEDIUM |
| ADR-0004: Giao diện là canvas texture trong thế giới 3D | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-ui-001 | Thẻ world-anchored ở 2 m: chữ thân ≥ 1,5° (5,2 cm), tiêu đề ≥ 2,5°, nút ≥ 8° | ADR-0004 ✅ |
| TR-ui-002 | Cùng thẻ trên máy tính; trỏ bằng chuột hoặc phím 1–4 | ADR-0001, ADR-0004 ✅ |
| TR-ui-003 | Vẽ canvas chỉ khi nội dung đổi; khung ≤ 13,9 ms; phông dự phòng khi Baloo 2 chưa tải | ADR-0004 ✅ |
| TR-ui-004 | Trạng thái nút không chỉ khác màu (tick, phóng 1,05); giảm chuyển động tắt nảy | ADR-0004 ✅ |

Untraced: None. Covered by Accepted ADRs: 4 / 4.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/ui-screens-hud.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Thẻ canvas trên quad và hitTest theo uv | UI | Ready | ADR-0004 |
| 002 | Chọn bằng tia trỏ, chuột và phím 1–4 | Integration | Ready | ADR-0001, ADR-0004 |
| 003 | Trạng thái nút (tick, phóng 1,05) và giảm chuyển động | UI | Ready | ADR-0004 |

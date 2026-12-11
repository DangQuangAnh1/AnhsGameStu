# Epic: Dog Controller & XR Input

> **Layer**: Foundation
> **GDD**: design/gdd/dog-controller-xr-input.md
> **Architecture Module**: input
> **Status**: Ready
> **Stories**: 4 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống Dog Controller & XR Input theo `design/gdd/dog-controller-xr-input.md` và mô-đun `input` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: HIGH.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0001: WebXR bằng three.js trực tiếp (không dùng IWSDK ở bản đầu) | Accepted | HIGH |
| ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-input-001 | Camera cao 0,45 m so với sàn trên Quest và máy tính | ADR-0001 ✅ |
| TR-input-002 | Di chuyển analog theo tốc độ Boss, vùng chết, trượt dọc tường (bodyRadius) | ADR-0001, ADR-0002 ✅ |
| TR-input-003 | Phát enteredInteractZone đúng một lần khi vào bán kính 1,6 m | ADR-0002 ✅ |
| TR-input-004 | Chạy được không có WebXR (WASD + chuột), cùng đường nhập liệu InputSource | ADR-0001 ✅ |
| TR-input-005 | Vignette 0,35 khi chạy tối đa; snap turn 30°; controller < 0,5 ms/khung | ADR-0001 ✅ |

Untraced: None. Covered by Accepted ADRs: 5 / 5.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/dog-controller-xr-input.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Nhập liệu máy tính và camera 0,45 m | Logic | Ready | ADR-0001 |
| 002 | Di chuyển theo Boss, vùng chết, trượt dọc tường | Logic | Ready | ADR-0001, ADR-0002 |
| 003 | Vùng tương tác và khóa di chuyển | Logic | Ready | ADR-0002 |
| 004 | Phiên WebXR trên Quest 3 (spike): vào kính, cần, 72 Hz | Integration | Ready | ADR-0001 |

# Epic: Day Flow & Scenes

> **Layer**: Core
> **GDD**: design/gdd/day-flow-scenes.md
> **Architecture Module**: day
> **Status**: Ready
> **Stories**: 3 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống Day Flow & Scenes theo `design/gdd/day-flow-scenes.md` và mô-đun `day` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: LOW.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-day-001 | Thứ tự bốn buổi cố định Bếp → Pet Town → Sân → Phòng khách rồi Kết cục | ADR-0002 ✅ |
| TR-day-002 | Mở Situation ≤ 0,5 s khi vào vùng; khóa di chuyển trong Situation | ADR-0002 ✅ |
| TR-day-003 | Mũi tên chỉ hướng sau 40 s, NPC tự bước tới sau 90 s; chuyển cảnh sau 1,5 s ± 0,1 | ADR-0002 ✅ |
| TR-day-004 | Gửi Ending mảng bốn kết quả theo thứ tự cảnh; một ngày ≤ 8 phút | ADR-0002 ✅ |

Untraced: None. Covered by Accepted ADRs: 4 / 4.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/day-flow-scenes.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Máy trạng thái bốn buổi | Logic | Ready | ADR-0002 |
| 002 | Mở Situation, khóa chó, gợi ý 40 s / NPC tự đến 90 s | Logic | Ready | ADR-0002 |
| 003 | Gửi mảng bốn kết quả cho Ending | Integration | Ready | ADR-0002 |

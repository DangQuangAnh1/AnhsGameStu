# Epic: Ending & Collection

> **Layer**: Feature
> **GDD**: design/gdd/ending-collection.md
> **Architecture Module**: ending
> **Status**: Ready
> **Stories**: 3 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống Ending & Collection theo `design/gdd/ending-collection.md` và mô-đun `ending` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: LOW.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection | Accepted | LOW/MEDIUM |
| ADR-0003: Nội dung điều khiển bằng dữ liệu JSON | Accepted | LOW/MEDIUM |
| ADR-0004: Giao diện là canvas texture trong thế giới 3D | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-ending-001 | Bậc từ tổng điểm theo ngưỡng [10,7,4,0]; kết cục bí mật [3,3,—,3] | ADR-0002, ADR-0003 ✅ |
| TR-ending-002 | 13 kết cục (3 Boss × 4 bậc + bí mật), mỗi ô có title và text | ADR-0003 ✅ |
| TR-ending-003 | Bộ sưu tập mở một lần, nhãn MỚI!, ô khóa che tiêu đề | ADR-0004 ✅ |

Untraced: None. Covered by Accepted ADRs: 3 / 3.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/ending-collection.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Tính bậc và kết cục bí mật | Logic | Ready | ADR-0002, ADR-0003 |
| 002 | Dữ liệu 13 kết cục | Config/Data | Ready | ADR-0003 |
| 003 | Thẻ bộ sưu tập: ô khóa, MỚI!, bộ đếm | UI | Ready | ADR-0004 |

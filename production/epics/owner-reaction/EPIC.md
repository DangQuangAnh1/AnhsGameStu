# Epic: Owner Reaction

> **Layer**: Feature
> **GDD**: design/gdd/owner-reaction.md
> **Architecture Module**: owner
> **Status**: Ready
> **Stories**: 3 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống Owner Reaction theo `design/gdd/owner-reaction.md` và mô-đun `owner` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: LOW.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection | Accepted | LOW/MEDIUM |
| ADR-0003: Nội dung điều khiển bằng dữ liệu JSON | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-owner-001 | Phản ứng viết sẵn hiện ≤ 0,3 s kể cả khi AI tắt | ADR-0002, ADR-0003 ✅ |
| TR-owner-002 | affinity = round(100*Σpoints/(3k)) và bốn mức chữ 80/55/30/0 | ADR-0002 ✅ |
| TR-owner-003 | Không có thoại bạo lực/xúc phạm: kiểm dữ liệu bằng danh sách từ cấm | ADR-0003 ✅ |

Untraced: None. Covered by Accepted ADRs: 3 / 3.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/owner-reaction.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Phản ứng viết sẵn ≤ 0,3 s và pose mặc định | Logic | Ready | ADR-0002, ADR-0003 |
| 002 | Tính độ hợp nhau (affinity) và bốn mức chữ | Logic | Ready | ADR-0002 |
| 003 | Kiểm dữ liệu thoại bằng danh sách từ cấm | Config/Data | Ready | ADR-0003 |

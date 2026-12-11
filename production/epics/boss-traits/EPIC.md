# Epic: Boss Traits

> **Layer**: Core
> **GDD**: design/gdd/boss-traits.md
> **Architecture Module**: boss
> **Status**: Ready
> **Stories**: 2 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống Boss Traits theo `design/gdd/boss-traits.md` và mô-đun `boss` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: LOW.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection | Accepted | LOW/MEDIUM |
| ADR-0003: Nội dung điều khiển bằng dữ liệu JSON | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-boss-001 | Ba bản ghi Boss trong dữ liệu: speedMultiplier 1,3/1,0/0,7, chênh ≥ 0,3, bodyRadius | ADR-0003 ✅ |
| TR-boss-002 | Thiếu trường thì dùng mặc định 1,0 và cảnh báo, không dừng game | ADR-0003 ✅ |
| TR-boss-003 | Đặc tính riêng: đuổi đuôi 4 s (Chanh Vàng), vùng tương tác +0,6 m (Thầy Đồ), bonusSeconds (Bánh Bao) | ADR-0002, ADR-0003 ✅ |

Untraced: None. Covered by Accepted ADRs: 3 / 3.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/boss-traits.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Ba bản ghi Boss trong dữ liệu và mặc định an toàn | Config/Data | Ready | ADR-0003 |
| 002 | Đặc tính riêng của từng Boss | Logic | Ready | ADR-0002, ADR-0003 |

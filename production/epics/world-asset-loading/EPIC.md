# Epic: World & Asset Loading

> **Layer**: Foundation
> **GDD**: design/gdd/world-asset-loading.md
> **Architecture Module**: world
> **Status**: Ready
> **Stories**: 4 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống World & Asset Loading theo `design/gdd/world-asset-loading.md` và mô-đun `world` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: MEDIUM.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0003: Nội dung điều khiển bằng dữ liệu JSON | Accepted | LOW/MEDIUM |
| ADR-0005: Nguồn tài sản 3D và quy tắc cuộc thi 24 giờ | Accepted | LOW/MEDIUM |
| ADR-0008: Ngân sách hiệu năng Quest 3 và cách đo | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-world-001 | Cảnh ≤ 25 000 tam giác và ≤ 100 draw call; đo bằng bộ đếm trong game | ADR-0008 ✅ |
| TR-world-002 | Tài sản nạp theo id từ data/scenes; thiếu tệp thì thay hộp #EADBC3, trạng thái Degraded | ADR-0003, ADR-0005 ✅ |
| TR-world-003 | Cảnh sẵn sàng ≤ 3 s; giải phóng tài sản khi rời cảnh; texture+mesh ≤ 128 MB (trần 512 MB) | ADR-0008 ✅ |
| TR-world-004 | JSON cảnh sai thì hiện thẻ lỗi có Thử lại, không treo | ADR-0003 ✅ |

Untraced: None. Covered by Accepted ADRs: 4 / 4.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/world-asset-loading.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Bus sự kiện, Rng có seed và loadAll() | Logic | Ready | ADR-0002, ADR-0003 |
| 002 | Nạp tài sản theo id, hộp thay thế, provenance | Integration | Ready | ADR-0003, ADR-0005 |
| 003 | Bộ đếm ngân sách cảnh và giải phóng khi rời cảnh | Integration | Ready | ADR-0008 |
| 004 | Kiểm tra bản nộp: khóa bí mật và tài sản hợp lệ | Config/Data | Ready | ADR-0005, ADR-0009 |

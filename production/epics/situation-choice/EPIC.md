# Epic: Situation & Choice

> **Layer**: Feature
> **GDD**: design/gdd/situation-choice.md
> **Architecture Module**: situation
> **Status**: Ready
> **Stories**: 2 stories (xem bảng ## Stories)

## Overview

Triển khai hệ thống Situation & Choice theo `design/gdd/situation-choice.md` và mô-đun `situation` trong `docs/architecture/architecture.md`. Mã logic theo ADR-0002 (mô-đun thuần, bus sự kiện), dữ liệu theo ADR-0003. Độ rủi ro engine: LOW.

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
|-----|------------------|-------------|
| ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection | Accepted | LOW/MEDIUM |
| ADR-0003: Nội dung điều khiển bằng dữ liệu JSON | Accepted | LOW/MEDIUM |
| ADR-0004: Giao diện là canvas texture trong thế giới 3D | Accepted | LOW/MEDIUM |

## GDD Requirements

| TR-ID | Requirement | ADR Coverage |
|-------|-------------|--------------|
| TR-situation-001 | Mỗi cảnh chọn có đúng 4 lựa chọn điểm 0–3 từ data/story.json | ADR-0003 ✅ |
| TR-situation-002 | SceneResult phát đúng một lần; phím 1–4 và tia trỏ cùng chọn được | ADR-0002, ADR-0004 ✅ |
| TR-situation-003 | Kết cục buổi khác nhau theo Boss với cùng lựa chọn (kiểm trên dữ liệu) | ADR-0003 ✅ |

Untraced: None. Covered by Accepted ADRs: 3 / 3.

## Definition of Done

- Every story implemented, reviewed and closed with `/story-done`
- Every acceptance criterion of design/gdd/situation-choice.md verified
- Logic and Integration stories have passing tests in the test root
- Visual/Feel and UI stories have retained screenshots in `production/qa/evidence/`
  (a lead sign-off too for Visual/Feel)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Dữ liệu tình huống và SceneResult | Logic | Ready | ADR-0002, ADR-0003 |
| 002 | Kết cục buổi khác nhau theo Boss (dữ liệu) | Config/Data | Ready | ADR-0003 |

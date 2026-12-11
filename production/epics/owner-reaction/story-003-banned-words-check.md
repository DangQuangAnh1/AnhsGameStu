# Story 003: Kiểm dữ liệu thoại bằng danh sách từ cấm

> **Epic**: Owner Reaction
> **Status**: Complete
> **Layer**: Feature
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/owner-reaction.md`
**Requirement**: `TR-owner-003`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0003: Nội dung điều khiển bằng JSON
**ADR Decision Summary**: Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Kiểm cách Vite 8 nhập JSON và đóng gói build:single.

**Control Manifest Rules (this layer)**:
- Required: Luật chơi là hàm thuần kiểm bằng Vitest; thoại và dữ liệu ở JSON
- Forbidden: Không viết thoại hay điểm trong mã
- Guardrail: Không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/owner-reaction.md`, scoped to this story:*

- [ ] Không có câu thoại nào chứa nội dung bạo lực hay xúc phạm theo danh sách từ cấm trong test

---

## Implementation Notes

Danh sách từ cấm ở data/config.json; test quét data/story.json.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- tests/unit/owner/banned-words.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Config/Data
**Required evidence**:
- Config/Data: smoke check pass (`production/qa/smoke-*.md`) và test dữ liệu nếu có

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/owner-reaction/story-001-scripted-reaction.md`
- Unlocks: None

# Story 002: Dữ liệu 13 kết cục

> **Epic**: Ending & Collection
> **Status**: Complete
> **Layer**: Feature
> **Type**: Config/Data
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/ending-collection.md`
**Requirement**: `TR-ending-002`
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

*From GDD `design/gdd/ending-collection.md`, scoped to this story:*

- [ ] Dữ liệu endings đủ 12 ô thường + bí mật; mỗi cặp (Boss, bậc) có title và text không rỗng

---

## Implementation Notes

Nội dung tiếng Việt trong data/story.json; id kết cục bossId-tier hoặc secret.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- data/story.json
- tests/unit/ending/endings-data.test.ts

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

- Depends on: `production/epics/ending-collection/story-001-tier-and-secret.md`
- Unlocks: `production/epics/ending-collection/story-003-collection-view.md`

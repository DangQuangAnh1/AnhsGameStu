# Story 002: Kết cục buổi khác nhau theo Boss (dữ liệu)

> **Epic**: Situation & Choice
> **Status**: Complete
> **Layer**: Feature
> **Type**: Config/Data
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/situation-choice.md`
**Requirement**: `TR-situation-003`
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

*From GDD `design/gdd/situation-choice.md`, scoped to this story:*

- [ ] Với cùng một lựa chọn, title và text kết cục buổi khác nhau ở cả ba Boss (test dữ liệu)
- [ ] Nhãn lựa chọn không dài hơn hai dòng ở cỡ chữ thân

---

## Implementation Notes

Viết nội dung tiếng Việt trong data/story.json cho ba cảnh chọn × 4 lựa chọn × 3 Boss. Chữ do con người duyệt trước khi nộp.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- data/story.json
- tests/unit/situation/story-data.test.ts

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

- Depends on: `production/epics/situation-choice/story-001-choice-scene-data.md`
- Unlocks: None

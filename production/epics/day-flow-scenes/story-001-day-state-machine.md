# Story 001: Máy trạng thái bốn buổi

> **Epic**: Day Flow & Scenes
> **Status**: Complete
> **Layer**: Core
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/day-flow-scenes.md`
**Requirement**: `TR-day-001`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: LOW
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7.

**Control Manifest Rules (this layer)**:
- Required: Mô-đun lõi là hàm thuần trên dữ liệu, phát/nhận sự kiện qua bus
- Forbidden: Không import three trong mô-đun lõi; không dùng ECS đầy đủ
- Guardrail: Bus đồng bộ, chi phí không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/day-flow-scenes.md`, scoped to this story:*

- [ ] Thứ tự cảnh luôn là Bếp → Pet Town → Sân → Phòng khách rồi Kết cục
- [ ] Sau phản ứng của chủ 1,5 s ± 0,1 s chuyển cảnh kế

---

## Implementation Notes

createDay({ bus, story, clock }); đồng hồ truyền vào để test xác định.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: kích hoạt Situation

---

## Files

- src/game/day/day-flow.ts
- tests/unit/day/day-flow.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/day/day-flow.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/day-flow-scenes/story-002-situation-trigger-hints.md`, `production/epics/day-flow-scenes/story-003-day-results-to-ending.md`

# Story 002: Mở Situation, khóa chó, gợi ý 40 s / NPC tự đến 90 s

> **Epic**: Day Flow & Scenes
> **Status**: Complete
> **Layer**: Core
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/day-flow-scenes.md`
**Requirement**: `TR-day-002`, `TR-day-003`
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

- [ ] enteredInteractZone phát: Situation mở trong ≤ 0,5 s và chó bị khóa
- [ ] Chưa vào vùng sau 40 s: hiện mũi tên chỉ hướng; sau 90 s NPC tự bước tới trong tầm chó
- [ ] Trong Situation, đẩy cần chó không rời vùng

---

## Implementation Notes

Hằng số 40 s/90 s ở data/config.json. Khóa di chuyển qua sự kiện, tương tác với story interact-zone-lock.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Hình mũi tên và hoạt ảnh NPC (engine layer)

---

## Files

- src/game/day/hints.ts
- tests/unit/day/hints.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/day/hints.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/day-flow-scenes/story-001-day-state-machine.md`
- Unlocks: `production/epics/day-flow-scenes/story-003-day-results-to-ending.md`

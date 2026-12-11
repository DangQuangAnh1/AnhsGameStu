# Story 003: Vùng tương tác và khóa di chuyển

> **Epic**: Dog Controller & XR Input
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Logic
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/dog-controller-xr-input.md`
**Requirement**: `TR-input-003`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: LOW
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/dog-controller-xr-input.md`, scoped to this story:*

- [ ] Chó cách NPC 1,5 m vào vùng: enteredInteractZone phát đúng một lần; ở 1,7 m không phát
- [ ] Trạng thái Locked: đẩy cần chó đứng yên, tia trỏ vẫn hoạt động

---

## Implementation Notes

Phát sự kiện qua EventBus (ADR-0002); bán kính INTERACT_RADIUS 1,6 m từ cấu hình; một lần mỗi lần vào vùng.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: di chuyển

---

## Files

- src/game/dog/interact-zone.ts
- tests/unit/input/interact-zone.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/input/interact-zone.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/dog-controller-xr-input/story-002-movement-collision.md`
- Unlocks: None

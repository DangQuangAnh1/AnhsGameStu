# Story 003: Gửi mảng bốn kết quả cho Ending

> **Epic**: Day Flow & Scenes
> **Status**: Complete
> **Layer**: Core
> **Type**: Integration
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/day-flow-scenes.md`
**Requirement**: `TR-day-004`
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

- [ ] Cảnh Tối xong: Ending nhận đúng mảng bốn SceneResult theo thứ tự cảnh
- [ ] Một ngày chơi thẳng (Chanh Vàng, không khám phá) hoàn thành ≤ 8 phút (đo thực tế)

---

## Implementation Notes

Sự kiện dayEnded mang mảng kết quả; Ending không biết về cảnh.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- src/game/day/results.ts
- tests/integration/day-results.spec.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Integration
**Required evidence**:
- Integration: `tests/integration/day-results.spec.ts` hoặc ghi chú playtest

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/day-flow-scenes/story-001-day-state-machine.md`, `production/epics/day-flow-scenes/story-002-situation-trigger-hints.md`
- Unlocks: None

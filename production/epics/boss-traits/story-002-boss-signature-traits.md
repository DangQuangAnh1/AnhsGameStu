# Story 002: Đặc tính riêng của từng Boss

> **Epic**: Boss Traits
> **Status**: Complete
> **Layer**: Core
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/boss-traits.md`
**Requirement**: `TR-boss-003`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI, ADR-0003: Nội dung điều khiển bằng JSON
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed. Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7. Kiểm cách Vite 8 nhập JSON và đóng gói build:single.

**Control Manifest Rules (this layer)**:
- Required: Mô-đun lõi là hàm thuần trên dữ liệu, phát/nhận sự kiện qua bus
- Forbidden: Không import three trong mô-đun lõi; không dùng ECS đầy đủ
- Guardrail: Bus đồng bộ, chi phí không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/boss-traits.md`, scoped to this story:*

- [ ] Bánh Bao mang về 5 bóng: thời gian hiệu dụng 65 s; hai Boss kia luôn 60 s
- [ ] Chanh Vàng đứng yên 4 s: hoạt ảnh đuổi đuôi 1,5 s, người chơi vẫn điều khiển được
- [ ] Thầy Đồ ở cảnh Tối: enteredInteractZone phát ở 2,2 m (1,6 + 0,6); Chanh Vàng ở 2,2 m thì không

---

## Implementation Notes

Logic thuần; phần hoạt ảnh là cờ/sự kiện, hình ảnh do engine layer làm sau.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Hoạt ảnh đuổi đuôi (Visual)

---

## Files

- src/game/boss/traits.ts
- tests/unit/boss/traits.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/boss/traits.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/boss-traits/story-001-boss-records.md`
- Unlocks: None

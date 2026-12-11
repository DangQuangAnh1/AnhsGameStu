# Story 001: Tính bậc và kết cục bí mật

> **Epic**: Ending & Collection
> **Status**: Complete
> **Layer**: Feature
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/ending-collection.md`
**Requirement**: `TR-ending-001`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI, ADR-0003: Nội dung điều khiển bằng JSON
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed. Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7. Kiểm cách Vite 8 nhập JSON và đóng gói build:single.

**Control Manifest Rules (this layer)**:
- Required: Luật chơi là hàm thuần kiểm bằng Vitest; thoại và dữ liệu ở JSON
- Forbidden: Không viết thoại hay điểm trong mã
- Guardrail: Không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/ending-collection.md`, scoped to this story:*

- [ ] Tổng điểm 10, 7, 4, 0 cho bậc 0, 1, 2, 3; 9, 6, 3 cho 1, 2, 3
- [ ] Lựa chọn [3,3,bất kỳ,3] là kết cục bí mật dù điểm bao nhiêu; [3,3,bất kỳ,2] thì không
- [ ] Điểm 3,3,2,3 (tổng 11): bậc 0

---

## Implementation Notes

Ngưỡng tiers [10,7,4,0] và mẫu secret [3,3,null,3] ở data/story.json; hàm thuần.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- src/game/ending/tier.ts
- tests/unit/ending/tier.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/ending/tier.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/ending-collection/story-002-endings-data.md`, `production/epics/ending-collection/story-003-collection-view.md`

# Story 001: Ba bản ghi Boss trong dữ liệu và mặc định an toàn

> **Epic**: Boss Traits
> **Status**: Complete
> **Layer**: Core
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/boss-traits.md`
**Requirement**: `TR-boss-001`, `TR-boss-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0003: Nội dung điều khiển bằng JSON
**ADR Decision Summary**: Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Kiểm cách Vite 8 nhập JSON và đóng gói build:single.

**Control Manifest Rules (this layer)**:
- Required: Mô-đun lõi là hàm thuần trên dữ liệu, phát/nhận sự kiện qua bus
- Forbidden: Không import three trong mô-đun lõi; không dùng ECS đầy đủ
- Guardrail: Bus đồng bộ, chi phí không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/boss-traits.md`, scoped to this story:*

- [ ] speedMultiplier bằng 1,3 / 1,0 / 0,7 đúng thứ tự Chanh Vàng / Thầy Đồ / Bánh Bao; mọi cặp Boss chênh ≥ 0,3
- [ ] Thiếu speedMultiplier của một Boss: dùng 1,0 và cảnh báo; game không dừng

---

## Implementation Notes

Bản ghi Boss trong data/story.json (speedMultiplier, bodyRadius 0,25/0,25/0,30, bonusSeconds 0/0/1). Test dữ liệu kiểm chênh tốc độ.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: đặc tính riêng

---

## Files

- data/story.json
- src/game/boss/boss-data.ts
- tests/unit/boss/boss-data.test.ts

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

- Depends on: None
- Unlocks: `production/epics/boss-traits/story-002-boss-signature-traits.md`

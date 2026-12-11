# Story 003: Bộ đếm ngân sách cảnh và giải phóng khi rời cảnh

> **Epic**: World & Asset Loading
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Integration
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/world-asset-loading.md`
**Requirement**: `TR-world-001`, `TR-world-003`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0008: Ngân sách hiệu năng Quest
**ADR Decision Summary**: 72 fps/13,9 ms, ≤ 25 000 tam giác, ≤ 100 draw call mỗi cảnh, ≤ 128 MB; bộ đếm trong game; đo trên Quest.
**ADR Version**: 2026-12-11

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Chỉ đo được trên thiết bị; không tuyên bố đạt 72 fps nếu chưa đo.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/world-asset-loading.md`, scoped to this story:*

- [ ] Cảnh Bếp nạp xong: sceneTriangles ≤ 25 000 và sceneDrawCalls ≤ 100 (bộ đếm trong game, chế độ ?perf=1)
- [ ] Rời Bếp sang Pet Town: tài sản riêng của Bếp được giải phóng (bộ nhớ giảm ≥ 80% phần của cảnh đó)
- [ ] Cảnh sẵn sàng ≤ 3 s trên Quest (đo thực tế; ghi NOT MEASURED nếu chưa đo)

---

## Implementation Notes

Dùng renderer.info để đếm; dispose geometry, material, texture khi rời cảnh. Không tuyên bố đạt 72 fps nếu chưa đo trên thiết bị.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Đo trên Quest sau Vertical Slice

---

## Files

- src/engine/world/scene-budget.ts
- tests/integration/scene-budget.spec.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Integration
**Required evidence**:
- Integration: `tests/integration/scene-budget.spec.ts` hoặc ghi chú playtest

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/world-asset-loading/story-002-asset-loader-fallback.md`
- Unlocks: None

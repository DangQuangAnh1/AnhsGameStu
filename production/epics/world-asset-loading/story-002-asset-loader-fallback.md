# Story 002: Nạp tài sản theo id, hộp thay thế, provenance

> **Epic**: World & Asset Loading
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Integration
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/world-asset-loading.md`
**Requirement**: `TR-world-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0003: Nội dung điều khiển bằng JSON, ADR-0005: Nguồn tài sản và quy tắc cuộc thi
**ADR Decision Summary**: Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ. Nạp tài sản theo id; provenance.yaml ghi nguồn gốc; bản nộp chỉ chứa allowed_for_submission.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Kiểm cách Vite 8 nhập JSON và đóng gói build:single. FileLoader.load() không trả giá trị từ r184: dùng onLoad.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/world-asset-loading.md`, scoped to this story:*

- [ ] Nạp .glb theo id từ data/scenes; không có đường dẫn cứng trong mã
- [ ] Một .glb bị xóa: cảnh vẫn chạy, vật đó là hộp #EADBC3, log ghi đúng tên tài sản, trạng thái Degraded
- [ ] Mỗi tài sản trong assets/ có mục trong assets/provenance.yaml

---

## Implementation Notes

Dùng loader three.js với callback onLoad (FileLoader.load() không trả giá trị từ r184). provenance.yaml: id, path, created_by, created_at, in_contest_window, allowed_for_submission.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 003: ngân sách
- Story 004: kiểm tra bản nộp

---

## Files

- src/engine/world/asset-loader.ts
- assets/provenance.yaml
- tests/integration/asset-fallback.spec.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Integration
**Required evidence**:
- Integration: `tests/integration/asset-fallback.spec.ts` hoặc ghi chú playtest

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/world-asset-loading/story-001-bus-rng-loadall.md`
- Unlocks: `production/epics/world-asset-loading/story-003-scene-budget-counters.md`, `production/epics/world-asset-loading/story-004-submission-check.md`

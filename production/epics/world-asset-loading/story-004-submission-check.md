# Story 004: Kiểm tra bản nộp: khóa bí mật và tài sản hợp lệ

> **Epic**: World & Asset Loading
> **Status**: Done (2026-12-11)
> **Layer**: Foundation
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: (đặt bởi /dev-story khi bắt đầu làm)

## Context

**GDD**: `design/gdd/world-asset-loading.md`
**Requirement**: `TR-world-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0005: Nguồn tài sản và quy tắc cuộc thi, ADR-0009: Đóng gói build và build:single
**ADR Decision Summary**: Nạp tài sản theo id; provenance.yaml ghi nguồn gốc; bản nộp chỉ chứa allowed_for_submission. build:single để nộp; kiểm không có khóa và chỉ tài sản hợp lệ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: FileLoader.load() không trả giá trị từ r184: dùng onLoad. Kiểm cấu hình Vite 8 + vite-plugin-singlefile.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/world-asset-loading.md`, scoped to this story:*

- [ ] Script kiểm bản nộp thất bại nếu có tài sản allowed_for_submission: false trong gói
- [ ] Script thất bại nếu gói build:single chứa chuỗi giống khóa API

---

## Implementation Notes

tools/check-submission.mjs đọc assets/provenance.yaml và quét dist/. Chạy trước khi phát hành.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- tools/check-submission.mjs
- production/qa/smoke-2026-12-11.md

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Config/Data
**Required evidence**:
- Config/Data: smoke check pass (`production/qa/smoke-*.md`) và test dữ liệu nếu có

**Status**: [x] production/qa/smoke-2026-12-11.md (PASS)

---

## Dependencies

- Depends on: `production/epics/world-asset-loading/story-002-asset-loader-fallback.md`
- Unlocks: None

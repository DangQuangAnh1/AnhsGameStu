# Story 004: Phiên WebXR trên Quest 3 (spike): vào kính, cần, 72 Hz

> **Epic**: Dog Controller & XR Input
> **Status**: Ready
> **Layer**: Foundation
> **Type**: Integration
> **Estimate**: L
> **Manifest Version**: 2026-12-11
> **Last Updated**: (đặt bởi /dev-story khi bắt đầu làm)

## Context

**GDD**: `design/gdd/dog-controller-xr-input.md`
**Requirement**: `TR-input-001`, `TR-input-004`, `TR-input-005`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0001: WebXR bằng three.js trực tiếp
**ADR Decision Summary**: Dùng renderer.xr của three.js và lớp InputSource mỏng tự viết; không cài IWSDK.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: HIGH
**Engine Notes**: WebXR không có trong engine-reference (NOT SOURCEABLE): đọc tài liệu hiện hành, thử trên Quest 3 hoặc giả lập; dùng Timer thay Clock.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/dog-controller-xr-input.md`, scoped to this story:*

- [ ] Vào được phiên immersive-vr, tham chiếu local-floor; đọc thumbstick và trigger từ XRInputSource
- [ ] renderer.setAnimationLoop chạy ở 72 Hz trong cảnh thử
- [ ] Vignette 0,35 khi chạy tối đa, về 0 sau 0,3 s dừng; snap turn 30°
- [ ] Retained screenshot/ảnh chụp trong production/qa/evidence/

---

## Implementation Notes

WebXR NOT SOURCEABLE trong repo: đọc tài liệu three.js/WebXR hiện hành trước khi viết, ghi lại API đã xác nhận vào docs/engine-reference/web/ (trang WebXR mới). Không khẳng định API từ trí nhớ.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Gameplay cảnh thật

---

## Files

- src/engine/input/xr-input.ts
- src/engine/xr/session.ts
- tests/integration/webxr-session.spec.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Integration
**Required evidence**:
- Integration: `tests/integration/webxr-session.spec.ts` hoặc ghi chú playtest

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/dog-controller-xr-input/story-001-desktop-input-camera.md`
- Unlocks: None

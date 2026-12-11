# Story 002: Chọn bằng tia trỏ, chuột và phím 1–4

> **Epic**: UI Screens & HUD
> **Status**: Complete
> **Layer**: Presentation
> **Type**: Integration
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/ui-screens-hud.md`
**Requirement**: `TR-ui-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0001: WebXR bằng three.js trực tiếp, ADR-0004: UI là canvas texture trong 3D
**ADR Decision Summary**: Dùng renderer.xr của three.js và lớp InputSource mỏng tự viết; không cài IWSDK. Thẻ vẽ bằng Canvas 2D lên CanvasTexture trên quad; chỉ vẽ lại khi dirty; trỏ bằng raycast uv.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: HIGH
**Engine Notes**: WebXR không có trong engine-reference (NOT SOURCEABLE): đọc tài liệu hiện hành, thử trên Quest 3 hoặc giả lập; dùng Timer thay Clock. Kiểm CanvasTexture ở r186; Source → TextureSource.

**Control Manifest Rules (this layer)**:
- Required: Thẻ UI là quad CanvasTexture world-anchored, chỉ vẽ lại khi dirty
- Forbidden: Không dùng DOM overlay cho nội dung chơi; không head-locked UI
- Guardrail: UI canvas < 1 ms/khung trung bình; canvas ≤ 1024 px

---

## Acceptance Criteria

*From GDD `design/gdd/ui-screens-hud.md`, scoped to this story:*

- [ ] Máy tính không có WebXR: cùng thẻ hiển thị và chọn được bằng chuột và phím 1–4
- [ ] Phím 3 chọn lựa chọn choiceIndex = 2

---

## Implementation Notes

Raycast vào quad → uv → hitTest; phím số ánh xạ lên cùng sự kiện confirm.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- src/engine/ui/pointer.ts
- tests/integration/ui-pointer.spec.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Integration
**Required evidence**:
- Integration: `tests/integration/ui-pointer.spec.ts` hoặc ghi chú playtest

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/ui-screens-hud/story-001-canvas-card-hittest.md`
- Unlocks: None

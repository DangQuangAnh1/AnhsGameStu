# Story 001: Thẻ canvas trên quad và hitTest theo uv

> **Epic**: UI Screens & HUD
> **Status**: Complete
> **Layer**: Presentation
> **Type**: UI
> **Estimate**: L
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/ui-screens-hud.md`
**Requirement**: `TR-ui-001`, `TR-ui-003`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0004: UI là canvas texture trong 3D
**ADR Decision Summary**: Thẻ vẽ bằng Canvas 2D lên CanvasTexture trên quad; chỉ vẽ lại khi dirty; trỏ bằng raycast uv.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Kiểm CanvasTexture ở r186; Source → TextureSource.

**Control Manifest Rules (this layer)**:
- Required: Thẻ UI là quad CanvasTexture world-anchored, chỉ vẽ lại khi dirty
- Forbidden: Không dùng DOM overlay cho nội dung chơi; không head-locked UI
- Guardrail: UI canvas < 1 ms/khung trung bình; canvas ≤ 1024 px

---

## Acceptance Criteria

*From GDD `design/gdd/ui-screens-hud.md`, scoped to this story:*

- [ ] Thẻ ở 2 m: chữ thân cao ≥ 5,2 cm, tiêu đề ≥ 8,7 cm (đo)
- [ ] Phông Baloo 2 chưa tải: dùng phông hệ thống, chữ vẫn đọc được, không lỗi
- [ ] Canvas chỉ vẽ lại khi nội dung đổi; không làm khung vượt 13,9 ms
- [ ] Retained screenshot thẻ ở 2 m trong production/qa/evidence/

---

## Implementation Notes

UiCard { data, dirty, hitTest(uv), draw(ctx) }. CanvasTexture, canvas ≤ 1024 px rộng. Dùng TextureSource nếu cần (không dùng Source).

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: trỏ và phím
- Story 003: trạng thái nút

---

## Files

- src/engine/ui/ui-card.ts
- src/engine/ui/card-renderer.ts
- tests/unit/ui/hit-test.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: UI
**Required evidence**:
- UI: retained screenshot của từng màn hình trong `production/qa/evidence/`

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/ui-screens-hud/story-002-ray-and-keys.md`, `production/epics/ui-screens-hud/story-003-button-states-reduced-motion.md`

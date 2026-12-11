# Story 003: Trạng thái nút (tick, phóng 1,05) và giảm chuyển động

> **Epic**: UI Screens & HUD
> **Status**: Complete
> **Layer**: Presentation
> **Type**: UI
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/ui-screens-hud.md`
**Requirement**: `TR-ui-004`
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

- [ ] Trạng thái 'đã chọn' có dấu tick và phóng 1,05, không chỉ đổi màu
- [ ] Giảm chuyển động bật: thẻ hiện tức thì, không nảy
- [ ] Không nhãn nào dài hơn hai dòng; bật phụ đề 150% không cắt chữ
- [ ] Retained screenshot bốn trạng thái nút trong production/qa/evidence/

---

## Implementation Notes

Theo design/ux/interaction-patterns.md (Choice Button) và design/ux/situation-card.md.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- src/engine/ui/choice-button.ts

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

- Depends on: `production/epics/ui-screens-hud/story-001-canvas-card-hittest.md`
- Unlocks: None

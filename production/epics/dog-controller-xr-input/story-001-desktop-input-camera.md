# Story 001: Nhập liệu máy tính và camera 0,45 m

> **Epic**: Dog Controller & XR Input
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/dog-controller-xr-input.md`
**Requirement**: `TR-input-001`, `TR-input-004`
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

- [ ] Độ cao camera so với sàn bằng 0,45 m ± 0,01 m (đọc CAMERA_HEIGHT từ cấu hình)
- [ ] Không có WebXR: chơi được bằng WASD + chuột, không lỗi console
- [ ] InputSource là interface; adapter bàn phím/chuột đứng sau nó

---

## Implementation Notes

Interface InputSource { poll(dt) → move, turn, confirm, ray }. Adapter KeyboardMouse trước, để test không cần kính. Dùng THREE.Timer, không dùng Clock.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: tốc độ và va chạm
- Story 004: phiên WebXR thật

---

## Files

- `src/engine/input/input-source.ts`
- `src/engine/input/keyboard-mouse.ts`
- `src/game/input/camera-height.ts`
- `src/engine/view/dog-view.ts` (debug view tạm, bật bằng ?view=dog)
- `src/main.ts` (khối ?view=dog)
- `data/config.json`, `data/config-notes.md`
- `tests/unit/input/input-source.test.ts`
- `production/qa/evidence/story-001-desktop-input-camera/dog-view.png`

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/input/input-source.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/dog-controller-xr-input/story-002-movement-collision.md`, `production/epics/dog-controller-xr-input/story-004-webxr-session-spike.md`

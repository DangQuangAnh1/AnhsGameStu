# Story 002: Di chuyển theo Boss, vùng chết, trượt dọc tường

> **Epic**: Dog Controller & XR Input
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/dog-controller-xr-input.md`
**Requirement**: `TR-input-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0001: WebXR bằng three.js trực tiếp, ADR-0002: Mô-đun logic thuần + bus sự kiện + DI
**ADR Decision Summary**: Dùng renderer.xr của three.js và lớp InputSource mỏng tự viết; không cài IWSDK. Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: HIGH
**Engine Notes**: WebXR không có trong engine-reference (NOT SOURCEABLE): đọc tài liệu hiện hành, thử trên Quest 3 hoặc giả lập; dùng Timer thay Clock. Không dùng API engine; chú ý cấu hình TypeScript 7.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/dog-controller-xr-input.md`, scoped to this story:*

- [ ] Chanh Vàng nghiêng hết cỡ đi thẳng 5 s được 10,4 m ± 0,2 m; Bánh Bao được 5,6 m ± 0,2 m
- [ ] Cần analog nghiêng 0,1 giữ 2 s: vị trí không đổi
- [ ] Đi vào tường chéo: trượt dọc tường, không xuyên (dùng bodyRadius của Boss)

---

## Implementation Notes

Logic di chuyển là hàm thuần (vị trí, cần, speedMultiplier, bodyRadius, tường) → vị trí mới. Tốc độ cơ bản BASE_WALK_SPEED và vùng chết đọc từ data/config.json.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 003: vùng tương tác
- Story 001: nhập liệu

---

## Files

- src/game/dog/movement.ts
- tests/unit/input/movement.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/input/movement.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/dog-controller-xr-input/story-001-desktop-input-camera.md`
- Unlocks: `production/epics/dog-controller-xr-input/story-003-interact-zone-lock.md`

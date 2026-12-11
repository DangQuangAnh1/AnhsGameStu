# Story 003: Thẻ bộ sưu tập: ô khóa, MỚI!, bộ đếm

> **Epic**: Ending & Collection
> **Status**: Complete
> **Layer**: Feature
> **Type**: UI
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/ending-collection.md`
**Requirement**: `TR-ending-003`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0004: UI là canvas texture trong 3D
**ADR Decision Summary**: Thẻ vẽ bằng Canvas 2D lên CanvasTexture trên quad; chỉ vẽ lại khi dirty; trỏ bằng raycast uv.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Kiểm CanvasTexture ở r186; Source → TextureSource.

**Control Manifest Rules (this layer)**:
- Required: Luật chơi là hàm thuần kiểm bằng Vitest; thoại và dữ liệu ở JSON
- Forbidden: Không viết thoại hay điểm trong mã
- Guardrail: Không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/ending-collection.md`, scoped to this story:*

- [x] Kết cục mới mở: ô có tiêu đề, nhãn 'MỚI!' một lần, bộ đếm tăng 1
- [x] Ô chưa mở xám be với '?' và không lộ tiêu đề
- [x] Retained screenshot thẻ bộ sưu tập trong production/qa/evidence/

---

## Implementation Notes

Dùng thẻ canvas của epic ui-screens-hud. Lưu bền vững thuộc epic Save/Settings (ngoài MVP): giai đoạn này giữ trong phiên.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Lưu localStorage (epic Save/Settings)

---

## Files

- src/game/ending/collection.ts (logic thuần: ô khoá/mở, MỚI! một lần, bộ đếm)
- tests/unit/ending/collection.test.ts
- src/engine/game/screens.ts (showCollection, nút "Bộ sưu tập" ở tiêu đề và màn kết thúc; lưới dựng bằng DOM overlay thay vì canvas card)
- src/engine/game/game-app.ts (nối collection, ?screen=collection)
- data/ui-strings.json (chuỗi collection_*)
- production/qa/evidence/story-003-collection-view/collection.png, ending-with-button.png

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: UI
**Required evidence**:
- UI: retained screenshot của từng màn hình trong `production/qa/evidence/`

**Status**: [x] production/qa/evidence/story-003-collection-view/

---

## Dependencies

- Depends on: `production/epics/ending-collection/story-001-tier-and-secret.md`, `production/epics/ending-collection/story-002-endings-data.md`
- Unlocks: None

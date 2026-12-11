# Story 001: Dữ liệu tình huống và SceneResult

> **Epic**: Situation & Choice
> **Status**: Complete
> **Layer**: Feature
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/situation-choice.md`
**Requirement**: `TR-situation-001`, `TR-situation-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI, ADR-0003: Nội dung điều khiển bằng JSON
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed. Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7. Kiểm cách Vite 8 nhập JSON và đóng gói build:single.

**Control Manifest Rules (this layer)**:
- Required: Luật chơi là hàm thuần kiểm bằng Vitest; thoại và dữ liệu ở JSON
- Forbidden: Không viết thoại hay điểm trong mã
- Guardrail: Không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/situation-choice.md`, scoped to this story:*

- [ ] Mỗi cảnh chọn có đúng 4 lựa chọn điểm 0–3 trong data/story.json (test dữ liệu)
- [ ] Chọn lựa chọn: SceneResult có choiceIndex và points đúng, phát đúng một lần
- [ ] Đã chọn rồi bấm nút khác: không có kết quả thứ hai

---

## Implementation Notes

Chọn xử lý bằng hàm thuần: (scene, choiceIndex) → SceneResult; khóa sau lần chọn đầu.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: kết cục theo Boss
- Thẻ UI (epic ui-screens-hud)

---

## Files

- src/game/situation/choice.ts
- tests/unit/situation/choice.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/situation/choice.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/situation-choice/story-002-boss-specific-reactions-data.md`

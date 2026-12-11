# Story 001: Bus sự kiện, Rng có seed và loadAll()

> **Epic**: World & Asset Loading
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Logic
> **Estimate**: M
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/world-asset-loading.md`
**Requirement**: `TR-world-004`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI, ADR-0003: Nội dung điều khiển bằng JSON
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed. Chữ, điểm, ngưỡng, cảnh, cấu hình ở data/*.json, nạp bằng loadAll() có kiểm lược đồ.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7. Kiểm cách Vite 8 nhập JSON và đóng gói build:single.

**Control Manifest Rules (this layer)**:
- Required: Logic qua EventBus có kiểu, phụ thuộc truyền khi khởi tạo; nhập liệu qua InputSource
- Forbidden: Không import three từ src/game/*; không singleton toàn cục; không viết cứng chữ/điểm/hằng số
- Guardrail: Input < 0,5 ms/khung; cảnh ≤ 100 draw call

---

## Acceptance Criteria

*From GDD `design/gdd/world-asset-loading.md`, scoped to this story:*

- [ ] EventBus có kiểu: on/emit/off đồng bộ; Rng có seed cho kết quả lặp lại
- [ ] loadAll() kiểm lược đồ data/story.json, data/scenes/*.json, data/config.json
- [ ] Tệp JSON sai: loadAll báo lỗi có tên tệp và UI có thể hiện thẻ lỗi 'Thử lại', không treo

---

## Implementation Notes

EventBus<Events> và Rng ở src/game/core; loadAll ở src/game/data; kiểm lược đồ tự viết, không thêm thư viện. Thiếu trường dùng mặc định có cảnh báo.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- Story 002: nạp tài sản

---

## Files

- `src/game/core/event-bus.ts`
- `src/game/core/rng.ts`
- `src/game/data/load-all.ts`
- `tests/unit/world/event-bus.test.ts`
- `tests/unit/world/rng.test.ts`
- `tests/unit/world/load-all.test.ts`

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/world/event-bus.test.ts`, `tests/unit/world/load-all.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/world-asset-loading/story-002-asset-loader-fallback.md`

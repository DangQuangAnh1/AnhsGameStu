# Story 001: Phản ứng viết sẵn ≤ 0,3 s và pose mặc định

> **Epic**: Owner Reaction
> **Status**: Complete
> **Layer**: Feature
> **Type**: Logic
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/owner-reaction.md`
**Requirement**: `TR-owner-001`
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

*From GDD `design/gdd/owner-reaction.md`, scoped to this story:*

- [ ] Chọn bất kỳ lựa chọn: câu react đúng hiện trong ≤ 0,3 s kể cả khi AI tắt
- [ ] Thiếu pose: dùng amused, game không dừng

---

## Implementation Notes

Sự kiện reactionShown; thoại lấy từ dữ liệu; không phụ thuộc mạng.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- AI Owner (không thuộc MVP)

---

## Files

- src/game/owner/reaction.ts
- tests/unit/owner/reaction.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/owner/reaction.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/owner-reaction/story-002-affinity.md`, `production/epics/owner-reaction/story-003-banned-words-check.md`

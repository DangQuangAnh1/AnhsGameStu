# Story 002: Tính độ hợp nhau (affinity) và bốn mức chữ

> **Epic**: Owner Reaction
> **Status**: Complete
> **Layer**: Feature
> **Type**: Logic
> **Estimate**: S
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/owner-reaction.md`
**Requirement**: `TR-owner-002`
*(Requirement text lives in `docs/architecture/tr-registry.yaml` — read fresh at review time)*

**ADR Governing Implementation**: ADR-0002: Mô-đun logic thuần + bus sự kiện + DI
**ADR Decision Summary**: Logic là hàm thuần không import three; hệ thống nói chuyện qua EventBus có kiểu; phụ thuộc truyền khi khởi tạo; Rng có seed.
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: LOW
**Engine Notes**: Không dùng API engine; chú ý cấu hình TypeScript 7.

**Control Manifest Rules (this layer)**:
- Required: Luật chơi là hàm thuần kiểm bằng Vitest; thoại và dữ liệu ở JSON
- Forbidden: Không viết thoại hay điểm trong mã
- Guardrail: Không đáng kể

---

## Acceptance Criteria

*From GDD `design/gdd/owner-reaction.md`, scoped to this story:*

- [ ] 3 buổi có điểm 3,1,2: affinity sau buổi 3 bằng round(100×6/9) = 67
- [ ] Affinity 67 hiển thị chữ 'Dễ thương nhưng hơi phiền'

---

## Implementation Notes

affinity(k)=round(100·Σpoints/(3k)); ngưỡng 80/55/30/0 ở dữ liệu.

---

## Out of Scope

*Handled by neighbouring stories — do not implement here:*

- (không có)

---

## Files

- src/game/owner/affinity.ts
- tests/unit/owner/affinity.test.ts

---

## QA Test Cases

*N/A — no qa-lead specs at this tier (QL-STORY-READY skipped, lean mode); implement against the Acceptance Criteria above.*

---

## Test Evidence

*Governed by `qa.level`.*

**Story Type**: Logic
**Required evidence**:
- Logic: `tests/unit/owner/affinity.test.ts` — must exist and pass

**Status**: [ ] Not yet created

---

## Dependencies

- Depends on: `production/epics/owner-reaction/story-001-scripted-reaction.md`
- Unlocks: None

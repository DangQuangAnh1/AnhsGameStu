# Story 004: Vòng chơi chạy được (nối các module vào main.ts)

> **Epic**: Day Flow & Scenes
> **Status**: Complete
> **Layer**: Core
> **Type**: Integration
> **Estimate**: L
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/day-flow-scenes.md`
**Requirement**: `TR-day-001` (thứ tự cảnh, bàn giao), cùng các module đã làm ở các story trước
**ADR Governing Implementation**: ADR-0001 (three.js trực tiếp), ADR-0002 (module thuần + EventBus), ADR-0004 (UI là canvas texture trong cảnh 3D)
**ADR Version**: 2026-12-10

**Engine**: Web — three.js 0.186.1 | **Risk**: MEDIUM (WebXR chưa nối: story input-004)
**Ghi chú**: Story này được thêm sau khi các story logic xong, vì chưa story nào nối chúng thành một vòng chơi. Không có story nào khác sở hữu `src/main.ts`.

## Acceptance Criteria

- [ ] Trang mặc định mở ra màn hình tiêu đề tiếng Việt, rồi chọn Boss (3 con), rồi bắt đầu một ngày.
- [ ] Cảnh Bếp (env-bep.glb) dựng từ data/scenes/kitchen.json: chó (char-chanh-vang.glb) ở mắt chó 0,45 m, đi bằng WASD + chuột, va chạm tường và đồ vật theo `colliders`.
- [ ] Chủ nhà đứng cuối bếp; vào vùng tương tác thì mở thẻ tình huống 4 lựa chọn (UI canvas trong 3D), chó bị khóa; chọn bằng phím 1–4 hoặc chuột.
- [ ] Sau lựa chọn: chủ nhà đổi dáng và hiện câu phản ứng (có Boss-specific), chờ rồi sang cảnh kế; hết các cảnh thì tới màn kết thúc (hạng + tên kết thúc tiếng Việt từ data/endings.json, kết thúc bí mật đúng luật), có nút chơi lại.
- [ ] Cảnh không có mô hình/asset riêng (Pet Town, Phòng khách đêm) dùng lại vỏ Bếp với màu tint tối; Sân dùng env-san.glb; cảnh nhặt bóng 60 s có thể là phiên bản đơn giản (nhặt bóng bằng cách đi vào bóng, điểm theo ngưỡng [0,3,6,10]) hoặc bị bỏ qua có ghi chú nếu hết thời gian.
- [ ] Thiếu asset thì dùng placeholder, trang không lỗi console; `?view=dog` và `?view=ui` vẫn chạy.
- [ ] `npm run smoke` pass; ảnh chụp từng màn trong production/qa/evidence/story-004-playable-loop/.

## Out of Scope

- WebXR thật (input-004), AI chủ nhà (ADR-0006), âm thanh (ADR-0010), Save/Settings, Shop.

## Files

Mới (pure, `src/game/`): `day/game-session.ts` (nối Day Flow + hints + choice + owner reaction + ending), `day/simulate.ts` (chạy cả ngày không engine), `fetch/fetch-round.ts` (nhặt bóng đơn giản, ngưỡng điểm), `world/scene-layout.ts` (đọc data/scenes, `reuse`/tint), `data/load-game.ts` (loadAll + ending-rules/endings/owner-reactions).
Mới (engine, `src/engine/game/`): `game-app.ts` (vòng chơi, query debug), `scene-builder.ts`, `models.ts` (GLTFLoader, placeholder), `screens.ts` (title, chọn Boss, HUD, ending bằng DOM), `data-source.ts` (JSON nhúng trong bản single-file).
Sửa: `src/main.ts` (mặc định vào game, `?view=dog`, `?view=ui`), `src/hook.ts` (chỉ ghi chú: `scene` = màn hình, `state` = snapshot), `index.html` (lang vi), `tests/integration/boot.spec.ts`, `data/config.json` + `data/config-notes.md`, `data/ui-strings.json`, `data/owner-reactions.json` (khóa theo id cảnh của story, 4 lựa chọn, `pose_clips`), `data/scenes/pettown.json` + `livingroom.json` (reuse vỏ bếp + tint + NPC).
Test: `tests/unit/integration/playable-loop.test.ts` (14 test), `tests/integration/boot.spec.ts` (title -> chọn Boss -> bếp -> thẻ -> chọn).
Evidence: `production/qa/evidence/story-004-playable-loop/`.
Query debug: `?boss=`, `?scene=`, `?autoplay=1`, `?picks=`, `?screen=title|boss|ending`, `?timescale=N`, `?render=cheap` (đầu `game-app.ts`).
Tự quyết / chưa làm: nhặt bóng là bản tối giản (đi vào bóng để nhặt, không ném/giao bóng, không tính chuỗi); Boss fidget/scent chưa vẽ; Pet Town và Phòng khách dùng vỏ Bếp + tint (Phòng khách có char-ten-trom); Yard: chó spawn cách chủ 1,56 m nên ván bắt đầu ngay khi hết khung đầu; chưa có âm thanh, WebXR, Save, Shop; thẻ vẽ đè lên cảnh (depthTest tắt) gắn vào camera.

## Test Evidence

**Story Type**: Integration
- Test: `tests/unit/integration/` (logic nối) và ảnh chụp trong `production/qa/evidence/story-004-playable-loop/`

## Dependencies

- Depends on: story-001, story-002, story-003 của epic này; các story input, boss, situation, owner, ending, ui, world đã Complete

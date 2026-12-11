# Story 005: Map rộng hơn, mỗi cảnh có mô hình 3D riêng

> **Epic**: World & Asset Loading
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Visual/Feel
> **Estimate**: L
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**GDD**: `design/gdd/world-asset-loading.md`, `design/art/art-bible.md`, `design/assets/specs/mvp-assets.md`
**ADR**: ADR-0005 (nguồn asset), ADR-0008 (ngân sách Quest: ≤25 000 tris, ≤100 draw call mỗi cảnh)
**Lý do**: bản đầu chỉ có bếp 4x5 m; Pet Town và Phòng khách dùng lại vỏ bếp. Người chơi muốn map rộng, mỗi cảnh một mô hình riêng, giống thiết kế Figma/art bible.

## Acceptance Criteria

- [x] Bếp rộng hơn (≥ 8 x 10 m, thông sang khu ăn), nhiều đồ đạc, chủ nhà ở cuối. — vỏ 8,4 x 11,3 m; theo PM (2026-12-11) chó spawn giữa bếp, chủ nhà 2,8 m trước mặt, sát dãy bếp gas/bình gas/phích/kệ treo ở cuối bếp (v6-kitchen.png).
- [x] Pet Town (chốt lại theo moodboard Figma, PM 2026-12-11): BÊN TRONG cửa hàng thú cưng ~10 x 8 m — tường kem/vàng nhạt, kệ bao thức ăn nhiều màu sau chủ tiệm, quầy kính trong suốt đầy đồ chơi trước mặt chó, mặt tiền một bên mở ra phố Việt sáng; mô hình `env-pettown.glb` riêng. (Tiêu chí cũ "phố ngoài trời ≥ 30 x 30 m" bỏ vì trái moodboard.) — ĐẠT (PM duyệt v7, 2026-12-11): tường kem (hết z-fight với khối nhà bên), tường phải mở z -13..-6,6 ra phố sáng (nền trời #CFE8F5, mái hiên sọc, dãy nhà, cột điện, xe máy, cây), colliders không đổi (neighbour_right vẫn chặn phố bên phải); quầy kính trong suốt (material "glass", `glass_opacity` 0,35), đồ chơi trong tủ, gà cao su 0,15 m (v7-pettown.png). Ngân sách: pettown 24 469 tris / 18 draw.
- [x] Sân: rộng ≥ 16 x 16 m (mở rộng env-san) cho nhặt bóng. — vỏ 16,2 x 16,9 m, walkable 15,2 x 15,2 m (v6-yard.png).
- [x] Phòng khách: ≥ 9 x 8 m, sofa, TV, bàn, cửa chính, tối về đêm; mô hình `env-phong-khach.glb` riêng. — trộm đứng ở cửa giữa khung, đèn vàng ấm trong nhà, ngoài cửa xanh đêm (v6-livingroom.png).
- [x] Mỗi cảnh ≤ 25 000 tris, ≤ 100 draw call, phong cách faceted low-poly, bảng màu chung. — đo trong game (tests/integration/scene-budget.spec.ts, countObjectBudget của cảnh đã dựng, 2026-12-11): kitchen 24 812 tris / 31 draw; pettown 24 119 / 16; yard 8 180 / 6; livingroom 17 092 / 21. Bếp sát trần ngân sách (còn 188 tris). Đo lại v7: kitchen 22 702 / 32; pettown 24 469 / 18.
- [x] data/scenes/*.json có walkable, colliders, spawns khớp mô hình; chó đi hết map không xuyên tường; chủ nhà/NPC không chặn lối. — tests/unit/world/scene-walk.test.ts (21 test: spawn ngoài collider, nhìn về NPC, đi 8 hướng không ra ngoài walkable/không xuyên collider, đi thẳng tới vùng tương tác NPC); đã thấy test đỏ khi đặt lại chủ tiệm ở z -9.8.
- [x] assets/provenance.yaml và design/assets/asset-manifest.md cập nhật; ảnh chụp từng cảnh trong production/qa/evidence/story-005-expanded-maps/; `npm run smoke` pass. — ảnh v6-{kitchen,pettown,yard,livingroom,boss-select}.png (+ v1–v5 lịch sử), stamp.txt; tsc 0, vitest 253/253, smoke pass, playwright 9/9.

## Out of Scope

WebXR, âm thanh, AI chủ nhà.

## Files

- src/game/world/scene-layout.ts — NpcSpec.y (NPC bán thân), PropPlacement.scale, CeilingSpec + `ceiling` (trần sáng)
- src/engine/game/scene-builder.ts — đặt NPC theo y, scale prop, tấm trần sáng
- src/engine/game/game-app.ts — màn chọn Boss: 3 mô hình char-boss-* tỉ lệ thật, mỗi con trên thẻ của nó, nhìn về người chơi, đèn fill trước
- data/scenes/kitchen.json, pettown.json, yard.json, livingroom.json — spawn/NPC/prop/hướng/ánh sáng/trần
- tests/unit/integration/playable-loop.test.ts — khẳng định tính chất (mỗi cảnh một vỏ riêng), bỏ đếm cứng
- tests/unit/world/scene-walk.test.ts — mới: đi chó bằng stepDog trên collider từng cảnh
- tests/integration/scene-budget.spec.ts — mới: ngân sách tris/draw call trong game
- assets/provenance.yaml, design/assets/asset-manifest.md — 45 mô hình mới/dẫn xuất
- v7: tools/assets/build_rooms.py (tường kem + mặt tiền phải mở ra phố; sàn bếp 1 quad + texture lặp ô 0,3 m bớt bão hoà; gờ tường cùng tông; mặc định không ghi json, `json=1` để ghi), tools/assets/prep_props.py (kính tách material thứ 2, đồ chơi trong tủ)
- v7: assets/models/env-pettown.glb, env-bep.glb, prop-quay-do-choi-a.glb (dựng lại)
- v7: src/engine/game/scene-builder.ts (`applyGlass`, `BuildTuning.glassOpacity`), src/engine/game/game-app.ts (đọc `glass_opacity`), src/engine/game/models.ts (material "tile" giữ mipmap)
- v7: data/config.json + data/config-notes.md (`glass_opacity`), data/scenes/pettown.json (background trời, giá dây sang tường trái)

## Notes (2026-12-11)

- v7 (2026-12-11, PM duyệt): Pet Town và Bếp sửa trong .glb theo moodboard; bếp ô gạch 0,3 m bớt bão hoà, bỏ sọc trắng (bếp 22 702 tris / 32 draw). Kiểm: tsc 0, vitest 253/253, smoke pass, scene-budget 4/4. Ngoại lệ "một material mỗi asset" (kính, sàn lặp) ghi ở decision-log. `prop-quay-do-choi-b.glb` (không dùng trong cảnh nào) chưa dựng lại.
- Quy ước hướng đã xác minh bằng ảnh: prop .glb quay mặt +Z (yaw 0 = nhìn vào phòng từ tường sau); NPC/Boss .glb mới quay -Z (yaw 180 = nhìn về chó).

## Test Evidence

**Story Type**: Visual/Feel — ảnh chụp retained trong production/qa/evidence/story-005-expanded-maps/ (cảm giác/timing để playtest).

## Dependencies

- world-001..004, day-flow-scenes story-004 Complete

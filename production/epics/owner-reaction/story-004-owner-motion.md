# Story 004: Chuyá»ƒn Ä‘á»™ng cá»§a chá»§ vÃ  NPC

> **Status**: Complete
> **Last Updated**: 2026-12-11
> **Type**: Visual/Feel
> **Epic**: owner-reaction

## Context
**GDD**: design/gdd/owner-reaction.md
**ADR**: N/A â€” chuyá»ƒn Ä‘á»™ng báº±ng code trÃªn mÃ´ hÃ¬nh tÄ©nh, khÃ´ng cáº§n rig (ghi trong decision-log)

Hiá»‡n chá»§/NPC chá»‰ Ä‘á»©ng yÃªn vÃ  láº¯c nháº¹; mÃ´ hÃ¬nh khÃ´ng cÃ³ clip hoáº¡t áº£nh. NgÆ°á»i chÆ¡i cáº§n tháº¥y chá»§ pháº£n á»©ng báº±ng cá»­ Ä‘á»™ng.

## Acceptance Criteria
- [ ] Má»—i pose trong `data/owner-reactions.json` (melt, shush, photo, worry, amused, warn, shock, charmed, cheer) cÃ³ má»™t Ä‘oáº¡n chuyá»ƒn Ä‘á»™ng ngáº¯n, Ä‘á»‹nh nghÄ©a trong data (`motions`), khÃ´ng viáº¿t cá»©ng trong code.
- [ ] Báº¿p: chá»§ Ä‘i tá»›i tá»§ láº¡nh/ká»‡ láº¥y thá»©c Äƒn rá»“i quay láº¡i Ä‘Æ°a cho chÃ³ (pose melt/worry); photo: giÆ¡ tay nhÆ° chá»¥p áº£nh.
- [ ] Cá»­a hÃ ng: chá»§ chá»‰ tay/láº¯c tay (warn), cÆ°á»i nhÃºn (amused/charmed).
- [ ] SÃ¢n: giÆ¡ hai tay vá»— tay (cheer) theo sá»‘ bÃ³ng.
- [ ] PhÃ²ng khÃ¡ch: tÃªn trá»™m hoáº£ng vÃ  bá» cháº¡y ra cá»­a sau khi chá»n; chá»§ giáº­t mÃ¬nh lÃ¹i láº¡i (shock), giÆ¡ tay Äƒn má»«ng (cheer).
- [ ] Chuyá»ƒn Ä‘á»™ng chá»‰ dÃ¹ng: tá»‹nh tiáº¿n theo waypoint (trÃ¡nh collider), xoay thÃ¢n/Ä‘áº§u, nhÃºn, nghiÃªng, giÆ¡ tay (náº¿u mÃ´ hÃ¬nh khÃ´ng cÃ³ xÆ°Æ¡ng: nghiÃªng/xoay cáº£ thÃ¢n); khÃ´ng cáº§n rig.
- [ ] `prefers-reduced-motion` giáº£m biÃªn Ä‘á»™ nhÆ°ng váº«n Ä‘á»•i pose rÃµ rÃ ng.
- [ ] Logic thuáº§n (Ä‘Æ°á»ng Ä‘i, thá»i lÆ°á»£ng, easing) náº±m trong `src/game/` khÃ´ng import three, cÃ³ unit test; ngÃ¢n sÃ¡ch khung hÃ¬nh khÃ´ng tÄƒng Ä‘Ã¡ng ká»ƒ.

## Out of Scope
Rig/skeleton tháº­t, animation cho chÃ³ (bÃ n chÃ¢n giá»¯ nguyÃªn), Ã¢m thanh.

## Test Evidence
`tests/unit/owner/owner-motion.test.ts`; áº£nh chuá»—i khung hÃ¬nh `production/qa/evidence/story-004-owner-motion/`.

## Files
- `src/game/owner/motion.ts` (logic thuáº§n), `src/engine/game/scene-builder.ts` (Npc.react, Ã¡p máº«u), `src/engine/game/game-app.ts`, `src/game/data/load-game.ts` (kiá»ƒu)
- `data/owner-reactions.json` (motions, scene_motions, motion_anchors, motion_defaults)
- `tests/unit/owner/owner-motion.test.ts`; áº£nh: `production/qa/evidence/story-004-owner-motion/`

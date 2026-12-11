# Gate Check — Technical Setup → Pre-Production (2026-12-11)

Workflow: standard · Review mode: lean · Panel: 2 of 4 (`technical-director`, `producer`). Creative và Art không chạy (`workflow: standard`); để có đủ bốn, chạy `/gate-check pre-production --review full`.

Gate này gộp ba chuyển liên tiếp trong một lần: Concept → Systems Design → Technical Setup → Pre-Production. Hội đồng giám đốc chỉ chạy cho chuyển cuối.

## Verdict: CONCERNS (người dùng chấp nhận rủi ro 2026-12-11)

## Artifact
- Concept → Systems Design: game-concept.md có, `/design-review` xong (NEEDS REVISION nhẹ, đã sửa). Visual Identity Anchor và prototype: khuyến nghị, chưa có (không chặn ở standard).
- Systems Design → Technical Setup: systems-index (13 hệ thống, 8 MVP), 13 GDD đủ mục (gdd-structure-check), `/review-all-gdds` = CONCERNS (không FAIL). **Chưa có GDD nào qua `/design-review` riêng.**
- Technical Setup → Pre-Production: engine, art bible 9 mục, 10 ADR (7 Accepted, gồm toàn bộ Foundation), engine-reference, test framework (5/5 pass), CI `tests.yml`, architecture.md v2, traceability index, `/architecture-review` full = CONCERNS, accessibility-requirements, interaction-patterns, UX spec thẻ tình huống, control manifest. ADR không có vòng phụ thuộc (`adr-dep-graph.sh`). Foundation gap = 0.

## Director panel
- TD-PHASE-GATE: CONCERNS — WebXR HIGH risk chưa kiểm (NOT SOURCEABLE), ADR 0006/0009/0010 Proposed, architecture.md cũ (đã sửa), ngân sách draw call lệch (đã thống nhất ≤ 100, trần 150).
- PR-PHASE-GATE: CONCERNS — tài sản 3D ~15,5 giờ dự kiến (7,5–25) / 24 giờ; quy tắc thi phủ cả code và thoại; ADR-0009 Proposed; chưa GDD nào review riêng; cần kế hoạch theo giờ.

## Rủi ro được chấp nhận
1. Chưa GDD nào qua `/design-review` riêng; `situation-choice` và `boss-traits` còn cờ Pillar 2.
2. WebXR/Web Audio/STT: không có nguồn trong repo; spike WebXR trên Quest 3 là story đầu.
3. ADR-0006, 0009, 0010 còn Proposed (story dùng chúng bị chặn).
4. Khối lượng tài sản 3D; đề xuất MVP: 1 Boss + chủ + trộm + 2 cảnh, cắt Boss 2–3 và mini-game/Shopify/giọng nói trước.
5. Luật cuộc thi chưa hỏi ban tổ chức (việc của người dùng, trước 20h00 11/12).

## Việc tiếp theo
`/create-epics` (MVP) → `/create-stories` → `/sprint-plan` → `/asset-spec` → `/dev-story`; chấp nhận ADR-0009 trước `/create-epics`.

# Story 006: Review và sửa 68 mô hình 3D có sẵn (assets/models/demo)

> **Epic**: World & Asset Loading
> **Status**: Complete
> **Layer**: Foundation
> **Type**: Visual/Feel
> **Estimate**: L
> **Manifest Version**: 2026-12-11
> **Last Updated**: 2026-12-11

## Context

**Nguồn**: E:\YTB\AnhsGameStu-paw\prototypes\paw-spective-demo\assets\models, đã chép vào `assets/models/demo/` (provenance gốc `assets/models/demo/provenance-demo.yaml`).
**Thiết kế**: `design/art/reference/figma-moodboard.png` + `.md` (chuẩn hình ảnh).
**ADR**: ADR-0005 (nguồn asset), ADR-0008 (≤25 000 tris, ≤100 draw call mỗi cảnh).
**Lý do**: người dùng báo nhiều mô hình trong bộ này đang lỗi.

## Acceptance Criteria

- [x] Mỗi mô hình trong `assets/models/demo/` có ảnh xem trước (contact sheet) và một dòng đánh giá trong `production/qa/evidence/story-006-demo-model-review/review.md`: tris, kích thước thật (m), gốc/hướng, material/texture, lỗi thấy được (thủng lưới, mặt lật, texture vỡ/sai màu, nền matte dính vào, sai tỉ lệ, lệch gốc, quá nặng), mức độ (CRITICAL/HIGH/MEDIUM/LOW/OK) và hướng xử lý (giữ / sửa / giảm lưới / thay / bỏ).
- [x] Mô hình lỗi được sửa bằng Blender (blender-scripting) hoặc làm lại từ ảnh moodboard (img-to-3d); bản sửa ghi file mới trong `assets/models/` (tên theo quy ước char-/prop-/env-), bản gốc trong demo/ giữ nguyên.
- [x] So với moodboard: nhân vật và đồ vật chính (3 Boss, chủ nhà, chủ tiệm, trộm, đồ trong 3 cảnh) giống ảnh tham chiếu.
- [x] Provenance cập nhật cho mọi file mới.

## Out of Scope

Rig/animation mới; bày cảnh (story-005).

## Files

- production/qa/evidence/story-006-demo-model-review/review.md, sheet-*.png (68 mô hình)
- assets/models/char-boss-{chanh-vang,thay-do,banh-bao}.glb (mới, 4 800 tris, tỉ lệ thật)
- assets/models/npc-{chu-nha,chu-tiem,ten-trom}.glb, prop-{am-tra,binh-gas,phich-do}.glb (thay bằng bản sửa)
- tools/assets/prep_props.py (hàn seam, fix=180, kích thước thật)
- Kiểm bằng mắt trong game: production/qa/evidence/story-005-expanded-maps/v6-boss-select.png, v6-*.png
- Còn LOW: đuôi Chanh Vàng mảnh (hình AI), đáy bình gas lởm chởm

## Test Evidence

**Story Type**: Visual/Feel — contact sheet + review.md trong production/qa/evidence/story-006-demo-model-review/.

## Dependencies

- story-005 (dùng kết quả review)

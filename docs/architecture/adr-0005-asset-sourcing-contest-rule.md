# ADR-0005: Nguồn tài sản 3D và quy tắc cuộc thi 24 giờ

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-10

## Last Verified

2026-12-10

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted. Người có thẩm quyền về luật cuộc thi là ban tổ chức (chưa hỏi).

## Summary

Prompt pack ghi mã, ảnh, model và thoại phải sinh ra trong 24 giờ thi (20h00 11/12 → 20h00 12/12). Quyết định: hệ thống nạp tài sản theo id từ `assets/` qua bảng ghi nguồn gốc; mọi tài sản của bài nộp được tạo bằng bộ skill Blender trong khung giờ thi; model làm trước chỉ dùng tạm khi dev và bị loại khỏi bản nộp cho đến khi ban tổ chức xác nhận cho phép.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (loader glTF) |
| **Domain** | Core (tài sản) / Rendering |
| **Layer** | Foundation |
| **Knowledge Risk** | MEDIUM (cách nạp .glb ở r186: kiểm `threejs.md`; `FileLoader.load()` không trả giá trị từ r184) |
| **References Consulted** | `docs/engine-reference/web/threejs.md`, `assets/provenance.yaml`, `design/gdd/game-concept.md` (Risks), `design/art/art-bible.md` Section 8 |
| **Post-Cutoff APIs Used** | Không khẳng định |
| **Verification Required** | Hỏi ban tổ chức (việc của người dùng); kiểm bản nộp không chứa tài sản chưa được phép |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0003 |
| **Enables** | World & Asset Loading, `/asset-spec`, lộ trình Blender |
| **Blocks** | Epic "World & Asset Loading", mọi story tài sản |
| **Ordering Note** | Chốt sớm, vì quyết định khối lượng công việc tài sản |

## Context

### Problem Statement
Đã có ~67 model .glb làm trước (demo cũ, worktree `e:\YTB\AnhsGameStu-paw`). README của demo ghi chúng không được dùng làm bài nộp. Cần một cách làm không phạm luật và không khóa đường nếu luật cho phép.

### Current State
Pipeline img-to-3d (Hunyuan3D-2mv + Blender) và skill `blender-scripting` chạy được cục bộ. `assets/provenance.yaml` có sẵn để ghi nguồn gốc.

### Constraints
- Luật thi nêu trên (chưa xác nhận lại).
- Chất lượng cao theo art bible (low-poly PS1, pixel 32/m, ngân sách tam giác).
- 24 giờ cho cả game.

### Requirements
- Truy vết được từng tài sản: ai/skill nào tạo, lúc nào.
- Dễ thay tài sản mà không sửa mã.

## Decision

1. Mọi tài sản nạp qua id và đường dẫn trong `data/scenes/*.json`; mã không chứa đường dẫn cứng.
2. `assets/provenance.yaml` ghi cho mỗi tài sản: `id`, `path`, `created_by` (skill: `blender-scripting` / `img-to-3d`), `created_at` (ISO), `in_contest_window` (true/false), `allowed_for_submission` (true/false).
3. **Bản nộp** (`build:single` cho thi) chỉ chứa tài sản `allowed_for_submission: true`; một test/kiểm tra build báo lỗi nếu bản nộp có tài sản `false`.
4. Tài sản làm trước giờ thi mang `in_contest_window: false` và `allowed_for_submission: false` mặc định; chỉ đổi thành `true` khi ban tổ chức xác nhận bằng văn bản (người dùng ghi vào ADR này).
5. Trong giờ thi, mọi tài sản mới do skill Blender tạo (ưu tiên `blender-scripting` cho đồ vật hình khối, `img-to-3d` cho Boss và nhân vật), ghi nguồn gốc ngay khi tạo.
6. Khi dev trước giờ thi, được dùng tài sản cũ làm **placeholder**, nhưng không vào bản nộp.

### Architecture Diagram
`scene.json → assetId → provenance.yaml (allowed?) → loader → scene`; build nộp lọc theo `allowed_for_submission`.

### Key Interfaces
`provenance.yaml` entry: `{ id, path, created_by, created_at, in_contest_window, allowed_for_submission }`.

### Implementation Guidelines
- **Must** ghi `provenance.yaml` cho mọi tài sản mới.
- **Must never** đưa tài sản `allowed_for_submission: false` vào bản nộp.
- **Must** nêu rõ trong README bài nộp nguồn tạo tài sản.

## Alternatives Considered

### Alternative 1: Dùng lại toàn bộ tài sản cũ
- **Pros**: nhanh, đã có.
- **Cons**: có thể vi phạm luật thi, rủi ro bị loại.
- **Estimated Effort**: thấp.
- **Rejection Reason**: chưa được xác nhận.

### Alternative 2: Làm mới tất cả, bỏ qua tài sản cũ
- **Pros**: chắc chắn đúng luật.
- **Cons**: tốn thời gian 24 giờ, không dùng được tài sản đã tốt.
- **Estimated Effort**: cao.
- **Rejection Reason**: chưa cần cứng nhắc: chỉ cần phân loại theo xác nhận.

## Consequences

### Positive
- Không phạm luật; đổi quyết định chỉ cần đổi cờ trong `provenance.yaml`.

### Negative
- Có thể phải làm lại tài sản nếu luật không cho tái sử dụng.

### Neutral
- Kiểm tra build thêm một bước.

## Risks
- Quên ghi provenance → test build bắt lỗi.
- Hết giờ trước khi làm đủ tài sản → thứ tự cắt đã có trong concept (mini-game, Shopify, giọng nói trước); tài sản Boss thứ hai/ba có thể là placeholder đơn giản.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| world-asset-loading.md | Nạp tài sản theo dữ liệu, thay hộp khi lỗi, ngân sách | nạp theo id, bảng provenance |
| game-concept.md | Luật cuộc thi 24 giờ (Risks) | cờ `allowed_for_submission` |
| art-bible.md Section 8 | Chuẩn tài sản, đặt tên | ghi trong provenance và thư mục |

## Performance Implications
- **CPU**: không.
- **Memory**: không.
- **Load Time**: không.
- **Network**: không.

## Migration Plan
Sao chép tài sản cũ vào `assets/` chỉ làm placeholder và ghi `allowed_for_submission: false`.

**Rollback plan**: nếu ban tổ chức cho phép, đổi cờ sang `true`.

## Validation Criteria
Kiểm tra build nộp thất bại nếu có tài sản `false`; provenance đủ mọi tệp trong `assets/`.

## Related
- `assets/provenance.yaml`; `design/gdd/game-concept.md` (Risks); `design/art/art-bible.md`
- Hành động của người dùng: hỏi ban tổ chức về việc tái sử dụng tài sản làm trước giờ thi

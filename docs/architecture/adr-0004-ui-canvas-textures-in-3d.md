# ADR-0004: Giao diện là canvas texture trong thế giới 3D

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-10

## Last Verified

2026-12-10

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Giao diện phải đọc được trong kính Quest (DOM không hiển thị trong phiên immersive) và cũng chạy trên máy tính. Quyết định: vẽ mọi thẻ bằng Canvas 2D lên texture gắn vào tấm phẳng trong cảnh 3D, dùng cùng đường vẽ cho cả Quest và máy tính.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 |
| **Domain** | UI / Rendering |
| **Layer** | Presentation |
| **Knowledge Risk** | MEDIUM (cách tạo texture từ canvas ổn định; kiểm tên API ở r186 theo `threejs.md`, đặc biệt `Source` → `TextureSource` r186) |
| **References Consulted** | `docs/engine-reference/web/threejs.md`, `current-best-practices.md` |
| **Post-Cutoff APIs Used** | Không khẳng định; kiểm `CanvasTexture` ở r186 |
| **Verification Required** | Thẻ đọc được ở 2 m trên Quest (≥ 1,5° chữ thân); vẽ lại chỉ khi nội dung đổi; không vượt 13,9 ms/khung |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0001 |
| **Enables** | UI Screens & HUD, thẻ tình huống, polaroid |
| **Blocks** | Epic "UI Screens & HUD" |
| **Ordering Note** | Sau ADR-0001 |

## Context

### Problem Statement
Platform notes: mọi màn hình phải đọc được trong kính (canvas texture trong 3D, không chỉ DOM).

### Current State
Scaffold có phủ DOM đơn giản (tiêu đề), không dùng được trong kính.

### Constraints
- Phông Baloo 2 và Be Vietnam Pro (dấu tiếng Việt), 72 fps, tải texture hợp lý.

### Requirements
- Thẻ kem viền nâu bo tròn, nút bốn cột, trạng thái trỏ/chọn/khóa, phụ đề, cỡ chữ phóng 100–150%.

## Decision

- Mỗi thẻ là một tấm phẳng (quad) với `CanvasTexture`; vẽ bằng Canvas 2D (hàm vẽ thẻ dùng chung: nền, viền, chữ, nút).
- Chỉ vẽ lại khi dữ liệu thẻ đổi (cờ `dirty`).
- Tia trỏ giao với quad rồi đổi sang tọa độ canvas để biết nút nào được trỏ.
- Máy tính dùng **cùng** thẻ trong cảnh 3D (không có DOM riêng) để một đường duy nhất cần test.
- Phông tải qua `document.fonts` trước khi vẽ; phông hệ thống làm dự phòng.

### Architecture Diagram
`UiCard(data) → draw(canvas2d) → CanvasTexture → Mesh(quad)`; trỏ: `Raycaster(quad) → uv → nút`.

### Key Interfaces
`UiCard { data, dirty, hitTest(uv): ButtonId | null, draw(ctx) }`; `ui.show(card)`, `ui.hide(card)`.

### Implementation Guidelines
- **Must** đặt thẻ cách mắt 1,5–2,5 m, world-anchored; **must never** head-locked.
- **Must** vẽ lại chỉ khi `dirty`.
- **Must** giữ kích thước canvas ≤ 1024 px chiều rộng; texture dùng lọc phù hợp để chữ nét.
- **Must never** dựa vào DOM overlay cho nội dung chơi.

## Alternatives Considered

### Alternative 1: DOM overlay
- **Pros**: dễ làm chữ, truy cập.
- **Cons**: không thấy trong phiên immersive-vr.
- **Estimated Effort**: thấp.
- **Rejection Reason**: không dùng được trong kính.

### Alternative 2: Chữ 3D (TextGeometry) hoặc SDF text
- **Pros**: sắc nét ở mọi khoảng cách.
- **Cons**: phức tạp với dấu tiếng Việt, thêm thư viện/atlas.
- **Estimated Effort**: cao.
- **Rejection Reason**: chưa cần ở quy mô này; có thể thay ở ADR sau.

## Consequences

### Positive
- Một đường vẽ cho cả hai nền tảng; khớp art bible (thẻ kem).

### Negative
- Chữ phụ thuộc độ phân giải canvas; cần chú ý bộ nhớ và vẽ lại.

### Neutral
- Có thể nâng lên SDF text sau.

## Risks
- Chữ mờ ở góc nhìn xiên → thẻ nghiêng về phía mắt, canvas đủ lớn.
- Vẽ lại quá nhiều → cờ `dirty` và đo ở cảnh nặng nhất.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| ui-screens-hud.md | Thẻ world-anchored, chữ ≥ 1,5° ở 2 m, nút ≥ 8°, không head-locked | canvas texture trên quad ở 2 m |
| situation-choice.md | bốn nút lựa chọn đọc được trong kính | `hitTest` theo uv |
| save-settings-comfort.md | cỡ chữ 100/125/150%, giảm chuyển động | tham số vẽ + animation tắt được |

## Performance Implications
- **CPU**: vẽ canvas chỉ khi `dirty`; mục tiêu < 1 ms/khung trung bình.
- **Memory**: mỗi canvas 1024×512 ≈ 2 MB; tối đa vài thẻ cùng lúc.
- **Load Time**: tải phông.
- **Network**: tải phông (nhúng vào gói `build:single`).

## Migration Plan
Thay lớp phủ DOM của scaffold bằng thẻ trong cảnh.

**Rollback plan**: đổi lớp vẽ sau interface `UiCard`.

## Validation Criteria
Đo trên Quest: chữ thân cao ≥ 5,2 cm ở 2 m; trỏ đúng nút; không vượt 13,9 ms.

## Related
- ADR-0001; `design/gdd/ui-screens-hud.md`; `design/art/art-bible.md` Section 7

# ADR-0001: WebXR bằng three.js trực tiếp (không dùng IWSDK ở bản đầu)

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-10

## Last Verified

2026-12-10 (chưa kiểm API WebXR với tài liệu three.js: xem Verification Required)

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Game cần chạy WebXR trên Quest 3 và cả trên máy tính. Quyết định dùng lớp WebXR có sẵn của three.js (`renderer.xr`) và một lớp mỏng tự viết cho nhập liệu, không cài IWSDK (`@iwsdk/core`) ở bản đầu; xem lại nếu bản đầu thiếu khả năng cần thiết.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2) |
| **Domain** | Input / Rendering (WebXR) |
| **Layer** | Foundation |
| **Knowledge Risk** | HIGH (WebXR không có trong `docs/engine-reference/web/`; **NOT SOURCEABLE** trong repo) |
| **References Consulted** | `docs/engine-reference/web/VERSION.md`, `threejs.md`, `current-best-practices.md` (không có trang WebXR) |
| **Post-Cutoff APIs Used** | Không khẳng định; các lời gọi `renderer.xr.*` dùng dưới đây là kiến thức trước cutoff và **chưa được kiểm với r186** |
| **Verification Required** | Mở bản dựng trên Quest 3 hoặc `?xr=emulate`; xác nhận: vào phiên `immersive-vr`, `local-floor`, đọc thumbstick/trigger từ `XRInputSource`, `renderer.setAnimationLoop` chạy ở 72 Hz. Đọc tài liệu three.js hiện hành trước khi viết mã. |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | None |
| **Enables** | ADR-0004 (UI trong 3D), ADR-0008 (hiệu năng Quest) |
| **Blocks** | Epic "Dog Controller & XR Input" |
| **Ordering Note** | Phải Accepted trước khi viết bất kỳ mã XR nào |

## Context

### Problem Statement
Concept ghi "Web + IWSDK" từ prompt pack, nhưng `/setup-engine` đã cài three.js thuần (starter `three`) và IWSDK **chưa cài**, không có trong engine-reference. Cần một quyết định rõ trước khi viết Dog Controller.

### Current State
Dự án có `three@0.186.1`, `vite`, `vitest`, `playwright`; chưa có mã XR.

### Constraints
- Quest 3 browser, 72 fps, ≤ 100 draw call mỗi cảnh (trần chung < 150; ADR-0008).
- Cuộc thi 24 giờ: ít rủi ro tích hợp.
- Phải chơi được trên máy tính (không có kính) và qua `?xr=emulate`.
- Không thêm phụ thuộc chưa kiểm chứng.

### Requirements
- Camera ở 0,45 m, di chuyển mượt bằng thumbstick, xoay snap, tia trỏ từ controller.
- Không bắt buộc IWSDK ECS để chạy lõi game.

## Decision

Dùng `renderer.xr` của three.js (bật XR, tham chiếu `local-floor`, vòng lặp `renderer.setAnimationLoop`) và đọc `XRInputSource` (gamepad axes, selectstart) qua một module `input` mỏng do mình viết, sau một interface `InputSource` để thay thế được. Bản máy tính dùng cùng interface với bàn phím + chuột. **Không cài IWSDK** ở bản đầu. Mốc xem lại: nếu sau Vertical Slice cần tính năng IWSDK cụ thể (ví dụ giả lập tay/controller tốt hơn), viết ADR mới thay thế.

### Architecture Diagram
```
Quest / Desktop ──► InputSource (interface)
                      ├─ XRInputSource adapter (WebXR)
                      └─ KeyboardMouse adapter
                              │
                       input module (pose, ray, confirm, zones)
```

### Key Interfaces
`InputSource { poll(dt): { move: Vec2, turn: number, confirm: boolean, ray: Ray | null } }`; module `input` phát `enteredInteractZone`, `confirm`.

### Implementation Guidelines
- Code **must** tham chiếu mọi API three.js trong `docs/engine-reference/web/threejs.md` và `deprecated-apis.md` trước khi dùng; **must never** dùng `Clock` (dùng `Timer`).
- **Must** đặt độ cao camera bằng `CAMERA_HEIGHT` từ cấu hình, không cộng chiều cao thật.
- **Must** có adapter bàn phím/chuột để test không cần kính.
- **Must never** import IWSDK trong mã game ở bản đầu.

## Alternatives Considered

### Alternative 1: IWSDK (@iwsdk/core)
- **Description**: dùng framework WebXR/ECS của Meta.
- **Pros**: tay/controller, giả lập, tiện ích XR có sẵn.
- **Cons**: chưa cài, không có tài liệu trong repo (NOT SOURCEABLE), thêm kiến trúc ECS, rủi ro tích hợp trong 24 giờ.
- **Estimated Effort**: cao hơn lúc đầu (học + cài + sửa mã quanh ECS).
- **Rejection Reason**: không kiểm chứng được ở thời điểm này; lõi game không cần.

### Alternative 2: Thư viện XR bên thứ ba khác (ví dụ wrapper React)
- **Description**: bọc three.js bằng thư viện cấp cao.
- **Pros**: nhanh cho dự án React.
- **Cons**: thêm phụ thuộc và khung UI không dùng.
- **Estimated Effort**: trung bình.
- **Rejection Reason**: không có React trong dự án.

## Consequences

### Positive
- Ít phụ thuộc, dễ kiểm thử bằng Vitest/Playwright, kiểm soát đường đi nhập liệu.

### Negative
- Tự viết lớp nhập liệu XR, tự xử lý khác biệt giữa thiết bị.

### Neutral
- Cho phép chuyển sang IWSDK sau nhờ interface `InputSource`.

## Risks
- API WebXR/three.js khác với trí nhớ → bắt buộc kiểm với tài liệu hiện hành trước khi viết mã.
- Khác biệt giữa Quest thật và giả lập → test trên Quest ở cột mốc Vertical Slice.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| dog-controller-xr-input.md | Camera 0,45 m, di chuyển mượt, snap turn, tia trỏ, chạy được không có WebXR | `renderer.xr` + adapter nhập liệu + adapter máy tính |
| ui-screens-hud.md | Trỏ và xác nhận bằng tay cầm hoặc phím 1–4 | `InputSource.ray`, `confirm` |
| save-settings-comfort.md | Kiểu xoay, vignette, tay thuận | cấu hình đọc vào adapter |

## Performance Implications
- **CPU**: nhập liệu < 0,5 ms/khung (mục tiêu).
- **Memory**: không đáng kể.
- **Load Time**: không thêm gói IWSDK.
- **Network**: không.

## Migration Plan
Chưa có mã. Nếu chuyển IWSDK: thay adapter sau interface `InputSource`.

**Rollback plan**: viết ADR thay thế; giữ interface nên đổi adapter, không đổi game.

## Validation Criteria
Vào được phiên immersive trên Quest 3, di chuyển và chọn bằng controller; chạy bằng bàn phím trên máy tính; 72 fps ở cảnh Bếp.

## Related
- `design/gdd/dog-controller-xr-input.md`
- `docs/architecture/architecture.md` (Open Questions)
- ADR-0004, ADR-0008

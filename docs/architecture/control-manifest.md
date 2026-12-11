# Control Manifest

> **Engine**: Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2)
> **Last Updated**: 2026-12-11
> **Manifest Version**: 2026-12-11
> **ADRs Covered**: ADR-0001, ADR-0002, ADR-0003, ADR-0004, ADR-0005
> **ADRs Left Out**: ADR-0006..0010 (Proposed) — quy tắc của chúng chưa vào đây
> **Status**: Active — regenerate with `/create-control-manifest update` when ADRs change

`Manifest Version` is the date this manifest was generated. Stories embed it when
they are written, and `/story-readiness` compares a story's version with this one.

Bảng quy tắc nhanh cho lập trình viên, lấy từ các ADR đã Accepted, technical preferences và engine reference. Lý do của từng quy tắc nằm trong ADR.

---

## Foundation Layer Rules

*Applies to: scene management, event architecture, input, asset loading, data*

### Required Patterns
- **Đọc nhập liệu qua interface `InputSource` (`poll(dt)` → move, turn, confirm, ray); có adapter bàn phím/chuột để chạy không cần kính** — source: ADR-0001
- **Dùng `renderer.xr` của three.js và vòng lặp `renderer.setAnimationLoop`; đặt độ cao camera bằng `CAMERA_HEIGHT` từ cấu hình** — source: ADR-0001
- **Đọc tài liệu three.js hiện hành / `docs/engine-reference/web/threejs.md` trước khi dùng bất kỳ API WebXR hay three.js nào (WebXR NOT SOURCEABLE trong repo)** — source: ADR-0001
- **Dùng `THREE.Timer` cho thời gian khung hình** — source: ADR-0001, engine-reference (`Clock` deprecated r183)
- **Logic game là mô-đun thuần dữ liệu trong `src/game/<module>/`; hệ thống nói chuyện qua `EventBus<Events>` có kiểu, đồng bộ** — source: ADR-0002
- **Truyền phụ thuộc khi khởi tạo (`createX({ bus, data, rng, clock })`); số ngẫu nhiên đi qua `Rng` có seed** — source: ADR-0002
- **Mô-đun chạm engine (world, input, ui, audio) nằm ở `src/engine/`** — source: ADR-0002
- **Mọi chữ hiển thị, điểm, ngưỡng, hằng số nằm trong `data/story.json`, `data/scenes/*.json`, `data/config.json`; nạp bằng `loadAll()` có kiểm lược đồ** — source: ADR-0003
- **Dữ liệu thiếu trường thì dùng mặc định có cảnh báo, không sập game** — source: ADR-0003
- **Nạp tài sản theo id từ `data/scenes/*.json`; ghi `assets/provenance.yaml` (`id, path, created_by, created_at, in_contest_window, allowed_for_submission`) cho mọi tài sản mới** — source: ADR-0005
- **Tài sản làm trước giờ thi mặc định `allowed_for_submission: false`; chỉ đổi khi ban tổ chức xác nhận bằng văn bản** — source: ADR-0005
- **Tài sản mới trong giờ thi tạo bằng bộ skill Blender (`blender-scripting`, `img-to-3d`)** — source: ADR-0005
- **Dùng `onLoad` callback cho `FileLoader.load()` (không trả giá trị từ r184)** — source: ADR-0005, engine-reference

### Forbidden Approaches
- **Never import IWSDK (`@iwsdk/core`) trong mã game ở bản đầu** — đã loại ở ADR-0001; muốn đổi phải có ADR thay thế — source: ADR-0001
- **Never dùng `new THREE.Clock()`** — deprecated từ r183 — source: ADR-0001
- **Never dùng singleton toàn cục cho trạng thái game** — source: ADR-0002
- **Never import `three` từ `src/game/*` (trừ `src/engine/*`)** — logic phải test được không cần WebGL — source: ADR-0002
- **Never để mô-đun gọi trực tiếp import chéo nhau thay cho bus** — tránh vòng phụ thuộc — source: ADR-0002
- **Never viết cứng chữ hiển thị, điểm, hằng số vào mã** — source: ADR-0003
- **Never dùng CSV/Google Sheets làm nguồn dữ liệu** — source: ADR-0003
- **Never đưa tài sản `allowed_for_submission: false` vào bản nộp** — source: ADR-0005
- **Never viết đường dẫn tài sản cứng trong mã** — source: ADR-0005, ADR-0003

### Performance Guardrails
- **Input**: ≤ 0,5 ms mỗi khung (mục tiêu; đo trên Quest) — source: ADR-0001
- **Dữ liệu**: nạp một lần lúc khởi động, vài chục KB — source: ADR-0003

---

## Core Layer Rules

*Applies to: day flow, boss traits, controller movement and collision*

### Required Patterns
- **Mô-đun lõi (`boss`, `day`) là hàm thuần trên dữ liệu, phát/nhận sự kiện qua bus (`enteredInteractZone`, `sceneResult`, `dayEnded`)** — source: ADR-0002
- **Ba bản ghi Boss nằm ở `data/story.json` (`speedMultiplier`, `bodyRadius`, …)** — source: ADR-0003
- **Có test dữ liệu: mỗi (Boss, bậc) có kết cục; mỗi cảnh chọn đúng 4 lựa chọn** — source: ADR-0003

### Forbidden Approaches
- **Never dùng ECS đầy đủ** — quá nặng cho quy mô này — source: ADR-0002
- **Never import `three` trong mô-đun lõi** — source: ADR-0002

### Performance Guardrails
- Bus sự kiện đồng bộ, chi phí không đáng kể — source: ADR-0002

---

## Feature Layer Rules

*Applies to: situation, owner reaction, ending, ball fetch, shop*

### Required Patterns
- **Luật chơi (điểm, bậc, kết cục, affinity, nhặt bóng) là hàm thuần, kiểm bằng Vitest không cần trình duyệt** — source: ADR-0002
- **Ngẫu nhiên nhặt bóng dùng `Rng` có seed** — source: ADR-0002
- **Nội dung thoại, kệ hàng demo, kết cục ở JSON; kiểm danh sách từ cấm bằng test dữ liệu** — source: ADR-0003

### Forbidden Approaches
- **Never viết thoại hay điểm trong mã** — source: ADR-0003

---

## Presentation Layer Rules

*Applies to: UI cards, HUD, audio, VFX*

### Required Patterns
- **Mọi thẻ UI là quad có `CanvasTexture` trong cảnh 3D, vẽ bằng Canvas 2D; cùng đường vẽ cho Quest và máy tính** — source: ADR-0004
- **Chỉ vẽ lại khi dữ liệu thẻ đổi (cờ `dirty`)** — source: ADR-0004
- **Trỏ bằng raycast vào quad → uv → `hitTest`; thẻ world-anchored cách mắt 1,5–2,5 m, canvas ≤ 1024 px rộng** — source: ADR-0004
- **Tải phông bằng `document.fonts` trước khi vẽ; có phông hệ thống dự phòng** — source: ADR-0004
- **Dùng `TextureSource` (không dùng `Source`) khi cần tham chiếu nguồn texture** — source: ADR-0004, engine-reference

### Forbidden Approaches
- **Never dựa vào DOM overlay cho nội dung chơi** — không hiển thị trong phiên immersive-vr — source: ADR-0004
- **Never head-locked UI** — source: ADR-0004
- **Never dùng chữ 3D (TextGeometry/SDF) ở bản đầu** — đã loại ở ADR-0004 — source: ADR-0004

### Performance Guardrails
- **UI canvas**: trung bình < 1 ms/khung; mỗi canvas 1024×512 ≈ 2 MB — source: ADR-0004

---

## Global Rules (All Layers)

### Naming Conventions
| Element | Convention | Example | Source |
|---------|-----------|---------|--------|
| Classes | PascalCase | `EventBus` | `naming.classes` in project.yaml |
| Variables | camelCase | `bodyRadius` | `naming.variables` in project.yaml |
| Signals/Events | `on_event_name` | `on_scene_result` | `naming.signals` in project.yaml |
| Files | kebab-case | `owner-reaction.ts` | `naming.files` in project.yaml |
| Constants | SCREAMING_SNAKE | `CAMERA_HEIGHT` | `naming.constants` in project.yaml |

> Lưu ý: tên sự kiện trong ADR-0002 (`enteredInteractZone`, `sceneResult`) viết camelCase; quy ước `on_event_name` của `naming.signals` áp dụng cho tên handler. Mâu thuẫn nhỏ này chưa giải quyết — chốt trong story đầu tiên của bus.

### Performance Budgets
| Target | Value | Source |
|--------|-------|--------|
| Framerate | 72 fps (Quest 3) | `.claude/docs/technical-preferences.md` |
| Frame budget | 13,9 ms | `.claude/docs/technical-preferences.md` |
| Draw calls | < 150 trần; mục tiêu ≤ 100 mỗi cảnh | `.claude/docs/technical-preferences.md`; GDD world-asset-loading |
| Memory ceiling | 512 MB trần; mục tiêu ≤ 128 MB texture+mesh | `.claude/docs/technical-preferences.md`; GDD world-asset-loading |
| Tam giác mỗi cảnh | ≤ 25 000 | GDD world-asset-loading (chưa có ADR hiệu năng: ADR-0008 còn Proposed) |

### Approved Libraries / Addons
- three 0.186.1, @types/three 0.186.0 — render và WebXR — `technical-preferences.md`
- vite 8.3.4, vite-plugin-singlefile 2.3.3 — build — `technical-preferences.md`
- vitest 5.0.5, @playwright/test 1.64.1 — test — `technical-preferences.md`

### Forbidden APIs (three.js 0.186.1)
Chỉ những mục áp dụng cho project này (three.js, WebGL, không dùng WebGPU/Phaser/Pixi):
- `Clock` — dùng `Timer` (deprecated r183)
- `PCFSoftShadowMap` — dùng `PCFShadowMap` hoặc `VSMShadowMap` (r182)
- `ColorManagement.fromWorkingColorSpace()` / `toWorkingColorSpace()` — dùng `workingToColorSpace()` / `colorSpaceToWorking()` (r177)
- `WebGLRenderer({ reverseDepthBuffer })` — dùng `reversedDepthBuffer` (r179)
- `RGBELoader` — dùng `HDRLoader` (r180); `RGBMLoader` đã gỡ
- `Source` — dùng `TextureSource` (r186)
- `FileLoader.load()` / `ImageBitmapLoader.load()` không trả giá trị (r184): dùng callback `onLoad`
- Source: `docs/engine-reference/web/deprecated-apis.md`
- Chưa giải quyết: các mục WebGPU (`WebGPURenderer`, `PostProcessing`, `LightProbeGrid`), `SVGLoader`, `DRACOLoader`, `LWOLoader`, `VTKLoader` bị bỏ khỏi danh sách vì dự án chưa dùng; thêm lại nếu dùng.

### Forbidden Patterns (technical-preferences.md)
- Chưa cấu hình mục nào ("None configured yet").

### Cross-Cutting Constraints
- **API WebXR, Web Audio, STT/TTS không có nguồn trong `docs/engine-reference/web/`: không khẳng định từ trí nhớ; đọc tài liệu hiện hành rồi ghi lại** — source: ADR-0001 (và ADR-0010 còn Proposed)
- **Mỗi hàm công khai có doc comment; giá trị gameplay nằm ở dữ liệu ngoài** — source: `.claude/docs/coding-standards.md`
- **Truy vết tài sản bằng `assets/provenance.yaml`** — source: ADR-0005

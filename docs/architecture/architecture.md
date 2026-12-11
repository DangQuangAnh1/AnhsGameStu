# Paw-spective — Master Architecture

## Document Status
- Version: 2 (2026-12-11: cập nhật theo ADR-0001..0010 và /architecture-review)
- Last Updated: 2026-12-10
- Engine: Web — three.js 0.186.1, Vite 8.3.4, TypeScript 7.0.2 (Vitest 5.0.5, Playwright 1.64.1)
- GDDs Covered: dog-controller-xr-input, world-asset-loading, boss-traits, day-flow-scenes, situation-choice, owner-reaction, ending-collection, ui-screens-hud, ball-fetch-minigame, ai-owner-service, audio, save-settings-comfort, pet-town-shop (13 của 13)
- ADRs Referenced: ADR-0001..0010. Accepted: 0001–0005, 0007, 0008. Proposed: 0006 (AI), 0009 (đóng gói), 0010 (Web Audio)
- TD-ARCHITECTURE: 2026-12-10 — skipped — lean mode
- LP-FEASIBILITY: 2026-12-10 — skipped — lean mode
- Soạn trong chế độ autonomous; chưa có người duyệt. TR-ID chính thức nằm ở `docs/architecture/tr-registry.yaml` (44 mục, cấp bởi `/architecture-review` 2026-12-11); bảng nhóm bên dưới chỉ là bản trích ban đầu.

## Engine Knowledge Gap Summary

| Domain | Mức rủi ro | Ghi chú |
|---|---|---|
| three.js r186 (render, loader, màu) | MEDIUM | Đã có trong `docs/engine-reference/web/threejs.md`: `Clock` → `Timer` (r183), `PCFSoftShadowMap` bị bỏ (r182), `FileLoader.load()` không trả về giá trị (r184), `ColorManagement` đổi tên (r177), `Object3D.dispose()` (r186). |
| WebXR (phiên immersive, controller, local-floor) | **HIGH, NOT SOURCEABLE** | `docs/engine-reference/web/` **không** có trang nào về WebXR; không khẳng định API từ trí nhớ. Phải đọc tài liệu three.js/WebXR hiện hành khi viết ADR WebXR. |
| IWSDK (@iwsdk/core) | **HIGH, NOT SOURCEABLE** | Không có trong engine-reference, chưa cài; quyết bằng ADR. |
| Web Audio, Web Speech / STT/TTS | MEDIUM, NOT SOURCEABLE | Không có trong engine-reference. |
| Vite 8 / TypeScript 7 (build) | HIGH | Có trong `breaking-changes.md`; đọc trước khi sửa cấu hình build. |

## System Layer Map

```
┌───────────────────────────────────────────────────────────┐
│ PRESENTATION   UI Screens & HUD · Audio                   │
├───────────────────────────────────────────────────────────┤
│ FEATURE        Situation & Choice · Owner Reaction ·      │
│                Ending & Collection · Ball Fetch ·         │
│                AI Owner Service · Pet Town Shop           │
├───────────────────────────────────────────────────────────┤
│ CORE           Day Flow & Scenes · Boss Traits            │
├───────────────────────────────────────────────────────────┤
│ FOUNDATION     Dog Controller & XR Input ·                │
│                World & Asset Loading ·                    │
│                Save, Settings & Comfort (persistence)     │
├───────────────────────────────────────────────────────────┤
│ PLATFORM       Trình duyệt Quest / máy tính · WebGL ·     │
│                WebXR · Web Audio · localStorage           │
└───────────────────────────────────────────────────────────┘
```

Lưu ý so với systems-index: Save, Settings & Comfort là hệ thống tầng Polish về thứ tự thiết kế nhưng thuộc tầng **Foundation** về kỹ thuật (mọi hệ thống đọc cài đặt từ nó). Quy tắc phụ thuộc: tầng trên gọi tầng dưới; tầng dưới không gọi tầng trên, chỉ phát sự kiện.

## Module Ownership

| Module | Sở hữu (dữ liệu / trạng thái) | Không sở hữu |
|---|---|---|
| `input` (Dog Controller & XR Input) | vị trí/hướng chó, tia trỏ, tín hiệu xác nhận, vùng kích hoạt | luật tốc độ (Boss Traits), UI |
| `world` (World & Asset Loading) | cảnh dựng, vùng đi được, va chạm, ngân sách | thứ tự cảnh (Day Flow) |
| `save` (Save, Settings & Comfort) | `localStorage` khóa `pawspective.v1.*`, cài đặt | nội dung kết cục (Ending) |
| `day` (Day Flow & Scenes) | máy trạng thái ngày, kết quả bốn buổi | điểm từng buổi (Situation, Fetch) |
| `boss` (Boss Traits) | bản ghi ba Boss, `bodyRadius`, hệ số | hành vi di chuyển (input) |
| `situation` | bảng lựa chọn, điểm, `SceneResult` | thoại chủ (Owner Reaction) |
| `owner` (Owner Reaction) | câu viết sẵn, pose, affinity | câu AI (ai) |
| `ending` | bậc, kết cục, bộ sưu tập (logic) | lưu trữ (save) |
| `fetch` (Ball Fetch) | ván nhặt bóng, điểm, chuỗi | tốc độ chó |
| `ai` (AI Owner Service) | yêu cầu/đáp STT-LLM-TTS, lọc an toàn | luật chơi, điểm |
| `ui` | canvas thẻ, trạng thái hiển thị | dữ liệu hiển thị |
| `audio` | bus, phát âm | sự kiện (các module khác) |
| `shop` | dữ liệu kệ, thẻ sản phẩm | cảnh Pet Town |

Dữ liệu thiết kế nằm ngoài mã: `data/story.json` (cảnh, lựa chọn, kết cục, Boss, kệ), `data/scenes/*.json` (bố cục cảnh), `data/config.json` (ngân sách, hằng số).

## Data Flow

**Vòng lặp khung hình** (`setAnimationLoop`, Timer):
`input.update(dt)` → `day.update(dt)` (kích hoạt vùng, đổi trạng thái) → module đang hoạt động (`situation` hoặc `fetch`) → `owner.update` → `ui.render` → `renderer.render`.

**Luồng một buổi** (sự kiện, không gọi chéo trực tiếp):
`input: enteredInteractZone(id)` → `day` mở `situation` → người chơi xác nhận → `situation: SceneResult{sceneId, choiceIndex, points}` → `owner: reaction(sceneId, choiceIndex, boss)` (≤ 0,3 s, viết sẵn) ∥ `ai: requestLine(ctx)` (≤ 3 s, tùy chọn) → `ui` hiển thị → `day: SceneEnd` → cảnh kế.
**Cuối ngày**: `day` gửi `SceneResult[4]` → `ending: compute()` → `ui` polaroid → `save` ghi bộ sưu tập.

**Bus sự kiện**: một bus kiểu có kiểu (typed event emitter) đơn giản, đồng bộ, không dùng singleton toàn cục; truyền qua dependency injection để test được.

## API Boundaries

Giao diện công khai tối thiểu (TypeScript, mô tả rút gọn):

- `input`: `onEnterZone(cb)`, `onConfirm(cb)`, `setLocked(bool)`, `pose(): {pos, dir}`, `pointerHit(): UiHit | null`.
- `world`: `loadScene(id): Promise<SceneHandle>`, `preloadScene(id)`, `unloadScene(id)`, `isWalkable(x,z)`.
- `day`: `start(bossId)`, `currentScene()`, sự kiện `sceneResult`, `dayEnded`.
- `situation`: `open(sceneId)`, `choose(index)`; phát `SceneResult`.
- `owner`: `react(result, boss): Reaction`, `affinity(results)`.
- `ending`: `compute(results[4], boss): EndingId`, `collection()`.
- `ai`: `request(ctx, budgetMs): Promise<Line | null>` — luôn resolve trong ngân sách (null khi hết giờ).
- `save`: `getSettings()`, `setSetting(k,v)`, `unlock(endingId)`, `collection()`.
- `ui`: `show(card)`, `hide(card)`; trả sự kiện chọn qua bus.
- `audio`: `play(cue, opts)`, `setVolume(bus, v)`.

Mọi module dữ liệu-thuần (`situation`, `owner`, `ending`, `fetch` logic, `boss`) **không import three.js**; chỉ `world`, `input`, `ui`, `audio` chạm engine. Nhờ vậy logic kiểm thử bằng Vitest không cần WebGL.

## ADR Audit

Đã có 10 ADR (xem Document Status). Quyết định ở các mục dưới nay do ADR-0001..0005, 0007, 0008 (Accepted) bảo chứng; các phần AI, đóng gói và Web Audio còn ở ADR Proposed (0006, 0009, 0010).

## Required ADRs

Foundation (viết trước, chặn mọi thứ khác):
1. **ADR-0001 WebXR: three.js trực tiếp hay IWSDK** — Foundation/Input, HIGH, NOT SOURCEABLE.
2. **ADR-0002 Kiến trúc mã: module thuần dữ liệu + bus sự kiện + dependency injection** — Core.
3. **ADR-0003 Dữ liệu điều khiển bằng JSON (story, scene, config)** — Core/Data.
4. **ADR-0004 Giao diện: canvas texture trong 3D, và DOM cho máy tính?** — UI, MEDIUM.

Core/Feature:
5. **ADR-0005 Nguồn tài sản 3D và quy tắc cuộc thi** (tạo mới trong 24 giờ hay tái sử dụng .glb có sẵn; xác nhận ban tổ chức) — Scope.
6. **ADR-0006 Máy chủ AI nhẹ (STT/LLM/TTS), ngân sách 3 s, thoại dự phòng** — Networking, NOT SOURCEABLE.
7. **ADR-0007 Lưu cục bộ (`localStorage`, khóa, phiên bản)** — Persistence.

Presentation:
8. **ADR-0008 Ngân sách hiệu năng Quest và đo lường (draw call, tam giác, bộ nhớ)** — Rendering, MEDIUM.
9. **ADR-0009 Đóng gói: `build` và `build:single`** — Build.
10. **ADR-0010 Âm thanh Web Audio: bus, ducking** — Audio, HIGH, NOT SOURCEABLE (Proposed).

## Architecture Principles

1. **Thoại viết sẵn là mặc định, AI là phần thêm** (Pillar 3): không đường đi nào của game phụ thuộc mạng.
2. **Logic không biết engine**: luật chơi là hàm thuần trên dữ liệu; engine chỉ là lớp hiển thị và nhập liệu (kiểm thử được, đổi được).
3. **Dữ liệu ngoài mã**: câu chữ, điểm, ngưỡng, vị trí nằm trong JSON để chỉnh không cần biên dịch (coding standards).
4. **Ngân sách trước, tính năng sau** (ADR-0008): 72 fps, ≤ 100 draw call mỗi cảnh (trần chung < 150), ≤ 128 MB (mục tiêu) là điều kiện chấp nhận mọi tài sản.
5. **Mọi thứ chơi được bằng tay cầm, không cần mic, không cần mạng.**

## Open Questions

- ~~IWSDK hay three.js thuần (ADR-0001)~~ — đã quyết: three.js trực tiếp (Accepted 2026-12-11). Còn lại: kiểm API WebXR trên Quest 3 (spike đầu Pre-Production).
- ~~Nguồn tài sản (ADR-0005)~~ — đã quyết (Accepted); còn việc của người dùng: hỏi ban tổ chức về tái sử dụng tài sản làm trước giờ thi.
- Máy chủ AI chạy ở đâu và miễn phí không (ADR-0006).
- Quest có chạy được `build:single` với toàn bộ tài sản nhúng (kích thước tệp) không (ADR-0009, đo thật).
- Số liệu mục tiêu 1,5°/8° (UI) cần xác nhận trên Quest.

## Technical Requirements Baseline (provisional)

Trích theo nhóm từ 13 GDD (chưa đếm từng yêu cầu; `/architecture-review` sẽ liệt kê và đánh số chính thức). Nhóm chính: TR-input (camera 0,45 m, vignette, snap turn, vùng kích hoạt, va chạm `bodyRadius`); TR-world (≤ 25 000 tam giác/cảnh, ≤ 100 draw call, mục tiêu tải 3 s, thay hộp khi lỗi); TR-boss (ba bản ghi, chênh tốc độ ≥ 0,3); TR-day (bốn buổi cố định, mũi tên sau 40 s, NPC tự đến sau 90 s); TR-situation (4 lựa chọn, điểm 0–3); TR-owner (phản ứng viết sẵn ≤ 0,3 s, affinity); TR-ending (13 kết cục, bí mật `[3,3,—,3]`); TR-ui (chữ ≥ 1,5°, nút ≥ 8°); TR-fetch (60 s, ngưỡng 0/3/6/10); TR-ai (≤ 3 s, bộ lọc, không khóa API trong gói); TR-audio (bus, ducking, đỉnh −3 dBFS); TR-save (khóa `pawspective.v1.*`); TR-shop (≤ 2 sản phẩm, không thanh toán).

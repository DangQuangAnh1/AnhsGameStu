# World & Asset Loading

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 1 (Nhìn từ mắt chó), Pillar 4 (Vui, ngắn, đọc được)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: systems-designer, technical-artist, engine-programmer not consulted — Lean mode. Review manually before production.

## Summary

Hệ thống nạp mô hình `.glb` và texture, dựng từng cảnh của ngôi nhà từ dữ liệu (không viết cứng vị trí), và giữ trong ngân sách Quest. Nó suy ra từ nhu cầu kỹ thuật chứ không có trong concept: mọi cảnh, nhân vật, đồ vật đều đi qua đây.

> **Quick reference** — Layer: `Foundation` · Priority: `MVP` · Key deps: `None`

## Overview

World & Asset Loading đọc một tệp mô tả cảnh (`data/scenes/*.json`) liệt kê tài sản, vị trí, hướng, tỉ lệ và vùng va chạm của từng vật, nạp các `.glb` cần thiết, gộp vật tĩnh theo cảnh để giữ số draw call, và trả cho Day Flow một cảnh sẵn sàng. Mọi chuẩn tài sản (số tam giác, texture, đặt tên) lấy từ Section 8 của art bible. Người chơi không thấy hệ thống này; họ chỉ thấy cảnh hiện ra nhanh và mượt.

## Detailed Design

### Core Rules

1. Mỗi cảnh có một tệp mô tả cảnh; mã không chứa tọa độ đồ vật.
2. Tài sản chia hai nhóm: **dùng chung** (3 Boss, người chủ, bóng, thẻ UI) nạp một lần khi vào game; **theo cảnh** (nội thất, môi trường) nạp khi vào cảnh và giải phóng khi rời cảnh.
3. Tài sản tĩnh cùng vật liệu của một cảnh được gộp mesh (merge) khi nạp; vật động (chó, chủ, bóng) giữ riêng.
4. Mọi texture dùng lọc nearest, không mipmap, theo art bible.
5. Mỗi cảnh phải có một **vùng đi được** (walkable) và các hộp va chạm đơn giản đi kèm trong tệp mô tả cảnh.
6. Nạp thiếu một tài sản không làm game dừng: thay bằng khối hộp màu `#EADBC3` cùng kích thước, ghi một cảnh báo (xem Edge Cases).
7. Màn hình tải hiện thẻ kem "Đang dọn nhà…" với thanh tiến độ; mục tiêu cảnh sẵn sàng trong `SCENE_LOAD_TARGET_S = 3 s` trên Quest.
8. Tải trước (preload) cảnh kế tiếp trong lúc người chơi chọn ở cảnh hiện tại.

### States and Transitions

| State | Mô tả | Vào bằng | Thoát bằng |
|---|---|---|---|
| Idle | Chưa nạp gì | Khởi động | Yêu cầu nạp cảnh |
| Loading | Đang nạp tài sản | `loadScene(id)` | Xong hoặc lỗi |
| Ready | Cảnh dựng xong, đang chạy | Nạp xong | `unloadScene` |
| Degraded | Có tài sản bị thay bằng hộp | Lỗi nạp một phần | `unloadScene` |

### Interactions with Other Systems

- **Day Flow & Scenes** gọi `loadScene(id)`, `preloadScene(id)`, `unloadScene(id)`; nhận `sceneReady(id, degraded)`.
- Cung cấp cho Dog Controller: vùng đi được và hộp va chạm.
- Cung cấp cho Ball Fetch: vùng sân (`area`) và hàm "chỗ này chó đứng được không".
- Cung cấp cho UI: tham chiếu tới các điểm neo thẻ trong cảnh.

## Formulas

**Ngân sách cảnh**

`sceneTriangles = Σ meshTriangles` (sau khi gộp) và `sceneDrawCalls = số vật liệu của vật tĩnh + số vật động`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| SCENE_TRI_BUDGET | int | 5 000–60 000 | data file | Tổng tam giác môi trường mỗi cảnh (mặc định 25 000) |
| SCENE_DRAW_BUDGET | int | 30–150 | data file | Draw call mỗi cảnh (mặc định 100; trần cả game 150) |
| TEXTURE_MEM_BUDGET_MB | int | 32–512 | data file | Texture + mesh cả game (mặc định 128 MB; trần Quest 512) |

**Output Range:** cảnh hợp lệ khi `sceneTriangles ≤ SCENE_TRI_BUDGET` và `sceneDrawCalls ≤ SCENE_DRAW_BUDGET`.
**Example:** Bếp 22 400 tam giác, 78 draw call ⇒ hợp lệ; một cảnh 31 000 tam giác ⇒ ghi cảnh báo ngân sách khi dựng.

## Edge Cases

- **Nếu một `.glb` không tồn tại hoặc hỏng**: thay bằng khối hộp màu `#EADBC3` cùng kích thước khai báo, đánh dấu cảnh Degraded, ghi tên tài sản vào log; cảnh vẫn chạy.
- **Nếu tổng bộ nhớ vượt `TEXTURE_MEM_BUDGET_MB`**: giải phóng cảnh trước ngay (nếu chưa), rồi ghi cảnh báo; không nạp thêm cho đến khi dưới ngân sách.
- **Nếu preload chưa xong khi người chơi sang cảnh mới**: giữ màn hình tải thêm đến khi xong; tối đa 8 giây, sau đó hiển thị cảnh Degraded.
- **Nếu tệp mô tả cảnh sai định dạng**: dừng ở màn "Có lỗi khi dựng nhà", cho nút "Thử lại"; không để màn hình trống.
- **Nếu tài sản vượt ngân sách tam giác của loại**: nạp bình thường nhưng ghi cảnh báo (kiểm tra ở bước nhập, không chặn chạy).
- **Nếu vật tĩnh nằm trên vùng đi được nhưng không có hộp va chạm**: bị coi là lỗi dữ liệu, ghi cảnh báo.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Day Flow & Scenes | Day Flow → này | Hard | `loadScene`, `preloadScene`, `unloadScene`, `sceneReady` |
| Dog Controller & XR Input | này → Controller | Hard | vùng đi được, va chạm |
| Ball Fetch Mini-game | này → Ball Fetch | Hard | vùng sân, "đứng được" |
| UI Screens & HUD | này → UI | Soft | điểm neo thẻ |
| Pet Town Shop | này → | Soft | mô hình kệ, sản phẩm |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| SCENE_TRI_BUDGET | 25 000 | 10 000–40 000 | 72 fps trên Quest |
| SCENE_DRAW_BUDGET | 100 | 60–120 | Frame time 13,9 ms |
| TEXTURE_MEM_BUDGET_MB | 128 | 64–256 | Ổn định trình duyệt |
| SCENE_LOAD_TARGET_S | 3 | 1–6 | Cảm giác chờ |

## Visual/Audio Requirements

- Màn hình tải: thẻ kem `#FFF8EC` viền `#8B5A3C`, thanh tiến độ vàng `#FFD166`, một chú chó hoạt hình vẫy đuôi.
- Cảnh dựng theo art bible: màu chủ từng buổi (Section 2), texture ô pixel 32/m (Section 8).

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| Ngân sách số tam giác, draw call, bộ nhớ | art-bible.md Section 8 | Bảng 8b |
| Gọi tải cảnh | day-flow-scenes.md | `loadScene` / `sceneReady` |

## Acceptance Criteria

- **GIVEN** cảnh Bếp, **WHEN** nạp xong, **THEN** `sceneTriangles ≤ 25 000` và `sceneDrawCalls ≤ 100` (đo bằng bộ đếm trong game).
- **GIVEN** một `.glb` bị xóa khỏi thư mục, **WHEN** nạp cảnh chứa nó, **THEN** cảnh chạy được, vật đó là hộp `#EADBC3`, log ghi đúng tên tài sản, trạng thái Degraded.
- **GIVEN** đang ở cảnh Bếp, **WHEN** rời sang Pet Town, **THEN** tài sản riêng của Bếp được giải phóng (bộ nhớ giảm ≥ 80% phần của cảnh đó).
- **GIVEN** mạng bình thường, **WHEN** vào cảnh trên Quest, **THEN** cảnh sẵn sàng trong ≤ 3 s (đo thực tế).
- **GIVEN** tệp mô tả cảnh sai JSON, **WHEN** nạp, **THEN** hiện thẻ lỗi có nút "Thử lại", không treo.
- Tổng texture + mesh toàn game ≤ 128 MB (mục tiêu) và không bao giờ > 512 MB (trần).

## Open Questions

- Gộp mesh làm mất che khuất (occlusion): có cần chia theo phòng? (đo thật)
- Nén `.glb` (meshopt/Draco): chưa kiểm trong tài liệu engine-reference; quyết khi đo kích thước bản một tệp.
- Quy tắc cuộc thi về nguồn tài sản: xem concept (Risks) và ADR tài sản.

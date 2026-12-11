# Audio

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 1 (Nhìn từ mắt chó), Pillar 3 (Chủ luôn đáp lại)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: audio-director, sound-designer not consulted — Lean mode. Review manually before production.

## Summary

Âm thanh của game: tiếng bước chân, tiếng nhà bếp, giọng chủ (TTS hoặc thu sẵn), tiếng bóng, nốt chuyển buổi, và âm xác nhận giao diện. Âm thanh luôn đi kèm một tín hiệu nhìn thấy (không thông tin nào chỉ có âm thanh). Âm tỏa theo không gian để người chơi nghe chủ ở đúng hướng.

> **Quick reference** — Layer: `Presentation` · Priority: `Vertical Slice` · Key deps: `Owner Reaction, AI Owner Service`

## Overview

Audio quản lý một bus nhỏ (giọng, hiệu ứng, môi trường, giao diện) trên Web Audio. Hệ thống phát âm thanh theo sự kiện từ các hệ thống khác, tỏa theo vị trí 3D cho giọng chủ và hiệu ứng trong cảnh, và tôn trọng cài đặt âm lượng/tắt tiếng. Bản đầu không có nhạc nền bắt buộc: chỉ nốt ngắn chuyển buổi và môi trường nhẹ. Không âm thanh nào là cách duy nhất truyền thông tin cần thiết để chơi.

## Detailed Design

### Core Rules

1. **Bus**: `voice` (giọng chủ), `sfx` (bước chân, bóng, vật), `ambient` (nền từng cảnh), `ui` (giao diện). Mỗi bus có âm lượng riêng và master.
2. **Sự kiện → âm** (tối thiểu):

| Sự kiện | Âm | Bus |
|---|---|---|
| Đi (mỗi bước) | tiếng móng nhẹ, khác theo nền (gạch / gỗ / cỏ) và Boss | sfx |
| Trỏ vào nút | "tách" nhẹ | ui |
| Xác nhận | "ting" | ui |
| Chủ phản ứng | TTS hoặc thu sẵn + tiếng động nhỏ | voice |
| Chuyển buổi | nốt ngắn khác nhau theo buổi | ui |
| Ném / nhặt / giao bóng | "vút" / "tách" / "ting" tăng cao theo chuỗi | sfx |
| Trượt bóng, thua chuỗi | "bụp" thấp | sfx |
| Kết cục | nốt kết thúc ấm + "bộp" đóng tem | ui |
| Đếm ngược 3 giây cuối | tích tắc | ui |

3. **Nền theo cảnh**: Bếp (nồi, vòi nước nhẹ), Pet Town (đông vui xa, chuông cửa), Sân (gió, chim), Phòng khách đêm (đồng hồ, côn trùng, tiếng cọt kẹt xa). Âm lượng nền thấp để giọng chủ luôn nghe rõ.
3b. **Giọng chủ**: ưu tiên cao nhất; khi giọng phát, hạ bus `ambient` xuống `DUCK_DB = −8 dB`.
4. **Âm không gian**: giọng chủ và tiếng đồ vật dùng bộ panner 3D tại vị trí nguồn; bước chân và UI không tỏa.
5. **Mọi âm quan trọng có phản hồi nhìn thấy** (phụ đề, tick, vòng chỉ báo): không thông tin chỉ có âm.
6. **Bắt đầu âm thanh chỉ sau một thao tác người chơi** (chính sách trình duyệt); màn Title có nút Bắt đầu cũng là cử chỉ mở âm.
7. **Âm lượng mặc định** an toàn: master 0,7; giọng 1,0; hiệu ứng 0,8; nền 0,4; UI 0,6. Không có đỉnh tiếng to bất ngờ (giới hạn đỉnh −3 dBFS).
8. **Không có tiếng nổ, kêu thét hay âm bạo lực** (Anti-Pillar); tên trộm có tiếng "á!" hài.

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| Locked | Mở trang | Cử chỉ đầu tiên |
| Running | Mở khóa | Tạm dừng / đóng |
| Muted | Tắt tiếng | Bật lại |
| Ducking | Giọng chủ phát | Giọng chủ xong |

### Interactions with Other Systems

- **Owner Reaction** → này: phát câu thoại (TTS/thu sẵn), kèm vị trí chủ.
- **AI Owner Service** → này: dữ liệu TTS.
- **Ball Fetch / Situation & Choice / Day Flow / Ending & Collection / UI**: sự kiện phát âm.
- **Save, Settings & Comfort** → này: âm lượng, tắt tiếng.

## Formulas

**Hạ nền khi giọng phát**

`ambientGain = baseAmbient × 10^(DUCK_DB / 20)` khi `voicePlaying`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| baseAmbient | float | 0–1 | data file / cài đặt | 0,4 |
| DUCK_DB | float (dB) | −20–0 | data file | −8 |
| voicePlaying | bool | — | calculated | Có giọng đang phát |

**Output Range:** hệ số 0,4 → 0,16 khi hạ; về lại 0,4 trong `DUCK_RELEASE_S = 0,4 s`.
**Example:** `10^(−8/20) = 0,398` ⇒ nền 0,4 giảm còn 0,159.

## Edge Cases

- **Nếu trình duyệt chặn âm thanh đến khi có thao tác**: hiện nút Bắt đầu bắt buộc bấm ở Title; trước đó không báo lỗi.
- **Nếu một tệp âm thanh thiếu hoặc lỗi giải mã**: bỏ qua im lặng và ghi cảnh báo; game tiếp tục.
- **Nếu hai giọng chủ chồng nhau (viết sẵn rồi AI)**: phát giọng viết sẵn xong rồi mới phát giọng AI nếu còn kịp; nếu không kịp, chỉ hiện chữ.
- **Nếu TTS không có**: chỉ phụ đề; không báo lỗi cho người chơi.
- **Nếu tab bị ẩn**: tạm dừng âm; quay lại thì tiếp tục.
- **Nếu nhiều tiếng bước chân dồn dập**: giới hạn tối đa 1 bước chân mỗi 0,18 s.
- **Nếu người chơi bật "Tắt tiếng"**: mọi bus im, phụ đề vẫn hiển thị.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Owner Reaction | này ← | Soft | giọng, vị trí |
| AI Owner Service | này ← | Soft | TTS |
| Ball Fetch Mini-game | này ← | Soft | sự kiện bóng |
| Situation & Choice | này ← | Soft | âm chọn |
| Day Flow & Scenes | này ← | Soft | nốt chuyển buổi, nền |
| Ending & Collection | này ← | Soft | âm kết cục |
| UI Screens & HUD | này ← | Soft | âm giao diện |
| Save, Settings & Comfort | này ← | Soft | âm lượng |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| masterVolume | 0,7 | 0–1 | Tổng |
| voice/sfx/ambient/ui | 1,0 / 0,8 / 0,4 / 0,6 | 0–1 | Cân bằng |
| DUCK_DB | −8 dB | −20–0 | Giọng rõ |
| FOOTSTEP_MIN_GAP_S | 0,18 | 0,1–0,4 | Mật độ bước |
| PEAK_LIMIT_DBFS | −3 | −6–0 | An toàn nghe |

## Visual/Audio Requirements

- Bản đồ âm thanh theo phong cách phẳng, ấm; tiếng bước chân/tiếng bóng "tròn", không chói.
- 📌 **Asset Spec** — Visual/Audio đã định nghĩa; chạy `/asset-spec system:audio` sau khi duyệt art bible.
- Âm lượng nền theo buổi: sáng sáng, trưa đông, chiều gió, tối thưa và lạnh (khớp mood art bible Section 2).

## Game Feel

- Xác nhận có âm trong ≤ 1 khung.
- Chuỗi bóng nghe thấy: cao độ tăng dần theo chuỗi.

## UI Requirements

Cài đặt âm lượng: thanh trượt master và ba bus, nút Tắt tiếng; spec chi tiết ở `design/ux/` khi chạy `/ux-design`.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| Giọng chủ, thời hạn | owner-reaction.md, ai-owner-service.md | TTS ≤ 3 s |
| Chuỗi bóng tăng cao | ball-fetch-minigame.md | `STREAK_CAP 5` |
| Mood từng buổi | art-bible.md Section 2 | nền theo cảnh |
| Âm lượng, tắt tiếng | save-settings-comfort.md | lưu cài đặt |

## Acceptance Criteria

- **GIVEN** trang vừa mở, **WHEN** chưa có thao tác, **THEN** không có lỗi âm thanh trong console; sau nút Bắt đầu âm hoạt động.
- **GIVEN** giọng chủ phát, **WHEN** đo bus nền, **THEN** giảm ≥ 7 dB trong ≤ 0,2 s và trở lại sau khi giọng dứt (≤ 0,4 s).
- **GIVEN** chuỗi bóng 1 → 5, **WHEN** nghe âm "ting", **THEN** cao độ tăng dần qua từng bóng (kiểm bằng giá trị tần số trong test).
- **GIVEN** tệp âm thiếu, **WHEN** sự kiện phát, **THEN** không lỗi, ghi cảnh báo.
- **GIVEN** tắt tiếng, **WHEN** chủ nói, **THEN** phụ đề vẫn hiển thị và không có âm.
- **GIVEN** mọi sự kiện trong bảng Core Rules, **WHEN** kiểm tra, **THEN** mỗi sự kiện có cue nhìn thấy đi kèm.
- **GIVEN** âm lượng mặc định, **WHEN** đo đỉnh, **THEN** ≤ −3 dBFS.

## Open Questions

- Có nên có nhạc nền nhẹ (ukulele?) ở bản đầy đủ? Bản đầu không.
- TTS thu sẵn hay sinh ngay: cân nhắc theo thời gian thi (ADR).

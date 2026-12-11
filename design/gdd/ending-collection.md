# Ending & Collection

> **Status**: Designed (chưa review độc lập)
> **Author**: user + Claude (autonomous)
> **Last Updated**: 2026-12-10
> **Last Verified**: 2026-12-10
> **Implements Pillar**: Pillar 2 (Cơ thể quyết định luật), Pillar 4 (Vui, ngắn, đọc được)
> **Creative Director Review (CD-GDD-ALIGN)**: SKIPPED 2026-12-10 — lean mode
> **Specialists**: game-designer, systems-designer not consulted — Lean mode. Review manually before production.

## Summary

Hệ thống tổng hợp bốn buổi thành một điểm ngày, chọn một trong 13 kết cục (3 Boss × 4 bậc + 1 bí mật), hiển thị polaroid kết cục và quản lý bộ sưu tập 13 ô. Đây là phần thưởng và lý do chơi lại với Boss khác.

> **Quick reference** — Layer: `Feature` · Priority: `MVP` · Key deps: `Situation & Choice, Owner Reaction`

## Overview

Cuối buổi Tối, Ending nhận mảng bốn kết quả, cộng điểm (0–12), kiểm tra tổ hợp bí mật, rồi xác định kết cục: nếu khớp bí mật thì kết cục bí mật, ngược lại theo Boss và bậc điểm. Người chơi xem kết cục dạng thẻ polaroid (tiêu đề, đoạn văn, điểm, lời của chủ về mức thân thiết) rồi chọn "Ngày mới" (cùng Boss), "Đổi Boss" hoặc "Bộ sưu tập". Kết cục đã mở được ghi nhớ trong bộ sưu tập (lưu cục bộ qua Save).

## Detailed Design

### Core Rules

1. **Điểm ngày** `dayScore = Σ scenePoints` của bốn buổi (0–12).
2. **Bậc** (`tier`, 0 là tốt nhất) dựa vào ngưỡng tối thiểu `tiers = [10, 7, 4, 0]`: bậc là chỉ số nhỏ nhất `i` thỏa `dayScore ≥ tiers[i]`.

| dayScore | 10–12 | 7–9 | 4–6 | 0–3 |
|---|---|---|---|---|
| tier | 0 | 1 | 2 | 3 |

3. **Mười hai kết cục thường** = Boss × bậc; mỗi ô có `title` và `text` (`data/story.json` → `endings[boss][tier]`). Ví dụ bậc 0: Chanh Vàng "Ngôi sao cả khu phố", Thầy Đồ "Người gác đêm huyền thoại", Bánh Bao "Ngôi sao mạng xã hội".
4. **Kết cục bí mật** (1): mở khi lựa chọn các buổi chọn là `secret.picks = [3, 3, null, 3]` (chỉ số 3 = lựa chọn thứ tư ở Bếp, Pet Town và Phòng khách; `null` = cảnh Sân không xét). Mọi Boss đều mở được; tiêu đề "Diễn viên xuất sắc". Kết cục bí mật **ưu tiên** hơn kết cục thường.
5. **Chữ thân thiết** ở màn kết cục theo `affinity` cuối ngày (xem Owner Reaction).
6. **Màn kết cục** gồm: polaroid hơi nghiêng, tem bậc (sao / tròn / X + số), điểm, dòng thân thiết, ba nút: `Ngày mới`, `Đổi Boss`, `Bộ sưu tập`.
7. **Bộ sưu tập**: lưới 13 ô (3 hàng theo Boss × 4 bậc + 1 ô bí mật). Ô đã mở hiện tiêu đề; ô chưa mở xám be với dấu "?" (ô bí mật không tiết lộ gợi ý chi tiết, chỉ một dòng "Có một kết cục bí mật...").
8. **Lưu**: mỗi lần mở một kết cục mới, ghi vào bộ nhớ cục bộ (xem Save, Settings & Comfort); số đã mở hiển thị "7/13".
9. Kết cục mới mở hiện nhãn "MỚI!" một lần.

### States and Transitions

| State | Vào bằng | Thoát bằng |
|---|---|---|
| Computing | Nhận mảng 4 kết quả | Có kết cục |
| ShowingEnding | Tính xong | Bấm một nút |
| ShowingCollection | Bấm "Bộ sưu tập" hoặc từ Title | Quay lại |
| Restarting | "Ngày mới" / "Đổi Boss" | Day Flow nhận lệnh |

### Interactions with Other Systems

- **Day Flow** → này: mảng `SceneResult[4]` và id Boss; này → Day Flow: lệnh `newDay` / `changeBoss`.
- **Owner Reaction** → này: affinity cuối ngày.
- **Này → UI Screens & HUD**: dữ liệu polaroid và lưới sưu tập.
- **Này ↔ Save, Settings & Comfort**: đọc/ghi các ô đã mở.
- **Boss Traits** → này: id Boss.

## Formulas

**Điểm và bậc**

`dayScore = Σ_{i=1..4} points_i`, `tier = min{ i | dayScore ≥ tiers[i] }`, `endingId = secretMatch ? "secret" : bossId + "-" + tier`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| points_i | int | 0–3 | data file | Điểm từng buổi (Situation & Choice; Ball Fetch cho Sân) |
| tiers | int[4] | [10,7,4,0] | data file | Ngưỡng tối thiểu từng bậc |
| secret.picks | int?[4] | [3,3,null,3] | data file | Tổ hợp mở bí mật |
| secretMatch | bool | — | calculated | Mọi vị trí khác `null` khớp `choiceIndex` |

**Output Range:** 13 kết cục khả dĩ; mỗi ngày đúng một.
**Example:** điểm 3+3+2+3 = 11 ⇒ bậc 0; điểm 0+0+1+0 = 1 ⇒ bậc 3; lựa chọn [3,3,—,3] (điểm 0+0+x+0 ≤ 3) ⇒ bí mật dù bậc 3.

## Edge Cases

- **Nếu điểm đúng ngưỡng (10, 7, 4)**: thuộc bậc cao hơn (≥).
- **Nếu bí mật khớp nhưng cảnh Sân có điểm cao (3)**: vẫn bí mật (Sân không xét), điểm 0+0+3+0 = 3.
- **Nếu một buổi thiếu kết quả (lỗi)**: coi điểm 0 và `choiceIndex = −1`; bí mật không khớp; ghi cảnh báo.
- **Nếu dữ liệu `endings` thiếu một ô**: hiện kết cục chung "Một ngày trôi qua" và ghi cảnh báo; không chặn.
- **Nếu bộ nhớ cục bộ bị tắt (chế độ riêng tư)**: bộ sưu tập chỉ giữ trong phiên; hiện nhãn "chưa lưu được".
- **Nếu bộ sưu tập đã đủ 13/13**: hiện một con tem "Đủ bộ!" và không có nhãn mới nữa.
- **Nếu người chơi bấm "Ngày mới" khi kết cục chưa hiện xong hiệu ứng**: nhận ngay.

## Dependencies

| Hệ thống | Hướng | Loại | Giao diện |
|---|---|---|---|
| Day Flow & Scenes | này ↔ | Hard | `SceneResult[4]`, `newDay`, `changeBoss` |
| Situation & Choice | này ← | Hard | `points`, `choiceIndex` |
| Ball Fetch Mini-game | này ← | Hard | điểm Sân qua `SceneResult` |
| Owner Reaction | này ← | Soft | affinity |
| Boss Traits | này ← | Hard | id Boss |
| UI Screens & HUD | này → | Hard | polaroid, lưới sưu tập |
| Save, Settings & Comfort | này ↔ | Soft | ô đã mở |
| Audio | này → Audio | Soft | âm kết cục, đóng tem |

## Tuning Knobs

| Knob | Mặc định | Khoảng an toàn | Ảnh hưởng |
|---|---|---|---|
| tiers | [10,7,4,0] | giảm dần, tier cuối 0 | Độ khó đạt bậc tốt |
| secret.picks | [3,3,null,3] | mọi tổ hợp 0–3/null | Độ khó tìm bí mật |
| Số bậc | 4 | cố định | Cấu trúc 13 kết cục |

## Visual/Audio Requirements

- Polaroid kem `#FFF8EC` viền nâu, hơi nghiêng; nền `#EADBC3`; ảnh trong khung là hình Boss trong tư thế buổi cao điểm.
- Tem bậc kiểu đóng dấu (art bible Section 9 ref 4): sao vàng `#FFD166` (bậc 0), tròn (bậc 1–2), X nâu đỏ `#7E3626` (bậc 3), có số; nảy ~8% rồi dừng một nhịp.
- Âm: một nốt kết thúc ấm; tiếng "bộp" khi đóng dấu; ô mới mở có tiếng "ting".

## Game Feel

- Kết cục hiện trong ≤ 1,5 s sau buổi cuối; có thể xem lại bộ sưu tập ngay.
- Không phán xét: bậc 3 vẫn hài, không có chữ "THẤT BẠI".

## UI Requirements

Polaroid + 3 nút; lưới sưu tập 3×4 + 1 ô bí mật; bộ đếm "n/13"; thẻ đủ lớn đọc ở 2 m. Spec chi tiết tại `design/ux/` khi chạy `/ux-design`.

## Cross-References

| Tham chiếu | Từ GDD | Giá trị / quy tắc |
|---|---|---|
| `points` mỗi buổi | situation-choice.md, ball-fetch-minigame.md | 0–3 |
| Affinity | owner-reaction.md | công thức 100×Σ/(3k) |
| Id Boss | boss-traits.md | `chanh-vang`, `thay-do`, `banh-bao` |
| Lưu ô đã mở | save-settings-comfort.md | khóa bộ nhớ cục bộ |
| Tem bậc, màu | art-bible.md Section 4, 9 | sao / tròn / X |

## Acceptance Criteria

- **GIVEN** điểm các buổi là 3, 3, 2, 3 (tổng 11), **WHEN** tính, **THEN** bậc = 0.
- **GIVEN** tổng điểm là 10, 7, 4 hoặc 0, **WHEN** tính bậc, **THEN** lần lượt 0, 1, 2, 3.
- **GIVEN** tổng điểm 9 và 6 và 3, **WHEN** tính bậc, **THEN** lần lượt 1, 2, 3.
- **GIVEN** lựa chọn `[3, 3, bất kỳ, 3]`, **WHEN** tính kết cục, **THEN** là kết cục bí mật dù điểm bao nhiêu.
- **GIVEN** lựa chọn `[3, 3, bất kỳ, 2]`, **WHEN** tính, **THEN** không phải bí mật.
- **GIVEN** kết cục mới mở, **WHEN** hiển thị bộ sưu tập, **THEN** ô đó có tiêu đề, nhãn "MỚI!" một lần, bộ đếm tăng 1.
- **GIVEN** ô chưa mở, **WHEN** hiển thị, **THEN** xám be với "?" và không lộ tiêu đề.
- **GIVEN** dữ liệu `endings` đủ 12 ô thường + bí mật, **WHEN** chạy test, **THEN** mỗi cặp (Boss, bậc) có `title` và `text` không rỗng.
- **GIVEN** tắt bộ nhớ cục bộ, **WHEN** mở kết cục, **THEN** hiện "chưa lưu được" và game không lỗi.

## Open Questions

- Cảnh Sân có điểm 0–3 theo số bóng (đã chốt ở Ball Fetch); cần xác nhận cân bằng khi chơi thật.
- Ô bí mật có cần gợi ý ngầm (ví dụ khung "giả chết")? Chờ playtest.

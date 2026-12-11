# UX Spec: Thẻ tình huống (Situation Card)

> **Status**: In Design (bản nháp tự động, chưa review độc lập)
> **Author**: Claude (autonomous, `/ux-design situation-card`)
> **Last Updated**: 2026-12-11
> **Screen / Flow Name**: Situation Card
> **Platform Target**: Quest 3 (WebXR) và máy tính
> **Related GDDs**: `design/gdd/situation-choice.md`, `design/gdd/ui-screens-hud.md`, `design/gdd/owner-reaction.md`
> **Related Patterns**: Choice Button, World Card, Ray Pointer, Keyboard/Mouse Fallback, Reaction Subtitle (`design/ux/interaction-patterns.md`)
> **Accessibility Tier**: Standard (`design/accessibility-requirements.md`)

## Purpose & Player Need

Người chơi (là chú chó) gặp một tình huống với chủ nhà và phải chọn một trong bốn cách ứng xử. Cần hiểu tình huống trong vài giây, chọn không bị nhầm, và thấy phản ứng của chủ ngay.

## Player Context on Arrival

Chó vừa vào vùng NPC (`enteredInteractZone`), bị khóa di chuyển. Người chơi đang ở giữa cảnh, thẻ hiện trước mặt cách 2 m.

## Navigation Position

Hiện trong ba cảnh chọn (Bếp, Pet Town, Phòng khách). Sau khi chọn → thẻ lời chủ → chuyển cảnh sau 1,5 s. Không có đường thoát (không phải menu); có thể tạm dừng.

## Entry & Exit Points

| Entry | Source | Trigger | Player carries |
|---|---|---|---|
| Vào thẻ | Day Flow | `enteredInteractZone` | cảnh, Boss |
| Thoát | thẻ lời chủ | `SceneResult` đã phát | choiceIndex, points |

## Layout Specification

```
        ┌──────────────────────────────┐
        │  TIÊU ĐỀ TÌNH HUỐNG (≥2,5°)  │
        │  mô tả ngắn (≤ 2 dòng)        │
        ├──────────────────────────────┤
        │ [1] Vẫy đuôi long lanh        │
        │ [2] Ngậm bát                  │
        │ [3] Sủa                       │
        │ [4] Giả chết                  │
        └──────────────────────────────┘
          (lời chủ hiện ở thẻ riêng bên phải)
```

Vùng: tiêu đề, mô tả, bốn nút cột. Thẻ cách mắt 2 m, nghiêng về phía mắt.

## States & Variants

| State | Trigger | What changes |
|---|---|---|
| Hiện | vào vùng | thẻ xuất hiện (nảy hoặc tức thì) |
| Trỏ | tia/chuột trúng nút | phóng 1,05, viền sáng |
| Đã chọn | trigger/phím | tick, các nút khác khóa |
| Nhắc | 60 s không chọn | chủ nhắc một lần, không tự chọn |
| Lỗi nhận giọng | mic không khớp | chủ nói "Hả?", bốn nút vẫn bấm được |

## Interaction Map

| Component | Action | Immediate feedback | Outcome |
|---|---|---|---|
| Choice Button | trigger / click / phím 1–4 | tick, âm xác nhận | phát `SceneResult` (một lần) |
| Thẻ | trỏ | nút đổi trạng thái | — |

## Events Fired

| Player action | Event | Payload |
|---|---|---|
| Chọn | `sceneResult` | sceneId, choiceIndex, points |

## Transitions & Animations

Thẻ hiện ≤ 0,2 s (tức thì nếu giảm chuyển động); sau chọn, chuyển sang thẻ lời chủ ≤ 0,3 s.

## Data Requirements

| Data | Source | Read/Write |
|---|---|---|
| Tình huống, 4 lựa chọn, `react` | `data/story.json` | Read |
| Điểm lựa chọn | `data/story.json` | Read |

## Accessibility

Chữ thân ≥ 1,5° tại 2 m; cỡ chữ 100/125/150%; tick + số ngoài màu; phím 1–4; không giới hạn thời gian; phụ đề cho lời chủ.

## Localization Considerations

Tiếng Việt có dấu; nhãn ≤ 2 dòng ở cỡ thân; chừa 30% chiều dài cho bản dịch.

## Acceptance Criteria

- [ ] Thẻ hiện trong ≤ 0,5 s sau `enteredInteractZone`.
- [ ] Đúng 4 nút; chọn một lần; `sceneResult` phát một lần.
- [ ] Đọc được trên Quest ở 2 m (ảnh chụp + đo).
- [ ] Chạy được bằng phím 1–4 trên máy tính.

## Open Questions

- Thẻ lời chủ đặt cùng thẻ hay thẻ riêng? (đang chọn thẻ riêng)
- Kích thước thật có đọc được ở Quest? (chưa đo)

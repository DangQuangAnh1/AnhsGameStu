# Systems Index: Paw-spective

> **Status**: Draft
> **Created**: 2026-12-10
> **Last Updated**: 2026-12-10
> **Source Concept**: design/gdd/game-concept.md
> **Gates**: TD-SYSTEM-BOUNDARY, PR-SCOPE, CD-SYSTEMS skipped 2026-12-10, lean mode.

---

## Overview

Paw-spective là game kể chuyện chọn lựa ngắn trong VR/WebXR: người chơi là một chú chó đi lại ở độ cao 0,45 m (Pillar 1), sống bốn buổi trong ngôi nhà Việt; mỗi buổi có một tình huống bốn lựa chọn, chủ phản ứng theo Boss (Pillar 3), và cả ngày kết thúc ở một trong 13 kết cục. Vì vậy hệ thống cốt lõi gồm: di chuyển và nhập liệu, dựng thế giới từ tài sản, luồng ngày/cảnh, tình huống bốn lựa chọn, đặc điểm sinh học của Boss (Pillar 2: cơ thể quyết định luật), phản ứng của chủ, và kết cục. Màn hình giao diện là thẻ giấy kem trong thế giới 3D (Pillar 4). Nhặt bóng, chủ AI (LLM + giọng nói), âm thanh, lưu bộ sưu tập, hỗ trợ tiếp cận và kệ hàng Pet Town là các lớp mở rộng theo thứ tự cắt khi trễ (khớp Scope Tiers của concept).

**Quyết định tự động (autonomous, 2026-12-10):** gom các hệ thống nhỏ thành 13 hệ thống (ví dụ nhập liệu XR + điều khiển chó thành một, UI kit + HUD + màn hình thành một) để mỗi hệ thống có một GDD làm được trong một phiên. Hệ thống suy ra (không có trong concept): World & Asset Loading, Save/Settings/Comfort, và Audio.

---

## Systems Enumeration

| # | System Name | Category | Priority | Status | Design Doc | Depends On |
|---|-------------|----------|----------|--------|------------|------------|
| 1 | Dog Controller & XR Input | Core | MVP | Designed | design/gdd/dog-controller-xr-input.md | — |
| 2 | World & Asset Loading (inferred) | Core | MVP | Designed | design/gdd/world-asset-loading.md | — |
| 3 | Boss Traits | Gameplay | MVP | Designed | design/gdd/boss-traits.md | Dog Controller & XR Input |
| 4 | Day Flow & Scenes | Core | MVP | Designed | design/gdd/day-flow-scenes.md | World & Asset Loading |
| 5 | Situation & Choice | Gameplay | MVP | Designed | design/gdd/situation-choice.md | Day Flow & Scenes, Boss Traits |
| 6 | Owner Reaction | Narrative | MVP | Designed | design/gdd/owner-reaction.md | Situation & Choice, Boss Traits |
| 7 | Ending & Collection | Progression | MVP | Designed | design/gdd/ending-collection.md | Situation & Choice, Owner Reaction |
| 8 | UI Screens & HUD | UI | MVP | Designed | design/gdd/ui-screens-hud.md | Dog Controller & XR Input, Situation & Choice, Ending & Collection |
| 9 | Ball Fetch Mini-game | Gameplay | Vertical Slice | Designed | design/gdd/ball-fetch-minigame.md | Dog Controller & XR Input, Boss Traits, Day Flow & Scenes |
| 10 | AI Owner Service | Narrative | Vertical Slice | Designed | design/gdd/ai-owner-service.md | Owner Reaction |
| 11 | Audio (inferred) | Audio | Vertical Slice | Designed | design/gdd/audio.md | Owner Reaction, AI Owner Service |
| 12 | Save, Settings & Comfort (inferred) | Persistence | Alpha | Designed | design/gdd/save-settings-comfort.md | Ending & Collection, UI Screens & HUD, Dog Controller & XR Input |
| 13 | Pet Town Shop | Economy | Full Vision | Designed | design/gdd/pet-town-shop.md | Day Flow & Scenes, Situation & Choice |

---

## Categories

| Category | Description | Typical Systems |
|----------|-------------|-----------------|
| **Core** | Nền tảng mọi thứ dựa vào | Dog Controller & XR Input, World & Asset Loading, Day Flow & Scenes |
| **Gameplay** | Phần làm game vui | Boss Traits, Situation & Choice, Ball Fetch |
| **Progression** | Người chơi tiến bộ | Ending & Collection |
| **Economy** | Tài nguyên và cửa hàng | Pet Town Shop |
| **Persistence** | Lưu trạng thái | Save, Settings & Comfort |
| **UI** | Thông tin hiển thị cho người chơi | UI Screens & HUD |
| **Audio** | Âm thanh | Audio |
| **Narrative** | Kể chuyện và thoại | Owner Reaction, AI Owner Service |

Category Meta không dùng riêng: hỗ trợ tiếp cận nằm trong Save, Settings & Comfort.

---

## Priority Tiers

| Tier | Definition | Target Milestone | Design Urgency |
|------|------------|------------------|----------------|
| **MVP** | Cần cho lõi chạy: 1 Boss, 2 buổi (sáng bếp, tối có trộm), thoại viết sẵn, kết cục | First playable prototype | Design FIRST |
| **Vertical Slice** | Một ngày đủ 4 buổi: thêm nhặt bóng, chủ AI, âm thanh | Vertical slice / demo | Design SECOND |
| **Alpha** | Đủ 3 Boss, 13 kết cục, lưu bộ sưu tập, tùy chọn tiếp cận | Alpha milestone | Design THIRD |
| **Full Vision** | Kệ hàng Shopify, đánh bóng | Beta / Release | Design as needed |

Lý do xếp MVP: không có Dog Controller thì Pillar 1 (mắt chó) không thử được; không có Situation & Choice và Owner Reaction thì lựa chọn không có hậu quả (Pillar 3); Ending cho thấy phần thưởng của vòng lặp; UI Screens là cách duy nhất người chơi đọc và chọn trong kính (Pillar 4). Boss Traits ở MVP chỉ cần một Boss, nhưng GDD phải thiết kế đủ ba để Pillar 2 kiểm chứng được ở Vertical Slice.

---

## Dependency Map

### Foundation Layer (no dependencies)

1. Dog Controller & XR Input — mọi tương tác (đi, trỏ tia, chọn) đi qua đây
2. World & Asset Loading — mọi cảnh đều dựng từ .glb và atlas

### Core Layer (depends on foundation)

1. Day Flow & Scenes — depends on: World & Asset Loading
2. Boss Traits — depends on: Dog Controller & XR Input

### Feature Layer (depends on core)

1. Situation & Choice — depends on: Day Flow & Scenes, Boss Traits
2. Owner Reaction — depends on: Situation & Choice, Boss Traits
3. Ending & Collection — depends on: Situation & Choice, Owner Reaction
4. Ball Fetch Mini-game — depends on: Dog Controller & XR Input, Boss Traits, Day Flow & Scenes
5. AI Owner Service — depends on: Owner Reaction
6. Pet Town Shop — depends on: Day Flow & Scenes, Situation & Choice

### Presentation Layer (depends on features)

1. UI Screens & HUD — depends on: Dog Controller & XR Input, Situation & Choice, Ending & Collection
2. Audio — depends on: Owner Reaction, AI Owner Service

### Polish Layer (depends on everything)

1. Save, Settings & Comfort — depends on: Ending & Collection, UI Screens & HUD, Dog Controller & XR Input

Điểm nghẽn (nhiều hệ thống phụ thuộc): Situation & Choice (4), Boss Traits (4), Day Flow & Scenes (4). Nút lá: Pet Town Shop, Audio, Save, Settings & Comfort (thiết kế muộn được).

---

## Recommended Design Order

| Order | System | Priority | Layer | Agent(s) | Est. Effort |
|-------|--------|----------|-------|----------|-------------|
| 1 | Dog Controller & XR Input | MVP | Foundation | game-designer, lead-programmer | M |
| 2 | World & Asset Loading | MVP | Foundation | technical-artist, lead-programmer | S |
| 3 | Boss Traits | MVP | Core | game-designer, systems-designer | M |
| 4 | Day Flow & Scenes | MVP | Core | game-designer, level-designer | M |
| 5 | Situation & Choice | MVP | Feature | game-designer, narrative-director | M |
| 6 | Owner Reaction | MVP | Feature | narrative-director, writer | M |
| 7 | Ending & Collection | MVP | Feature | game-designer, systems-designer | M |
| 8 | UI Screens & HUD | MVP | Presentation | ux-designer, ui-programmer | M |
| 9 | Ball Fetch Mini-game | Vertical Slice | Feature | game-designer, systems-designer | S |
| 10 | AI Owner Service | Vertical Slice | Feature | narrative-director, lead-programmer | L |
| 11 | Audio | Vertical Slice | Presentation | audio-director, sound-designer | S |
| 12 | Save, Settings & Comfort | Alpha | Polish | accessibility-specialist, lead-programmer | S |
| 13 | Pet Town Shop | Full Vision | Feature | economy-designer | S |

Ước lượng: S = 1 phiên, M = 2-3 phiên, L = 4+ phiên.

---

## Circular Dependencies

- None found.

---

## High-Risk Systems

| System | Risk Type | Risk Description | Mitigation |
|--------|-----------|-----------------|------------|
| AI Owner Service | Technical | Độ trễ LLM + STT/TTS vượt 3 giây; STT tiếng Việt và tiếng sủa kém | Thoại viết sẵn luôn chạy trước (Pillar 3); AI chỉ là bản thêm; hết 3 giây dùng dự phòng |
| Dog Controller & XR Input | Technical | Chóng mặt, WebXR trên Quest, không có IWSDK | Camera cố định độ cao, di chuyển mượt có vignette; quyết IWSDK bằng ADR |
| World & Asset Loading | Scope / Technical | Model img-to-3d nặng và quy tắc cuộc thi (tài sản làm trong 24 giờ) | Giới hạn tam giác theo art bible; xác nhận luật với ban tổ chức |
| Boss Traits | Design | Ba Boss có thể thấy giống nhau (Pillar 2) | Mỗi Boss một luật số khác biệt kiểm bằng test |

---

## Progress Tracker

| Metric | Count |
|--------|-------|
| Total systems identified | 13 |
| Design docs started | 13 |
| Design docs reviewed | 0 |
| Design docs approved | 0 |
| MVP systems designed | 8/8 |
| Vertical Slice systems designed | 3/3 |

---

## Next Steps

- [x] Review and approve this systems enumeration (autonomous, 2026-12-10)
- [x] Design MVP-tier systems first (13/13 GDD đã viết 2026-12-10, autonomous)
- [ ] Run `/design-review` on each completed GDD
- [ ] Run `/gate-check technical-setup` when MVP systems are designed
- [ ] Validate the highest-risk systems with `/vertical-slice` before committing to Production

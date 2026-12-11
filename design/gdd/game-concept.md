# Game Concept: Paw-spective — Một ngày làm Boss

*Created: 2026-12-10*
*Status: Draft (written in `autonomous` mode from the user's own design and prompt pack; see Decision log)*

---

## Elevator Pitch

> Paw-spective là game VR/WebXR chạy trên trình duyệt Meta Quest 3, nơi bạn làm một chú chó
> (Chanh Vàng, Thầy Đồ hoặc Bánh Bao) sống một ngày trong ngôi nhà Việt. Bốn buổi, mỗi buổi
> bạn chọn một trong bốn cách hành xử (hoặc nói, sủa vào mic), chủ AI phản ứng theo tính cách và
> cơ thể của chú chó, rồi ra một trong 13 kết cục.

---

## Core Identity

| Aspect | Detail |
| ---- | ---- |
| **Genre** | Mô phỏng/kể chuyện tương tác góc nhìn thứ nhất, hài, nhẹ nhàng; có một mini-game nhặt bóng |
| **Platform** | Web (WebXR trên Meta Quest 3, chơi được trên trình duyệt máy tính với bàn phím) |
| **Target Audience** | Xem Target Player Profile |
| **Player Count** | Một người chơi |
| **Session Length** | Một ngày chơi khoảng 8-12 phút; một lượt chơi thử nhiều Boss 20-30 phút |
| **Monetization** | Không (sản phẩm demo thi); kệ hàng Pet Town hiện 1-2 sản phẩm Shopify thật, không quảng cáo xen ngang |
| **Estimated Scope** | Small trong khuôn khổ 24 giờ thi (một lát cắt cốt lõi), Medium (3-9 tháng) cho đủ 3 Boss, 4 buổi, 13 kết cục, giọng nói đầy đủ |
| **Comparable Titles** | Chưa nghiên cứu (not researched). Tham khảo về cảm giác: game kể chuyện chọn lựa ngắn có nhiều kết cục; game "làm con vật" góc nhìn thứ nhất |

---

## Core Fantasy

Bạn là chú chó của gia đình: thấp, nhanh, tinh ranh, và mọi thứ trong nhà đều to hơn bạn. Bạn
được thấy chủ của mình từ dưới lên và thấy họ phản ứng, cười, hoảng, cưng nựng, với từng điều bạn
làm. Lời hứa cảm xúc: "Một ngày làm cún, hiểu Boss trọn đời."

---

## Unique Hook

"Giống một game kể chuyện chọn lựa ngắn, VÀ ĐỒNG THỜI chủ là một nhân vật AI nghe bạn nói hoặc sủa
và phản ứng theo tính cách và cơ thể riêng của từng chú chó." Cùng một hành động, ba chú chó cho
ba kết cục khác nhau; luật chơi cũng khác theo từng Boss (tốc độ, độ nhạy, đặc điểm sinh học).

---

## Player Experience Analysis (MDA Framework)

### Target Aesthetics (What the player FEELS)

| Aesthetic | Priority | How We Deliver It |
| ---- | ---- | ---- |
| **Sensation** | 3 | Góc nhìn thấp ở mắt chó (0,45 m), nhà Việt cũ phong cách low-poly PS1, âm thanh nhà bếp, tiếng chủ nói |
| **Fantasy** | 1 | Làm một chú chó có tính cách riêng trong nhà thật |
| **Narrative** | 4 | Một ngày bốn buổi, kết cục ngày phụ thuộc cả bốn lựa chọn |
| **Challenge** | N/A | Không có thất bại cứng; chỉ có kết cục khác nhau (ngoại trừ mini-game nhặt bóng có đồng hồ) |
| **Fellowship** | 5 | Quan hệ với chủ: chủ phản ứng, nhớ lựa chọn trước |
| **Discovery** | 2 | 13 kết cục, một kết cục bí mật mở bằng tổ hợp lựa chọn |
| **Expression** | 2 | Chọn cách hành xử, nói hoặc sủa tự do vào mic |
| **Submission** | 6 | Nhịp chơi chậm, thoải mái, không ép |

### Key Dynamics

- Người chơi thử các cách làm khác nhau chỉ để xem chủ phản ứng ra sao.
- Người chơi đổi Boss để xem cùng một hành động cho kết cục khác thế nào.
- Người chơi thử nói/sủa tự do thay vì chọn thẻ.
- Người chơi chia sẻ kết cục bí mật hoặc kết cục buồn cười.

### Core Mechanics

1. **Đi lại góc nhìn chó:** đi, xoay, nhảy; va chạm với nhà cửa (cần analog, bàn phím).
2. **Tình huống bốn lựa chọn:** vào vùng kích hoạt thì chủ/nhân vật hỏi; chọn một trong bốn.
3. **Chủ AI nói chuyện:** nhận lời nói hoặc tiếng sủa, phản ứng theo hồ sơ Boss; có thoại viết sẵn khi AI chậm hơn 3 giây.
4. **Đặc điểm sinh học của Boss:** đổi tốc độ và luật (Bánh Bao chậm nhưng được thêm 1 giây mỗi lượt nhặt bóng; Chanh Vàng nhanh nhưng không đứng yên lâu; Thầy Đồ cảnh giác, sợ lạnh).
5. **Mini-game nhặt bóng:** 60 giây, chủ ném, chó nhặt về, tính điểm và chuỗi liên tiếp.
6. **Bộ sưu tập kết cục:** 13 kết cục (3 Boss × 4 + 1 bí mật), lưu cục bộ.

---

## Player Motivation Profile

### Primary Psychological Needs Served

| Need | How This Game Satisfies It | Strength |
| ---- | ---- | ---- |
| **Autonomy** | Chọn cách hành xử, nói hoặc sủa tự do; chọn Boss | Core |
| **Competence** | Mini-game nhặt bóng có điểm và chuỗi; mở kết cục bí mật | Supporting |
| **Relatedness** | Chủ phản ứng và "nhớ" lựa chọn trước | Core |

### Player Type Appeal (Bartle Taxonomy)

- [x] **Achievers**: sưu tập đủ 13 kết cục, điểm nhặt bóng
- [x] **Explorers**: thử mọi tổ hợp, tìm kết cục bí mật
- [x] **Socializers**: quan hệ với chủ và nhân vật phụ
- [ ] **Killers/Competitors**: không phục vụ

### Flow State Design

- **Onboarding curve**: màn chọn Boss rồi buổi sáng ở bếp: một câu hỏi, bốn thẻ, chủ nói ngay.
- **Difficulty scaling**: gần như không có độ khó; mini-game nhặt bóng là phần duy nhất có đồng hồ.
- **Feedback clarity**: chủ phản ứng ngay bằng thoại và hoạt ảnh; thanh "chủ đang thấy Boss thế nào" cho biết xu hướng.
- **Recovery from failure**: không thất bại; "Ngày mới" hoặc "Đổi Boss" ngay ở màn kết cục.

---

## Core Loop

### Moment-to-Moment (30 seconds)
Đi lại gần chủ hoặc nhân vật, nghe câu hỏi, chọn một trong bốn lựa chọn (hoặc nói), xem chủ phản ứng.

### Short-Term (5-15 minutes)
Một ngày: sáng bếp → trưa Pet Town → chiều sân (nhặt bóng) → tối phòng khách (có trộm). Lựa chọn trước đổi cách chủ đối xử ở buổi sau.

### Session-Level (30-120 minutes)
Chơi lại với Boss khác, săn đủ kết cục; mỗi lượt khoảng 10 phút nên dừng được ở bất cứ kết cục nào.

### Long-Term Progression
Bộ sưu tập 13 kết cục; kết cục bí mật mở bằng đúng một tổ hợp lựa chọn.

### Retention Hooks
- **Curiosity**: "kết cục bí mật là tổ hợp nào?"
- **Investment**: bộ sưu tập kết cục theo từng Boss
- **Social**: kết cục hài để kể cho bạn bè
- **Mastery**: điểm và chuỗi trong nhặt bóng

---

## Game Pillars

### Pillar 1: Nhìn từ mắt chó
Mọi thứ nhìn, nghe và chạm đều từ độ cao một chú chó; thế giới phải thấy to hơn mình.

*Design test*: nếu phải chọn giữa góc nhìn tiện cho người chơi và góc nhìn đúng mắt chó, chọn mắt chó (camera 0,45 m).

### Pillar 2: Cơ thể quyết định luật
Mỗi Boss có tính cách và đặc điểm sinh học thật, và chúng đổi luật chơi và kết cục.

*Design test*: nếu thêm một cơ chế mà cả ba Boss cùng chơi y hệt nhau, cơ chế đó bị trả lại để gắn vào một đặc điểm riêng.

### Pillar 3: Chủ luôn đáp lại
Mọi lựa chọn đều được chủ phản ứng bằng lời và dáng điệu, kể cả khi AI hỏng.

*Design test*: nếu phải chọn giữa phản hồi thông minh nhưng chậm và phản hồi viết sẵn nhưng tức thì, chọn tức thì (3 giây là giới hạn).

### Pillar 4: Vui, ngắn, đọc được
Một ngày chơi trong vài phút, hậu quả buồn cười và nhìn là hiểu, chữ lớn đọc được trong kính.

*Design test*: nếu phải chọn giữa thêm một lớp hệ thống và rút ngắn một ngày, chọn rút ngắn.

### Anti-Pillars (What This Game Is NOT)

- **NOT bạo lực hay hành hạ**: tình huống "có trộm" giải quyết bằng sủa, nhìn, làm quen; không ai bị thương. Làm vậy sẽ phá giọng hài ấm của game.
- **NOT thế giới mở**: chỉ có nhà và sân, bốn buổi cố định; mở rộng sẽ phá "vui, ngắn, đọc được".
- **NOT quảng cáo xen ngang**: sản phẩm Shopify chỉ nằm trên kệ, người chơi tự chọn; phá niềm tin nếu chen vào lúc chơi.
- **NOT bắt buộc nói**: phải chơi được hoàn toàn bằng tay cầm; mic chỉ là một cách nữa.

---

## Inspiration and References

| Reference | What We Take From It | What We Do Differently | Why It Matters |
| ---- | ---- | ---- | ---- |
| Game "làm con vật" góc nhìn thứ nhất (chưa chọn tên cụ thể; not researched) | Hài từ cơ thể và tính cách con vật | Chủ AI nghe và đáp lại | Cho thấy vai con vật tạo được tiếng cười |
| Game kể chuyện nhiều kết cục ngắn (not researched) | Một lựa chọn, một kết cục đáng nhớ | Kết cục theo từng Boss | Cho thấy bộ sưu tập kết cục có sức hút |

**Non-game inspirations**: moodboard Figma của đội (nhà Việt cũ, ánh sáng ban ngày, low-poly PS1, texture ô pixel), tranh minh họa của bộ thiết kế màn hình.

---

## Target Player Profile

| Attribute | Detail |
| ---- | ---- |
| **Age range** | Ước tính 16-35 (assumption, not researched) |
| **Gaming experience** | Casual đến mid-core, quen thử VR |
| **Time availability** | Phiên 10-30 phút |
| **Platform preference** | Meta Quest 3, trình duyệt máy tính |
| **Current games they play** | Chưa nghiên cứu (not researched) |
| **What they're looking for** | Trải nghiệm VR nhẹ nhàng, hài hước, ngắn |
| **What would turn them away** | Chóng mặt, phải nói chuyện bắt buộc, quảng cáo, chờ AI lâu |

---

## Technical Considerations

| Consideration | Assessment |
| ---- | ---- |
| **Recommended Engine** | Web + three.js 0.186.1 (Vite, TypeScript) đã cài bằng `/setup-engine`; IWSDK chưa cài, quyết bằng ADR (`/architecture-decision`) |
| **Key Technical Challenges** | Chủ AI phải trả lời trong 3 giây; nhận diện tiếng Việt và tiếng sủa; giữ 72 fps trên Quest với model có texture |
| **Art Style** | 3D stylized low-poly PS1, texture pixel |
| **Art Pipeline Complexity** | High (model 3D tùy biến cho 3 Boss, 3 nhân vật, khoảng 60 đồ vật) |
| **Audio Needs** | Moderate (giọng chủ qua TTS, vài hiệu ứng) |
| **Networking** | Client-Server nhỏ cho chủ AI, STT/TTS và Shopify; game chạy offline được với thoại dự phòng |
| **Content Volume** | 3 Boss, 4 tình huống × 4 lựa chọn = 16 lựa chọn, mỗi lựa chọn có phản ứng riêng cho từng Boss; 13 kết cục ngày (3 Boss × 4 bậc + 1 bí mật) |
| **Procedural Systems** | Chỉ điểm rơi bóng (có seed) |

---

## Risks and Open Questions

### Design Risks
- Chủ AI trả lời không đúng tính cách hoặc lạc đề (cần schema và kiểm tra đầu ra an toàn).
- Một ngày có thể quá ngắn để Boss khác nhau tạo cảm giác khác nhau thật.
- MVP chỉ có 1 Boss nên chưa kiểm chứng được Pillar 2 (cơ thể quyết định luật); phải thêm Boss thứ hai (chỉ khác tham số tốc độ/độ nhạy) ngay ở Vertical Slice.

### Technical Risks
- Độ trễ AI/STT/TTS vượt 3 giây; thoại dự phòng phải luôn chạy.
- Hiệu năng Quest: model img-to-3d nặng (vài MB mỗi nhân vật) và số draw call.
- Tiếng sủa khó phân loại bằng STT.

### Market Risks
- Not researched.

### Scope Risks
- **Luật thi HackAIthon: mã, ảnh, model và thoại phải sinh ra trong 24 giờ thi (20h00 11/12 → 20h00 12/12)**; bộ model 3D và demo đã làm trước đó không được dùng làm bài nộp (README của demo cũng ghi vậy). Cần xác nhận lại với ban tổ chức trước khi dùng lại bất cứ thứ gì.
- Ba Boss, bốn buổi, giọng nói và Shopify không vừa 24 giờ; phải cắt theo thứ tự đã định (mini-game, Shopify, giọng nói trước).

### Open Questions
- Quy định chính xác về tái sử dụng asset làm trước giờ thi: hỏi ban tổ chức.
- Nhà cung cấp STT/TTS tiếng Việt nào: chọn trong giờ thi.
- Một lượt chơi nên bao nhiêu phút để không gây mệt trong VR: playtest.

---

## MVP Definition

**Core hypothesis**: Người chơi thấy vui khi làm một chú chó, chọn cách hành xử và xem chủ phản ứng theo tính cách chú chó đó, đủ để muốn chơi lại với Boss khác.

**Required for MVP** (theo mục 1.11 của prompt pack: lõi không được bỏ):
1. Một Boss chơi được, góc nhìn chó, đi lại và va chạm.
2. Hai tình huống (sáng bếp, tối có trộm) với bốn lựa chọn và kết cục.
3. Chủ có thoại dự phòng viết sẵn, chủ AI là bản thêm.
4. Chạy được trên Quest (hoặc giả lập `?xr=emulate`).

**Explicitly NOT in MVP** (defer to later):
- Mini-game nhặt bóng, Shopify, giọng nói (cắt theo thứ tự này khi trễ).
- Ba Boss đầy đủ và bộ sưu tập 13 kết cục.

### Scope Tiers (if budget/time shrinks)

| Tier | Content | Features | Timeline |
| ---- | ---- | ---- | ---- |
| **MVP** | 1 Boss, 2 buổi | Lõi cốt truyện, thoại dự phòng, Quest | Khoảng 8 giờ trong 24 giờ thi |
| **Vertical Slice** | 1 ngày đủ 4 buổi, 1 Boss | Thêm chủ AI và nhặt bóng | Khoảng 16 giờ |
| **Alpha** | 3 Boss, 4 buổi | 13 kết cục, chọn Boss | 24 giờ thi nếu thuận lợi |
| **Full Vision** | Đủ nội dung, giọng nói, Shopify | Đánh bóng, âm thanh | Large (3-9 tháng, nhóm nhỏ) |

---

## Visual Identity Anchor

**Direction**: "Nhà Việt ban ngày, phẳng và ấm"

**One-line visual rule**: mặt phẳng low-poly sáng, cạnh gãy, màu kem/nâu/cam ấm, texture ô pixel, ánh sáng ban ngày.

**Supporting principles**:
1. **Màu theo buổi trong ngày**: sáng xanh bạc hà, trưa kem ấm, chiều xanh trời + cỏ với ánh nắng vàng ấm, tối xanh đêm (chốt trong art bible). *Design test*: một cảnh mới phải đọc được giờ trong ngày chỉ bằng màu.
2. **Chữ trên giấy kem, viền nâu**: giao diện dạng thẻ bo tròn, viền 4 px nâu `#8B5A3C`, nền `#FFF8EC`, nhấn cam `#B9563F`, chọn `#FFD166`. *Design test*: mọi nút phải đọc được trong kính từ 2 m.
3. **Chó dễ nhận ra bằng hình khối**: mỗi Boss có một hình khối và màu riêng (vàng, xám, be). *Design test*: nhận ra Boss chỉ bằng bóng.

**Colour philosophy**: bảng màu ấm và ít, mỗi cảnh có một màu chủ đạo; chữ dùng Baloo 2 cho tiêu đề và Be Vietnam Pro cho nội dung. Nguồn: moodboard Figma của đội và bộ thiết kế màn hình (artifact `WvBmoSkPVxDTdqm2cW6Q4a`).

---

## Decision log (autonomous mode, 2026-12-10)

- User skipped the Phase 1 discovery questions; the Creative Brief was derived from their design and prompt pack: *làm nhẹ, hài, ngắn; ưu tiên Fantasy/Expression; thi 24 giờ; nhóm nhỏ; kinh nghiệm chưa hỏi.* Not asked: three favourite games, a moment that moved them, genres to avoid.
- Phase 2 concept pick: the user confirmed the one-sentence concept (and sent the design), so no alternatives were generated.
- Pillars locked without a vote (autonomous). Alternatives considered: "Hậu quả hài" (merged into pillar 4), "Giọng nói tự nhiên" (rejected: it is optional per anti-pillar).
- Review gates `CD-PILLARS`, `AD-CONCEPT-VISUAL`, `TD-FEASIBILITY`, `PR-SCOPE` skipped — Lean mode.
- Engine: recorded from the team's prompt pack (Web + IWSDK); the skill's engine question was not asked. `/setup-engine` confirms it.
- Team size and exact timeline were not asked: assumed a small team and the 24-hour contest window from the prompt pack.

---

## Next Steps

- [x] `/setup-engine` (web + IWSDK) and `/art-bible` (from the Figma moodboard and the design screens)
- [x] `/design-review design/gdd/game-concept.md` (2026-12-10)
- [ ] `/map-systems` → `/design-system` per system
- [ ] `/create-architecture` → `/architecture-decision` → `/architecture-review` → `/gate-check`
- [ ] Ask the organizers whether assets made before the contest may be reused

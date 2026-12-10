# Paw-spective: bộ prompt soạn sẵn cho 24h thi

Toàn bộ prompt đội sẽ dùng trong 24h Hacking (20h00 11/12 → 20h00 12/12), soạn trước để không mất thời gian nghĩ prompt lúc thi.

**Luật áp dụng:**
- Prompt soạn trước được. **Output (code, ảnh, model, thoại) phải sinh ra trong 24h**, bằng tài khoản AI công ty cấp.
- Mỗi lần dùng một prompt, ghi một dòng vào **nhật ký AI** (mẫu ở mục 7). Nhật ký này là bài nộp bắt buộc của lần 2.
- Chỗ trong `[NGOẶC VUÔNG]` là thông tin điền lúc dùng.
- Prompt cho công cụ tạo ảnh hoặc model 3D viết bằng tiếng Anh, vì các công cụ đó hiểu tiếng Anh tốt hơn. Các prompt còn lại viết tiếng Việt.

## Mục lục
1. Claude Code: dựng game theo từng bước
2. Chủ AI trong game: system prompt và JSON schema
3. Hồ sơ nhân vật và tình huống
4. Asset: texture, model 3D, script Blender
5. Giọng nói: STT và TTS
6. Bài nộp: lần 1 và lần 2
7. Mẫu nhật ký AI

---

## 1. Claude Code: dựng game theo từng bước

Chạy lần lượt trong Claude Code, ở thư mục repo mới của bài thi. Mỗi prompt là một bước, xong và test xanh mới sang bước sau.

### 1.1 Khởi tạo dự án
```
Tạo dự án game web VR mới tên paw-spective trong thư mục hiện tại.
Dùng engine Web với starter iwsdk: chạy /setup-engine web, chọn starter
Immersive Web SDK. Đặt modes.rigor minimal và modes.automation guided.
Sau khi scaffold xong: npm ci, npm test, npm run dev, chụp màn hình
bằng page-shot.sh với ?xr=emulate để xác nhận vào được VR giả lập.
```

### 1.2 Khung game: góc nhìn cún, đi lại, va chạm
```
Trong src/game/rules.ts (TypeScript thuần, không đụng trình duyệt):
- State có phase 'roam' | 'ask' | 'react' | 'end', vị trí x z, hướng heading,
  độ cao nhảy y vy, boss đang chơi, tình huống hiện tại, cursor, pick.
- Đi bằng forward/strafe/turn theo walkSpeed, turnSpeed; nhảy jumpSpeed,
  gravity; va chạm hình tròn với danh sách hình chữ nhật (tường, đồ đạc).
- Mọi số tuning nằm trong data/config.json, không hardcode.
Trong src/main.ts: camera ở độ cao mắt cún 0.45 m (config), XR origin
hạ xuống khi vào VR. Bàn phím WASD/QE/Space; tay cầm Quest: cần trái đi,
cần phải xoay 30 độ, trigger/A xác nhận, B nhảy.
Viết test Vitest cho rules trước, rồi mới viết main.ts.
```

### 1.3 Màn chọn Boss
```
Thêm phase 'select' trước 'roam'. Ba Boss đọc từ data/bosses.json
(Chanh Vàng, Thầy Đồ, Bánh Bao, theo hồ sơ ở mục 3 của file prompt).
Hiển thị 3 thẻ bằng panel canvas trong không gian 3D (đọc được trong VR),
cần analog trái/phải để đổi, trigger để chọn. Đặc điểm sinh học đổi luật:
- Bánh Bao: walkSpeed x0.7, phát hiện đồ ăn trong bán kính lớn hơn.
- Chanh Vàng: walkSpeed x1.3, không đứng yên quá 3 giây.
- Thầy Đồ: không ra sân khi trời lạnh (cờ trong config), cảnh giác cao.
Test cho từng hệ số.
```

### 1.4 Engine tình huống đọc từ dữ liệu
```
Viết engine tình huống: data/scenarios.json gồm 4 tình huống theo buổi
(sáng bếp, trưa Pet Town, chiều sân, tối phòng khách). Mỗi tình huống có
câu hỏi, 4 lựa chọn, kết cục cho từng Boss. Bước vào vùng kích hoạt thì
tình huống bật lên. Kết cục ngày tính từ tổ hợp 4 lựa chọn; một tổ hợp mở
kết cục bí mật. Lưu kết cục đã mở vào localStorage (bọc try/catch).
Đây là bộ thoại DỰ PHÒNG khi AI không trả lời kịp: luôn chạy được offline.
Test: mỗi lựa chọn dẫn tới đúng kết cục, tổ hợp bí mật mở đúng.
```

### 1.5 Chủ AI nói chuyện
```
Tạo backend nhỏ server/ (Node, không framework nặng) với 1 endpoint
POST /owner nhận { boss, scenario, history, playerUtterance } và trả JSON
đúng schema ở mục 2.2 của file prompt. Gọi LLM bằng API key đọc từ biến
môi trường, không commit key. Ràng buộc output bằng JSON schema, kiểm tra
lại phía server; sai schema thì trả bộ thoại dự phòng từ scenarios.json.
Phía game: hiện bong bóng thoại, 4 lựa chọn AI sinh. Quá 3 giây không có
phản hồi thì dùng thoại dự phòng ngay, không chờ thêm.
```

### 1.6 Giọng nói
```
Thêm nút giữ để nói (trigger trái) ghi âm bằng MediaRecorder, gửi lên
POST /listen; server gọi STT tiếng Việt và phân loại: lời nói, tiếng sủa
(số lần, dài/ngắn), hay im lặng. Kết quả đưa vào playerUtterance.
Câu của chủ đọc bằng TTS tiếng Việt (POST /speak), phát qua Web Audio,
stream nếu dịch vụ hỗ trợ. Có nút tắt giọng, luôn có phụ đề.
Thiếu quyền mic: game vẫn chơi được bằng tay cầm.
```

### 1.7 Pet Town và Shopify
```
Cảnh Pet Town: kệ hàng hiển thị 1-2 sản phẩm thật từ cửa hàng Shopify demo
[TÊN CỬA HÀNG].myshopify.com (theme Maximize – Tender), lấy qua Storefront
API ở backend (token trong biến môi trường). Mỗi sản phẩm là một thẻ 3D:
ảnh, tên, giá. Không quảng cáo xen ngang: chỉ nằm trên kệ. Món Boss chọn
hiện ở màn kết cục kèm mã giảm giá tùy chọn [MÃ]. API lỗi thì kệ hiện đồ
chơi giả, game không dừng.
```

### 1.8 Mini-game nhặt bóng
```
Ngoài sân: chủ ném bóng theo quỹ đạo parabol, điểm rơi ngẫu nhiên từ rng
có seed (không Math.random). Boss chạy tới, lại gần là tự ngậm, mang về
chân chủ để ném tiếp. 60 giây, đếm điểm và chuỗi liên tiếp. Bánh Bao được
thêm 1 giây mỗi lượt. HUD bằng panel 3D. Test logic điểm và thời gian.
```

### 1.9 Nạp model và animation
```
Nạp các file .glb trong assets/models qua AssetManager của IWSDK (manifest
trong World.create). Texture đặt magFilter NearestFilter để giữ ô pixel.
Va chạm đồ đạc tính từ Box3 của model. Animation: AnimationMixer, crossfade
0.3 giây giữa các trạng thái. Ghi nguồn từng file vào assets/provenance.yaml.
```

### 1.10 Kiểm tra trên kính và hiệu năng
```
Build bản thư mục (npm run build), chạy npm run dev với --host, hướng dẫn
adb reverse tcp:5173 tcp:5173 để mở trên Quest. Thêm bộ đếm FPS bật bằng
?fps=1. Nếu dưới 72 fps: liệt kê theo thứ tự đóng góp (draw call, số tam
giác, kích thước texture, bóng đổ) và đề xuất cắt cái nào trước.
```

### 1.11 Cắt phạm vi khi trễ
```
/cut
Còn [SỐ] giờ. Đã xong: [LIỆT KÊ]. Còn lại: [LIỆT KÊ]. Thứ tự sẵn sàng bỏ:
mini-game, Shopify, giọng nói. Lõi không được bỏ: 1 Boss, 2 tình huống,
chủ AI có thoại dự phòng, chạy được trên Quest.
```

---

## 2. Chủ AI trong game: system prompt và JSON schema

### 2.1 System prompt
```
Bạn là chủ nhân của một chú cún trong một ngôi nhà Việt Nam, trong game
Paw-spective. Người chơi là chú cún. Bạn nói tiếng Việt đời thường, ấm áp,
hài hước, câu ngắn (tối đa 2 câu, dưới 30 từ), xưng "chủ" hoặc "bố/mẹ" và
gọi cún bằng tên.

Hồ sơ Boss hiện tại: {boss_profile}
Tình huống: {scenario}
Những gì đã xảy ra hôm nay: {history}
Cún vừa làm hoặc nói: {player_utterance}

Nhiệm vụ: phản ứng với hành động của cún, rồi đưa ra đúng 4 lựa chọn tiếp
theo cho cún. Lựa chọn phải hợp với tính cách và đặc điểm sinh học của
Boss (ví dụ Bánh Bao ham ăn và mũi thính, Thầy Đồ sợ lạnh và hay phán xét).
Mỗi lựa chọn dẫn tới một kết cục hài hước khác nhau.

Không bao giờ: bạo lực với con vật, nội dung người lớn, chính trị, tên
thương hiệu thật ngoài sản phẩm được cung cấp, quảng cáo.
Chỉ trả về JSON đúng schema, không thêm chữ nào khác.
```

### 2.2 JSON schema output
```json
{
  "type": "object",
  "required": ["say", "mood", "choices"],
  "properties": {
    "say": { "type": "string", "maxLength": 140 },
    "mood": { "enum": ["vui", "bất ngờ", "bực", "lo lắng", "cảm động"] },
    "animation": { "enum": ["Idle", "PickUp", "RecieveHit", "Shoot_OneHanded", "Defeat", "Victory"] },
    "choices": {
      "type": "array", "minItems": 4, "maxItems": 4,
      "items": {
        "type": "object",
        "required": ["label", "ending"],
        "properties": {
          "label": { "type": "string", "maxLength": 28 },
          "ending": { "type": "string", "maxLength": 40 }
        }
      }
    }
  }
}
```

### 2.3 Diễn giải tiếng sủa
```
Cún vừa phát ra âm thanh: {bark_summary} (ví dụ "2 tiếng sủa ngắn",
"1 tiếng hú dài", "im lặng 3 giây"). Đoán cún muốn gì trong tình huống
{scenario}, trả lời bằng một câu của chủ thể hiện chủ đã hiểu (có thể hiểu
sai một cách buồn cười). Trả JSON theo schema 2.2.
```

### 2.4 Kết cục cuối ngày
```
Hôm nay của {boss_name}: {4_lua_chon_va_ket_cuc}. Viết kết cục cuối ngày:
tiêu đề dưới 6 từ, một câu kể dưới 25 từ, giọng hài hước nhẹ. Nếu món
{product_name} có trong ngày, nhắc tới một lần, tự nhiên, không quảng cáo.
Trả JSON { "title": "", "text": "" }.
```

### 2.5 Kiểm tra an toàn đầu ra
```
Đọc đoạn thoại game sau và trả "ok" hoặc "chặn" kèm lý do ngắn. Chặn nếu
có: bạo lực với con vật, nội dung người lớn, chính trị, xúc phạm, thương
hiệu không được phép. Thoại: {text}
```

---

## 3. Hồ sơ nhân vật và tình huống

Lấy nguyên từ doc kế hoạch. Dùng làm `{boss_profile}` và nội dung `data/bosses.json`.

| Boss | Cảm hứng | Tính cách | Đặc điểm sinh học |
|---|---|---|---|
| Chanh Vàng | Bull Terrier, đầu quả trứng | Tăng động, điệu đà, mê được khen | Năng lượng cao, hay đuổi đuôi, bướng, da mỏng |
| Thầy Đồ | Xoloitzcuintli, chó trụi lông | Điềm đạm, nghiêm khắc, hay phán xét | Dễ cháy nắng, sợ lạnh, cảnh giác, giữ nhà giỏi |
| Bánh Bao | Chó béo, da nhăn | Ham ăn, lười, tỉnh bơ | Mũi rất thính, chậm, hay kẹt khe cửa |

| Tình huống | Bối cảnh | Lựa chọn dự phòng |
|---|---|---|
| Bánh Bao đói rồi! Làm sao để chủ cho ăn? | Bếp | Vẫy đuôi long lanh · Sủa thật to · Ngậm bát đi theo chủ · Nằm vật ra giả chết đói |
| Chanh Vàng vào tiệm. Chọn món đồ chơi nào? | Tiệm thú cưng | Bóng chít chít · Xương gặm · Gà cao su · Cắp dép ông chủ tiệm |
| Có trộm! Thầy Đồ làm gì bây giờ? | Phòng khách | Đuổi theo · Sủa inh ỏi · Ngồi nhìn chằm chằm · Vẫy đuôi làm quen |
| [Tình huống ngoài sân] | Sân | Mini-game nhặt bóng |

### 3.1 Sinh thêm tình huống dự phòng
```
Theo hồ sơ 3 Boss và 3 tình huống mẫu ở trên, viết thêm [SỐ] tình huống
cho [BỐI CẢNH]. Mỗi tình huống: câu hỏi dưới 15 từ, 4 lựa chọn dưới 6 từ,
mỗi lựa chọn một kết cục riêng cho từng Boss (tiêu đề + một câu). Kết cục
phải dựa vào đặc điểm sinh học của Boss. Trả JSON theo cấu trúc
data/scenarios.json.
```

---

## 4. Asset: texture, model 3D, script Blender

Phong cách theo moodboard Figma: low-poly kiểu PS1, cạnh gãy góc, texture độ phân giải thấp hiện ô pixel, nhà Việt cũ, ánh sáng ban ngày. **Ảnh moodboard chỉ để tham khảo, asset trong game phải tạo trong 24h.**

### 4.1 Script Blender dựng model (dùng với Claude)
```
Viết script Python cho Blender 4.x (chạy trong tab Scripting) dựng một
chú chó low-poly kiểu PS1 tên [TÊN BOSS]: [MÔ TẢ HÌNH DÁNG TỪ BẢNG MỤC 3].
- Ghép từ khối cơ bản: thân, đầu, mõm, 2 tai, 4 chân, đuôi; tổng dưới
  1500 tam giác; flat shading.
- Mỗi bộ phận là object riêng có pivot ở khớp (vai, hông, cổ, gốc đuôi)
  để animation bằng cách xoay, không cần xương.
- Tạo material dùng texture 128x128, UV unwrap Smart UV Project.
- Đặt chiều cao vai [CM] cm, đứng trên mặt phẳng z=0, mặt hướng +Y.
- Cuối script export glTF binary tới //[ten-boss].glb, có apply transform.
```

### 4.2 Script Blender cho đồ vật trong nhà Việt
```
Viết script Blender 4.x dựng [ĐỒ VẬT: bộ bàn ghế gỗ, tivi CRT, quạt trần,
tủ thờ, kệ dép, lịch treo tường, ấm chén men lam, cửa xếp sắt] kiểu
low-poly PS1, mỗi món dưới 500 tam giác, kích thước thật theo mét,
export từng món thành .glb riêng.
```

### 4.3 Texture pixel (công cụ tạo ảnh)
```
Seamless 128x128 pixel-art texture of [Vietnamese encaustic cement floor
tiles with a green and cream floral pattern | dark varnished wood grain |
pale green painted plaster wall | short cream dog fur with soft wrinkles],
PS1-era game texture, limited palette, flat lighting, no shadows, tileable,
top-down orthographic.
```

### 4.4 Mặt nhân vật (công cụ tạo ảnh)
```
Front-facing texture of a [fat wrinkled cream-colored dog with a deadpan
grumpy expression | yellow bull terrier with an egg-shaped head and a smug
look | hairless grey Xoloitzcuintli with a tuft of white hair and a
judging stare], 256x256, low-resolution PS1 game texture, even flat
lighting, no background, for UV-mapping onto a low-poly head.
```

### 4.5 Ảnh sang model 3D (chỉ khi BTC cho dùng công cụ này)
```
Low-poly 3D model of [MÔ TẢ BOSS], PS1 retro game style, under 2000
triangles, pixelated low-resolution texture, standing pose, neutral
lighting baked into the texture.
```

### 4.6 Bake ánh sáng
```
Viết hướng dẫn từng bước (hoặc script Python) bake ánh sáng ban ngày từ
cửa sổ vào texture 256x256 cho cảnh phòng khách trong Blender Cycles, để
trong game chỉ cần MeshBasicMaterial mà vẫn có bóng mềm như moodboard.
```

---

## 5. Giọng nói: STT và TTS

### 5.1 Chọn dịch vụ
```
So sánh nhanh các dịch vụ STT và TTS tiếng Việt mà tài khoản công ty cấp
có thể dùng: độ trễ, chất lượng giọng Việt, giá, có stream không, gọi
được từ Node không. Đề xuất một cặp cho demo 3 phút trên Quest.
```

### 5.2 Hướng dẫn giọng chủ (nếu TTS nhận chỉ dẫn)
```
Giọng nam hoặc nữ 30-40 tuổi, miền [BẮC/NAM], ấm, hơi buồn cười, tốc độ
vừa, như đang nói với thú cưng trong nhà.
```

---

## 6. Bài nộp

### 6.1 Lần 1 (12h00 11/12): kế hoạch 24h, phân công, tech stack, sơ đồ kiến trúc 1 trang
```
Từ doc kế hoạch Paw-spective và file prompt này, viết 1 trang gồm:
kế hoạch 24h chia mốc 4 giờ một, phân công cho Tina (BA), Dev 1, Dev 2;
tech stack (IWSDK trên Quest, backend Node, STT/LLM/TTS, Shopify
Storefront API); sơ đồ kiến trúc Quest → app → backend → AI API và
Shopify, có luồng dự phòng khi AI chậm. Ngắn gọn, tiếng Việt.
```

### 6.2 Slide (PDF, tối đa 12 trang)
```
Viết dàn ý slide pitching Paw-spective tối đa 12 trang: vấn đề, ý tưởng,
demo, AI làm gì, giá trị cho BSS (shop pet care dùng theme BSS xuất hiện
tự nhiên trong Pet Town), kiến trúc, cách dùng AI trong 24h, bài học,
hướng phát triển. Mỗi trang 1 thông điệp và gợi ý hình ảnh.
Tiêu chí chấm: Mục đích 20, Giá trị 20, Tính năng 30, Kỹ thuật 30.
```

### 6.3 Kịch bản video (tối đa 3 phút)
```
Viết kịch bản video demo dưới 3 phút cho Paw-spective: 0:00-0:20 mở đầu,
0:20-2:20 quay màn hình kính Quest qua 3-4 cảnh (chọn Boss, chủ AI nói
chuyện bằng giọng, Pet Town có sản phẩm thật, kết cục), 2:20-3:00 kiến
trúc và kết. Ghi rõ lời thoại, cảnh quay, chữ trên màn hình.
```

### 6.4 Tài liệu (tối đa 3 trang)
```
Viết tài liệu kỹ thuật tối đa 3 trang: tổng quan, kiến trúc, cách AI sinh
thoại (system prompt, JSON schema, kiểm tra an toàn, dự phòng), giọng nói,
Shopify, hiệu năng trên Quest, hạn chế đã biết, hướng dẫn chạy.
```

### 6.5 Tổng hợp nhật ký AI
```
Từ file nhật ký AI (mục 7), tổng hợp: số lần dùng theo công cụ, việc nào
AI làm chính, việc nào người làm chính, ví dụ 3 prompt hiệu quả nhất,
2 lần AI sai và cách đội sửa.
```

---

## 7. Mẫu nhật ký AI

Mỗi lần dùng AI trong 24h, thêm một dòng.

| Giờ | Người | Công cụ / model | Prompt (mã mục hoặc tóm tắt) | Kết quả dùng vào đâu | Người sửa gì |
|---|---|---|---|---|---|
| 20:15 11/12 | Dev 1 | Claude Code | 1.1 | Khởi tạo dự án | Không |
| [GIỜ] | [TÊN] | [CÔNG CỤ] | [MÃ] | [FILE / CẢNH] | [GHI CHÚ] |

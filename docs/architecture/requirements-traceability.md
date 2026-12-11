# Architecture Traceability Index
Last Updated: 2026-12-11
Engine: Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2)

## Coverage Summary
- Total requirements: 44
- Covered (Accepted ADR): 38 (86%)
- Covered (Proposed ADR): 6
- Partial: 0
- Gaps: 0

## Full Matrix
| TR-ID | GDD | Layer | Requirement | ADR | Status |
|---|---|---|---|---|---|
| TR-input-001 | dog-controller-xr-input.md | Foundation | Camera cao 0,45 m so với sàn trên Quest và máy tính | ADR-0001 | ✅ Covered |
| TR-input-002 | dog-controller-xr-input.md | Foundation | Di chuyển analog theo tốc độ Boss, vùng chết, trượt dọc tường (bodyRadius) | ADR-0001,ADR-0002 | ✅ Covered |
| TR-input-003 | dog-controller-xr-input.md | Foundation | Phát enteredInteractZone đúng một lần khi vào bán kính 1,6 m | ADR-0002 | ✅ Covered |
| TR-input-004 | dog-controller-xr-input.md | Foundation | Chạy được không có WebXR (WASD + chuột), cùng đường nhập liệu InputSource | ADR-0001 | ✅ Covered |
| TR-input-005 | dog-controller-xr-input.md | Foundation | Vignette 0,35 khi chạy tối đa; snap turn 30°; controller < 0,5 ms/khung | ADR-0001 | ✅ Covered |
| TR-world-001 | world-asset-loading.md | Foundation | Cảnh ≤ 25 000 tam giác và ≤ 100 draw call; đo bằng bộ đếm trong game | ADR-0008 | ✅ Covered |
| TR-world-002 | world-asset-loading.md | Foundation | Tài sản nạp theo id từ data/scenes; thiếu tệp thì thay hộp #EADBC3, trạng thái Degraded | ADR-0003,ADR-0005 | ✅ Covered |
| TR-world-003 | world-asset-loading.md | Foundation | Cảnh sẵn sàng ≤ 3 s; giải phóng tài sản khi rời cảnh; texture+mesh ≤ 128 MB (trần 512 MB) | ADR-0008 | ✅ Covered |
| TR-world-004 | world-asset-loading.md | Foundation | JSON cảnh sai thì hiện thẻ lỗi có Thử lại, không treo | ADR-0003 | ✅ Covered |
| TR-save-001 | save-settings-comfort.md | Foundation | Lưu bộ sưu tập và cài đặt ở khóa pawspective.v1.* trong localStorage; JSON sai thì dùng mặc định | ADR-0007 | ✅ Covered |
| TR-save-002 | save-settings-comfort.md | Foundation | localStorage bị chặn thì chạy trong phiên và báo 'chưa lưu được' | ADR-0007 | ✅ Covered |
| TR-save-003 | save-settings-comfort.md | Foundation | Cài đặt thoải mái: cỡ chữ 100/125/150%, tay thuận, giảm chuyển động, tắt tiếng bắt buộc phụ đề | ADR-0004 | ✅ Covered |
| TR-save-004 | save-settings-comfort.md | Foundation | Xóa dữ liệu chỉ đụng khóa pawspective.v1.* | ADR-0007 | ✅ Covered |
| TR-boss-001 | boss-traits.md | Core | Ba bản ghi Boss trong dữ liệu: speedMultiplier 1,3/1,0/0,7, chênh ≥ 0,3, bodyRadius | ADR-0003 | ✅ Covered |
| TR-boss-002 | boss-traits.md | Core | Thiếu trường thì dùng mặc định 1,0 và cảnh báo, không dừng game | ADR-0003 | ✅ Covered |
| TR-boss-003 | boss-traits.md | Core | Đặc tính riêng: đuổi đuôi 4 s (Chanh Vàng), vùng tương tác +0,6 m (Thầy Đồ), bonusSeconds (Bánh Bao) | ADR-0002,ADR-0003 | ✅ Covered |
| TR-day-001 | day-flow-scenes.md | Core | Thứ tự bốn buổi cố định Bếp → Pet Town → Sân → Phòng khách rồi Kết cục | ADR-0002 | ✅ Covered |
| TR-day-002 | day-flow-scenes.md | Core | Mở Situation ≤ 0,5 s khi vào vùng; khóa di chuyển trong Situation | ADR-0002 | ✅ Covered |
| TR-day-003 | day-flow-scenes.md | Core | Mũi tên chỉ hướng sau 40 s, NPC tự bước tới sau 90 s; chuyển cảnh sau 1,5 s ± 0,1 | ADR-0002 | ✅ Covered |
| TR-day-004 | day-flow-scenes.md | Core | Gửi Ending mảng bốn kết quả theo thứ tự cảnh; một ngày ≤ 8 phút | ADR-0002 | ✅ Covered |
| TR-situation-001 | situation-choice.md | Feature | Mỗi cảnh chọn có đúng 4 lựa chọn điểm 0–3 từ data/story.json | ADR-0003 | ✅ Covered |
| TR-situation-002 | situation-choice.md | Feature | SceneResult phát đúng một lần; phím 1–4 và tia trỏ cùng chọn được | ADR-0002,ADR-0004 | ✅ Covered |
| TR-situation-003 | situation-choice.md | Feature | Kết cục buổi khác nhau theo Boss với cùng lựa chọn (kiểm trên dữ liệu) | ADR-0003 | ✅ Covered |
| TR-owner-001 | owner-reaction.md | Feature | Phản ứng viết sẵn hiện ≤ 0,3 s kể cả khi AI tắt | ADR-0002,ADR-0003 | ✅ Covered |
| TR-owner-002 | owner-reaction.md | Feature | affinity = round(100*Σpoints/(3k)) và bốn mức chữ 80/55/30/0 | ADR-0002 | ✅ Covered |
| TR-owner-003 | owner-reaction.md | Feature | Không có thoại bạo lực/xúc phạm: kiểm dữ liệu bằng danh sách từ cấm | ADR-0003 | ✅ Covered |
| TR-ending-001 | ending-collection.md | Feature | Bậc từ tổng điểm theo ngưỡng [10,7,4,0]; kết cục bí mật [3,3,—,3] | ADR-0002,ADR-0003 | ✅ Covered |
| TR-ending-002 | ending-collection.md | Feature | 13 kết cục (3 Boss × 4 bậc + bí mật), mỗi ô có title và text | ADR-0003 | ✅ Covered |
| TR-ending-003 | ending-collection.md | Feature | Bộ sưu tập mở một lần, nhãn MỚI!, ô khóa che tiêu đề | ADR-0004 | ✅ Covered |
| TR-fetch-001 | ball-fetch-minigame.md | Feature | Ván 60 s (+bonusSeconds), ngưỡng điểm [0,3,6,10], chuỗi 14 s kẹp 5 | ADR-0002,ADR-0003 | ✅ Covered |
| TR-fetch-002 | ball-fetch-minigame.md | Feature | Điểm đáp bóng có seed, lặp lại được | ADR-0002 | ✅ Covered |
| TR-fetch-003 | ball-fetch-minigame.md | Feature | Cảnh Sân giữ 72 fps khi bóng bay | ADR-0008 | ✅ Covered |
| TR-ai-001 | ai-owner-service.md | Feature | Ngân sách 3,0 s; quá hạn thì bỏ; 3 lỗi liên tiếp thì chuyển Off | ADR-0006 | 🟡 Covered (Proposed) |
| TR-ai-002 | ai-owner-service.md | Feature | Kiểm schema và bộ lọc nội dung phản hồi; từ chối mic vẫn chơi được | ADR-0006 | 🟡 Covered (Proposed) |
| TR-ai-003 | ai-owner-service.md | Feature | Không có khóa API trong gói build:single | ADR-0006,ADR-0009 | 🟡 Covered (Proposed) |
| TR-shop-001 | pet-town-shop.md | Feature | Tối đa 2 sản phẩm demo, nhãn 'Hàng demo', không thanh toán, không đổi điểm | ADR-0003 | ✅ Covered |
| TR-shop-002 | pet-town-shop.md | Feature | Shopify lỗi thì dùng dữ liệu mẫu ≤ 2 s; shopEnabled=false thì không có kệ | ADR-0003 | ✅ Covered |
| TR-ui-001 | ui-screens-hud.md | Presentation | Thẻ world-anchored ở 2 m: chữ thân ≥ 1,5° (5,2 cm), tiêu đề ≥ 2,5°, nút ≥ 8° | ADR-0004 | ✅ Covered |
| TR-ui-002 | ui-screens-hud.md | Presentation | Cùng thẻ trên máy tính; trỏ bằng chuột hoặc phím 1–4 | ADR-0001,ADR-0004 | ✅ Covered |
| TR-ui-003 | ui-screens-hud.md | Presentation | Vẽ canvas chỉ khi nội dung đổi; khung ≤ 13,9 ms; phông dự phòng khi Baloo 2 chưa tải | ADR-0004 | ✅ Covered |
| TR-ui-004 | ui-screens-hud.md | Presentation | Trạng thái nút không chỉ khác màu (tick, phóng 1,05); giảm chuyển động tắt nảy | ADR-0004 | ✅ Covered |
| TR-audio-001 | audio.md | Presentation | Web Audio bắt đầu sau thao tác Bắt đầu; không lỗi âm thanh khi chưa có thao tác | ADR-0010 | 🟡 Covered (Proposed) |
| TR-audio-002 | audio.md | Presentation | Ducking bus nền ≥ 7 dB trong ≤ 0,2 s khi chủ nói; đỉnh ≤ −3 dBFS | ADR-0010 | 🟡 Covered (Proposed) |
| TR-audio-003 | audio.md | Presentation | Tệp âm thiếu thì cảnh báo không lỗi; mỗi sự kiện có cue nhìn thấy | ADR-0010 | 🟡 Covered (Proposed) |

## Known Gaps
Không còn yêu cầu nào thiếu ADR. 6 yêu cầu chỉ có ADR còn Proposed: AI (ADR-0006), đóng gói (ADR-0009), Web Audio (ADR-0010).

## Superseded Requirements
Không có.

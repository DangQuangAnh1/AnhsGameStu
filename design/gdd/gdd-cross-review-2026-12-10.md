# Cross-GDD Review Report

Date: 2026-12-10
GDDs Reviewed: 13 of 13 present
Not read: none
Focus: full (consistency + design theory + scenarios)
Systems Covered: Dog Controller & XR Input, World & Asset Loading, Boss Traits, Day Flow & Scenes, Situation & Choice, Owner Reaction, Ending & Collection, UI Screens & HUD, Ball Fetch Mini-game, AI Owner Service, Audio, Save Settings & Comfort, Pet Town Shop

> **Cách thực hiện (ghi rõ):** review chạy ngay trong phiên, không tách thành hai agent song song như skill mô tả, vì cùng một phiên đã soạn cả 13 GDD nên **chưa độc lập**. Phần cơ học (Dependencies hai chiều, bảng Cross-References) kiểm bằng script; phần còn lại đọc và đối chiếu bằng tay. Nên chạy lại ở một phiên mới trước khi vào sản xuất.

---

### Consistency Issues

#### Blocking (đã sửa trong phiên này)

🔴 **Mâu thuẫn bán kính chó và khe lọt** — `dog-controller-xr-input.md` (bán kính 0,25 m, cần khe 0,50 m) và `boss-traits.md` (khe ≥ 0,45 m thì lọt). Đã sửa: Boss Traits sở hữu `bodyRadius` (0,25 / 0,25 / 0,30 m); Controller dùng `bodyRadius`; khe 0,50–0,59 m chỉ Bánh Bao kẹt; đường bắt buộc mỗi cảnh phải có khe ≥ 0,60 m.

#### Warnings

⚠️ **Dependencies chưa hai chiều (9 cặp)** — đã thêm hàng còn thiếu ở: dog-controller-xr-input, boss-traits, ending-collection, situation-choice, day-flow-scenes, ui-screens-hud, world-asset-loading. Kiểm lại bằng script: 0 cặp lệch.

⚠️ **Thang điểm "points" thuộc Situation & Choice nhưng bảng điểm tổng thuộc Ending & Collection** — không mâu thuẫn, nhưng nếu đổi số bậc phải sửa cả hai nơi. Giá trị dùng chung đã vào `design/registry/entities.yaml`.

⚠️ **Độ dài một ngày**: concept ghi 8–12 phút; Day Flow ước tính 5–6 phút chơi thẳng. Không phải lỗi (Pillar 4 ưu tiên ngắn); cần đo thật.

---

### Game Design Issues

#### Blocking
Không có.

#### Warnings

⚠️ **Pillar 2 chưa thấm vào điểm số** — `situation-choice.md` dùng cùng một bảng điểm cho cả ba Boss; ba Boss chỉ khác ở tốc độ (Boss Traits), giây cộng thêm (Ball Fetch) và chữ kết cục buổi. Design test của Pillar 2: "một cơ chế mà cả ba Boss chơi y hệt nhau bị trả lại". Chọn lựa → điểm → bậc đang giống nhau cho mọi Boss. Gợi ý (chưa quyết, thuộc người thiết kế): thêm trường tùy chọn `bossPointDelta` trong dữ liệu lựa chọn (mặc định 0), ví dụ Thầy Đồ "Ngồi nhìn chằm chằm" +1 vì hợp tính cách. Việc này nên làm trước Vertical Slice.

⚠️ **Đường đi tối ưu quá rõ** — mỗi cảnh có một lựa chọn 3 điểm hiển nhiên ("Vẫy đuôi long lanh", "Xương gặm", "Đuổi theo"), người chơi tối ưu sẽ luôn bậc 0. Giảm nhẹ: kết cục bí mật thưởng đúng những lựa chọn tệ nhất (`[3,3,—,3]`), kết cục từng Boss khác nhau và buổi nào cũng hài. Cân nhắc nếu playtest thấy người chơi chỉ chọn "đáp án đúng".

⚠️ **Player Fantasy không có ở các GDD** (tier standard bỏ mục này). Pillar alignment dựa vào dòng `Implements Pillar` ở đầu mỗi GDD: cả 4 pillar đều có ít nhất một hệ thống phục vụ (P1: Controller, World; P2: Boss Traits, Ending; P3: Situation, Owner Reaction, AI; P4: Day Flow, UI, Audio). Không có hệ thống nào vi phạm Anti-Pillar: không bạo lực (tên trộm hài, "Đuổi theo" không có đòn), không thế giới mở (bốn buổi cố định), không quảng cáo chen ngang (Pet Town Shop), không bắt buộc nói (mic tùy chọn, AI tắt mặc định).

ℹ️ **Tải nhận thức**: trong vòng lặp 30 giây có tối đa 2 hệ thống chủ động (di chuyển + chọn) và 1 hệ thống ở cảnh Sân (nhặt bóng thay chọn) ⇒ dưới ngưỡng 3–4.
ℹ️ **Kinh tế / tiến trình**: không có tiền tệ; một vòng lặp chính duy nhất (chọn → phản ứng → kết cục) cộng bộ sưu tập; không có vòng tiến trình cạnh tranh.

---

### Cross-System Scenario Issues

Scenarios walked: 4
1. Chanh Vàng đứng yên ở Bếp rồi vào vùng NPC giữa hoạt ảnh đuổi đuôi.
2. Bánh Bao đi qua khe cửa giữa Bếp và phòng khác.
3. AI trả câu lúc 3,2 s trong khi cảnh đã chuyển (Owner Reaction ↔ AI ↔ Day Flow).
4. Ngày bí mật `[3,3,—,3]` với cảnh Sân điểm 3 (Situation ↔ Ball Fetch ↔ Ending).

#### Blockers
Không còn (kịch bản 2 là mâu thuẫn đã sửa ở trên).

#### Warnings
⚠️ **Kịch bản 2 — khe cửa**: cần quy tắc cho designer cảnh: mọi đường bắt buộc rộng ≥ 0,60 m (đã ghi ở Boss Traits). Day Flow/World & Asset Loading chưa có test kiểm tra điều này; thêm test khi dựng cảnh.

#### Info
ℹ️ Kịch bản 1: hoạt ảnh đuổi đuôi bị ngắt khi vào vùng (đã có ở Boss Traits Edge Cases). Kịch bản 3: câu AI muộn bị bỏ (đã có ở Owner Reaction và AI Owner Service). Kịch bản 4: bí mật ưu tiên hơn bậc (đã có ở Ending & Collection).

---

### GDDs Flagged for Revision

| GDD | Reason | Type | Priority |
|-----|--------|------|----------|
| situation-choice.md | Điểm giống nhau cho mọi Boss (Pillar 2) | Design Theory | Warning |
| boss-traits.md | Cần chốt cách Boss ảnh hưởng điểm (cùng vấn đề) và giống chó Bánh Bao | Design Theory | Warning |

---

### Verdict: CONCERNS

Không còn vấn đề chặn kiến trúc: mâu thuẫn bodyRadius và 9 phụ thuộc một chiều đã sửa. Còn hai cảnh báo thiết kế (Pillar 2 chưa thấm vào điểm; đường tối ưu rõ) cần người thiết kế quyết, và review này chưa độc lập.

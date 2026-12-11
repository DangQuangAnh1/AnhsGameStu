# Review đồ họa — so với Figma moodboard (2026-12-11)

Ảnh: kitchen/pettown/yard/livingroom.png cùng thư mục, chụp từ release build (--software, không khử răng cưa nên mép răng cưa có thể nặng hơn trên GPU thật). Chuẩn: design/art/reference/figma-moodboard.png.

## Điểm tổng

- Bố cục, màu chủ đạo, đồ đạc, nhân vật: khoảng 70% giống moodboard.
- Chất lượng hiển thị (ánh sáng, chiều sâu, chất liệu, chi tiết): khoảng 30%. Moodboard là ảnh kết xuất có ánh sáng thật; game đang phẳng.

## Lệch lớn, theo mức ảnh hưởng

1. **Ánh sáng phẳng (HIGH).** Không có bóng đổ, không có nắng xiên qua cửa sổ, không có điểm sáng/tối. Moodboard: nắng vàng từ cửa sổ bếp, cửa phòng khách sáng chói, tiệm có đèn và ánh phố. Hậu quả: mọi cảnh trông như mô hình dán lên nền.
2. **Hai chân chó (HIGH).** Khối vàng/kem trơn, không có ngón, không có lông. Moodboard: bàn chân có lông, ngón, đệm; chiếm góc dưới màn hình nên rất lộ.
3. **Cửa hàng (HIGH).** Quầy là hộp nâu chiếm nửa màn hình; moodboard là tủ kính đầy đồ chơi nhiều màu chiếm nửa dưới. Đồ chơi trong tủ nhỏ, xỉn. Tường và kệ nhạt, thiếu màu sặc sỡ như moodboard (nhiều bao thức ăn kín tường).
4. **Nhân vật bị mờ (MEDIUM).** Chủ nhà/chủ tiệm/trộm giảm texture 4096→1024 nên khi đứng gần thấy vỡ hạt; mặt trộm ổn, mặt chủ nhà hơi nhoè.
5. **Bếp (MEDIUM).** Sàn gạch hoa đẹp, nhưng tường xanh có sọc ngang như vân, trần trơn; thiếu cửa sổ sáng lớn bên trái, thiếu bếp gas nổi bật và ghế nhựa đỏ ngay trước tầm nhìn như moodboard; đồ đạc nhìn "lơ lửng" vì không có bóng.
6. **Phòng khách (MEDIUM).** Tông nâu/ô liu tối, bàn ghế gỗ chân to che bên phải; thiếu TV CRT và tủ thờ nhìn rõ, thiếu ánh sáng từ cửa như moodboard (cửa sáng chói, người trộm ngược sáng).
7. **Sân (MEDIUM).** Không có trong moodboard; nền cỏ phẳng một màu, trời một màu, chủ nhà đứng giữa sân trong khi cảnh là nhặt bóng; bóng chưa thấy ở góc nhìn mở màn.
8. **Chữ HUD (LOW).** Hộp gợi ý và tiêu đề cảnh dùng phông sans-serif dự phòng, thẻ lựa chọn đã gần moodboard nhưng chưa có kiểu pixel/retro.

## Đã đạt

Màu chủ đạo từng cảnh, 3 chó Boss ở màn chọn, thẻ A–D có icon và tiêu đề in hoa, chân đúng màu theo Boss, vị trí chủ/ chủ tiệm/ trộm đúng khung hình moodboard, ngân sách ≤25 000 tris/cảnh.

## Đề xuất sửa (không cần Blender trước)

1. Ánh sáng: ánh sáng bán cầu + đèn định hướng ấm theo từng cảnh (nắng bếp, đèn tiệm, ngược sáng cửa phòng khách), bóng đổ mềm cho nhân vật và đồ lớn (hoặc bóng giả dạng blob dưới chân để rẻ cho Quest), sương mù nhẹ, tông màu cuối khung.
2. Chân chó: thêm ngón và đệm, lông bằng shading (hoặc texture nhỏ).
3. Cửa hàng: dựng lại quầy kính với đồ chơi to và nhiều màu hơn (Blender), thêm bao thức ăn nhiều màu kín tường.
4. Texture nhân vật 2048 cho chủ nhà/chủ tiệm (đo lại ngân sách tải).
5. Sân: đặt chủ nhà ở hiên nhà, bóng rải sẵn trong tầm nhìn đầu.

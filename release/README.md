# Paw-spective — bản chơi sẵn

`paw-spective.html` là cả game trong một tệp (8,6 MB), không cần cài gì, không cần mạng.

## Cách chơi

1. Mở `paw-spective.html` bằng Chrome hoặc Edge trên máy tính (bấm đúp tệp).
2. Bấm **Bắt đầu**, chọn Boss (Chanh Vàng, Thầy Đồ, Bánh Bao).
3. Bấm vào màn hình để khoá chuột. **WASD** để đi, **chuột** để nhìn, **phím 1–4** hoặc bấm chuột để chọn đáp án.
4. Một ngày có 4 cảnh: sáng ở bếp, trưa ở cửa hàng thú cưng, chiều nhặt bóng ngoài sân (60 giây), tối ở phòng khách có trộm. Cuối ngày xem kết thúc và hạng.

## Ghi chú

- Chưa có chế độ VR (Meta Quest 3): phần WebXR chưa làm.
- Chưa có âm thanh, chủ nhà AI và lưu game.
- Tệp này sinh từ mã nguồn bằng `npm ci` rồi `npm run build:single`, kết quả ở `dist-single/index.html`.
- Một số mô hình 3D được tạo trước khung 24h của cuộc thi; nguồn và ngày tạo ghi trong `assets/provenance.yaml`.

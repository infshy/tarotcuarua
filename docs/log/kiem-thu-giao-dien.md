# Kết quả kiểm thử giao diện

- Thời điểm chạy: 22:09:23 10/12/2026
- Môi trường: Microsoft Edge (chạy ẩn), 1280×800 và 360×740, backend dùng database H2 trống chỉ có hàng mẫu
- Lệnh: `node scripts/kiem-thu-giao-dien.mjs <địa-chỉ-web> <mật-khẩu-admin> <thư-mục-ảnh> <file.md>`
- Kết quả: **18/18 đạt**

| Mã | Ca kiểm thử | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|---|
| UI-01 | Mở trang chủ | Hiện tiêu đề, không lỗi JavaScript | Hiển thị đủ, 0 lỗi JS | Đạt |
| UI-02 | Khách mới mở nhật ký | Nhật ký trống, không có mục mẫu | Nhật ký trống | Đạt |
| UI-03 | Trải 3 lá bài và lưu vào nhật ký | Nhật ký có đúng 1 mục | 1 mục | Đạt |
| UI-04 | Rút lá bài mỗi ngày | Rút được một lá và nhắc quay lại ngày mai | Rút được | Đạt |
| UI-05 | Tìm lá bài trong thư viện | Có 78 lá; gõ "moon" lọc ra lá The Moon | 78 lá: true, tìm thấy: true | Đạt |
| UI-06 | Lọc cửa hàng theo tầm giá | Tầm "Sưu tầm" chỉ còn bộ trên 1 triệu | 5 bộ → 1 bộ | Đạt |
| UI-07 | Bộ bài hết hàng | Nút thêm vào giỏ bị khóa | Nút bị khóa | Đạt |
| UI-08 | Thêm vào giỏ rồi tải lại trang | Giỏ vẫn còn hàng | Còn trong giỏ | Đạt |
| UI-09 | Đặt hàng với số điện thoại sai | Báo lỗi, không gửi đơn | Số điện thoại chưa đúng (ví dụ 0901234567). | Đạt |
| UI-10 | Đăng ký tài khoản rồi đặt hàng | Hiện mã đơn | Mã đơn TTSRKC69KU | Đạt |
| UI-11 | Xem "Đơn của tôi" | Thấy đơn vừa đặt | 1 đơn | Đạt |
| UI-12 | Tài khoản khách mở trang quản trị | Bị từ chối | Báo không có quyền | Đạt |
| UI-13 | Quản trị đăng nhập ở hộp đăng nhập chung | Tự chuyển sang /quan-tri, thấy đơn | /quan-tri | Đạt |
| UI-14 | Xác nhận đơn hàng | Trạng thái đổi thành "Đã xác nhận" | Đã xác nhận | Đạt |
| UI-15 | Mở tab quản lý sản phẩm | Thấy 5 sản phẩm mẫu | 5 sản phẩm | Đạt |
| UI-16 | Tên khách chứa mã độc HTML | Hiện ra dạng chữ, không chạy mã | mã chạy: false, hiện dạng chữ: true | Đạt |
| UI-17 | Màn hình điện thoại 360px | 8 trang không bị tràn ngang | Không trang nào tràn | Đạt |
| UI-18 | Cả phiên thử | Không có lỗi JavaScript | 0 lỗi | Đạt |

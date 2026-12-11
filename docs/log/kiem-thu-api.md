# Kết quả kiểm thử API

- Thời điểm chạy: 22:04:50 10/12/2026
- Môi trường: backend trên máy phát triển, database H2 trống chỉ có hàng mẫu
- Lệnh: `node scripts/kiem-thu-api.mjs <địa-chỉ> <mật-khẩu-admin>`
- Kết quả: **30/31 đạt**

| Mã | Nhóm | Ca kiểm thử | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|---|---|
| TC-01 | Sản phẩm | Xem danh sách bộ bài đang bán | 200, giá tăng dần, không lộ số tồn kho | 200, 5 sản phẩm, sắp xếp: true | Đạt |
| TC-02 | Sản phẩm | Xem sản phẩm không tồn tại | 404 | 404 | Đạt |
| TC-03 | Sản phẩm | Đường dẫn chứa ký tự chèn SQL | Không lỗi máy chủ, trả 4xx | 404 | Đạt |
| TC-04 | Đặt hàng | Đặt hàng không cần đăng nhập, gửi kèm giá giả | 201, tổng tiền tính theo giá trong database | 201, tổng 900000, tồn 5 → 3 | Đạt |
| TC-05 | Đặt hàng | Số điện thoại sai định dạng | 400 | 400 | Đạt |
| TC-06 | Đặt hàng | Giỏ hàng rỗng | 400 | 400 | Đạt |
| TC-07 | Đặt hàng | Đặt quá 10 bộ một loại | 400 | 400 | Đạt |
| TC-08 | Đặt hàng | Một món hết hàng trong đơn hai món | 409 và không trừ kho món còn hàng | 409, tồn 5 → 5 | Đạt |
| TC-09 | Tài khoản | Đăng ký hợp lệ (email viết hoa) | 201, email được lưu chữ thường | 201, an@example.com | Đạt |
| TC-10 | Tài khoản | Đăng ký trùng email | 409 | 409 | Đạt |
| TC-11 | Tài khoản | Mật khẩu dưới 6 ký tự | 400 | 400 | Đạt |
| TC-12 | Tài khoản | Đăng nhập sai mật khẩu | 401 | 401 | Đạt |
| TC-13 | Tài khoản | Đăng nhập đúng rồi hỏi thông tin | 204, sau đó trả tên và admin = false | 204, admin = false | Đạt |
| TC-14 | Tài khoản | Khách chưa đăng nhập hỏi thông tin | 204 (không có nội dung) | 204 | Đạt |
| TC-15 | Tài khoản | Mỗi khách chỉ thấy đơn của mình | A thấy 1 đơn, B thấy 0 đơn | A: 1, B: 0 | Đạt |
| TC-16 | Tài khoản | Đăng xuất rồi xem đơn | 401 | 401 | Đạt |
| TC-17 | Phân quyền | Chưa đăng nhập gọi API quản trị | 401 | 401 | Đạt |
| TC-18 | Phân quyền | Tài khoản khách gọi API quản trị | 403 | 403 | Đạt |
| TC-19 | Phân quyền | Quản trị đăng nhập chung một đường dẫn | admin = true | admin = true | Đạt |
| TC-20 | Phân quyền | Sửa dữ liệu quản trị nhưng thiếu mã CSRF | 403 | 403 | Đạt |
| TC-21 | Đơn hàng | Chuyển trạng thái Mới → Đã xác nhận → Hoàn tất | 204 cả hai bước | 204, 204 | Đạt |
| TC-22 | Đơn hàng | Hủy đơn đã hoàn tất | 409 | 409 | Đạt |
| TC-23 | Đơn hàng | Hủy đơn hai lần | Lần 1 trả hàng về kho, lần 2 bị 409 | 204, 409, tồn 9 → 9 | Đạt |
| TC-24 | Sản phẩm | Thêm sản phẩm mới | 201 và hiện trên cửa hàng | 201, cửa hàng 200 | Đạt |
| TC-25 | Sản phẩm | Trùng đường dẫn sản phẩm | 409 | 409 | Đạt |
| TC-26 | Sản phẩm | Ẩn sản phẩm | Cửa hàng trả 404, quản trị vẫn thấy | 200, cửa hàng 404, còn trong quản trị: true | Đạt |
| TC-27 | Sản phẩm | Ảnh trỏ ra trang web khác | 400 | 400 | Đạt |
| TC-28 | Tải ảnh | File giả đuôi .jpg | 400 | 400 | Đạt |
| TC-29 | Tải ảnh | Ảnh PNG thật | 201 và tải lại được | 201, tải lại 200 | Đạt |
| TC-30 | Hiệu năng | 100 lượt xem danh sách sản phẩm liên tiếp | 95% trả về dưới 500 ms | trung vị 5.1 ms, p95 7.4 ms (máy phát triển, 1 người dùng) | Đạt |
| TC-31 | Bảo mật | Dò mật khẩu: 20 lần đăng nhập sai liên tiếp | Bị chặn hoặc làm chậm | cả 20 lần đều trả 401, không có giới hạn | **Không đạt** |

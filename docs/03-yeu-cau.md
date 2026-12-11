# 3. Phân tích yêu cầu

## Phạm vi
**Trong phạm vi:** trải bài, lá bài mỗi ngày, thư viện 78 lá, kiến thức, nhật ký, cửa hàng, giỏ hàng, đặt hàng, tài khoản khách, trang quản trị đơn và sản phẩm.

**Ngoài phạm vi:** thanh toán trực tuyến, vận chuyển, đổi hoặc quên mật khẩu, đồng bộ nhật ký giữa các thiết bị, nhiều tài khoản quản trị.

## Ràng buộc
- Một người thực hiện, thời gian từ 24/11 đến 11/12/2026.
- Máy chủ: VPS 2 vCPU, 2GB RAM, truy cập qua tên miền do lab cấp.
- Giao diện tiếng Việt.
- Chỉ dùng hình ảnh được phép sử dụng.

## Yêu cầu chức năng
| Mã | Yêu cầu | User story | Tiêu chí nghiệm thu | Ca kiểm thử |
|---|---|---|---|---|
| FR-01 | Trải bài theo 4 kiểu và luận giải | US-01 | Rút đủ số lá, hiện ý nghĩa theo vị trí | UI-03 |
| FR-02 | Lá bài mỗi ngày | US-02 | Một lá mỗi ngày | UI-04 |
| FR-03 | Thư viện 78 lá và bài kiến thức | US-03 | Tìm được theo tên, từ khóa | UI-05 |
| FR-04 | Nhật ký trên trình duyệt | US-04 | Khách mới thấy trống; lưu được | UI-02, UI-03 |
| FR-05 | Danh sách và chi tiết sản phẩm | US-05, US-06 | Đúng giá, tầm giá, tình trạng hàng | TC-01, TC-02, UI-06, UI-07 |
| FR-06 | Giỏ hàng | US-07 | Giữ giỏ khi tải lại; tối đa 10 mỗi bộ | UI-08, TC-07 |
| FR-07 | Đặt hàng | US-08 | Kiểm tra dữ liệu; trả mã đơn | TC-04 đến TC-06, UI-09, UI-10 |
| FR-08 | Quản lý tồn kho khi đặt và hủy | US-08, US-12 | Không bán quá tồn; hủy trả kho đúng một lần | TC-08, TC-23 |
| FR-09 | Đăng ký, đăng nhập, đăng xuất | US-09, US-11 | Đúng mã lỗi; email không phân biệt hoa thường | TC-09 đến TC-14, TC-16 |
| FR-10 | Đơn của tôi | US-10 | Chỉ thấy đơn của mình | TC-15, UI-11 |
| FR-11 | Phân quyền quản trị | US-11 | Chưa đăng nhập 401, khách 403 | TC-17 đến TC-19, UI-12, UI-13 |
| FR-12 | Xử lý đơn hàng | US-12 | Đúng vòng đời trạng thái | TC-21, TC-22, UI-14 |
| FR-13 | Quản lý sản phẩm và ảnh | US-13 | Thêm, sửa, ẩn; từ chối ảnh giả | TC-24 đến TC-29, UI-15 |

## Yêu cầu phi chức năng
| Mã | Nhóm | Yêu cầu và tiêu chí đo | Kiểm bằng | Kết quả |
|---|---|---|---|---|
| NFR-01 | Bảo mật | Mật khẩu chỉ lưu dạng băm BCrypt | Xem mã nguồn, cấu trúc bảng | Đạt |
| NFR-02 | Bảo mật | Chống CSRF cho thao tác cần đăng nhập; cookie phiên SameSite=Strict | TC-20 | Đạt |
| NFR-03 | Bảo mật | Dữ liệu người dùng nhập không được chạy như mã | UI-16, TC-03 | Đạt |
| NFR-04 | Toàn vẹn dữ liệu | Giá, tổng tiền do máy chủ tính; đặt hàng trong một giao dịch | TC-04, TC-08 | Đạt |
| NFR-05 | Hiệu năng | 95% lượt đọc danh sách sản phẩm dưới 500 ms; JavaScript tải đầu dưới 150 kB (gzip) | TC-30; kết quả build: 72 kB | Đạt (1 người dùng, máy phát triển) |
| NFR-06 | Khả năng sử dụng | Dùng được từ 360px; thông báo lỗi tiếng Việt | UI-17, UI-09 | Đạt |
| NFR-07 | Bảo trì | Mã có chú thích; có test tự động cho backend | 17 test | Đạt |
| NFR-08 | Chống lạm dụng | Giới hạn số lần đăng nhập và đặt hàng | TC-31, TK-08 | Đạt trên bản triển khai (chặn ở Nginx) |
| NFR-09 | Triển khai | Chạy được trên VPS với PostgreSQL và HTTPS | TK-01 đến TK-11 | Đạt (11/12) |

## Dữ liệu
| Dữ liệu | Nơi lưu | Nhạy cảm |
|---|---|---|
| Sản phẩm, đơn hàng, tài khoản khách | Cơ sở dữ liệu | Đơn hàng có họ tên, số điện thoại, địa chỉ |
| Giỏ hàng, nhật ký, lá bài mỗi ngày | localStorage của trình duyệt | Nhật ký là ghi chép cá nhân |
| 78 lá bài, bài kiến thức | Trong mã giao diện | Không |
| Mật khẩu quản trị | File cấu hình hoặc biến môi trường, không đưa lên Git | Có |

## Quyền truy cập
| Chức năng | Khách vãng lai | Khách đã đăng nhập | Quản trị |
|---|---|---|---|
| Trải bài, thư viện, kiến thức, nhật ký | Có | Có | Có |
| Xem sản phẩm, đặt hàng | Có | Có | Có |
| Xem đơn của mình | Không | Có | Không |
| Xem, xử lý mọi đơn; quản lý sản phẩm | Không | Không | Có |

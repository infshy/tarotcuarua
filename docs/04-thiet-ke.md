# 4. Thiết kế phần mềm

## Kiến trúc
![Kiến trúc](images/so-do-kien-truc.png)

Giao diện là ứng dụng một trang (React), gọi backend qua REST API dạng JSON. Backend chia lớp: bảo mật → controller → service → repository → cơ sở dữ liệu.

### Thành phần và trách nhiệm
| Thành phần | Thư mục | Trách nhiệm |
|---|---|---|
| Trang | `src/pages/` | Hiển thị và xử lý thao tác của từng màn hình |
| Thành phần dùng chung | `src/components/` | Header, lá bài, hộp đăng nhập, trạng thái trống |
| Trạng thái | `src/context/` | Tài khoản, nhật ký, giỏ hàng |
| Gọi API | `src/services/` | Gửi yêu cầu, gắn mã CSRF, chuẩn hóa lỗi |
| Sản phẩm | `backend/.../product/` | Xem, thêm, sửa sản phẩm |
| Đơn hàng | `backend/.../order/` | Đặt hàng, tồn kho, trạng thái đơn |
| Tài khoản | `backend/.../customer/` | Đăng ký, thông tin tài khoản |
| Bảo mật | `backend/.../security/` | Đăng nhập, phân quyền, CSRF |
| Tải ảnh | `backend/.../upload/` | Kiểm tra và lưu ảnh sản phẩm |
| Di trú dữ liệu | `backend/src/main/resources/db/` | Tạo bảng bằng Flyway |

## Thiết kế dữ liệu
![Sơ đồ dữ liệu](images/so-do-du-lieu.png)

- `order_items` chép lại tên và giá lúc mua, nên đổi giá sản phẩm không làm đổi đơn cũ.
- Sản phẩm không xóa, chỉ ẩn (`active = false`) để đơn cũ vẫn tra được.
- Ràng buộc trong cơ sở dữ liệu: `price > 0`, `stock >= 0`, `quantity > 0`, email và mã đơn duy nhất.
- Bốn bản di trú: `V1` sản phẩm, `V2` đơn hàng, `V3` khách hàng, `V4` gắn đơn với khách.

### Vòng đời đơn hàng
| Trạng thái hiện tại | Được chuyển sang |
|---|---|
| NEW (Mới) | CONFIRMED, CANCELLED |
| CONFIRMED (Đã xác nhận) | DONE, CANCELLED |
| DONE (Hoàn tất), CANCELLED (Đã hủy) | Không chuyển nữa |

## Thiết kế API
| Phương thức và đường dẫn | Ai gọi được | Ý nghĩa | Mã trả về chính |
|---|---|---|---|
| GET /api/products | Mọi người | Sản phẩm đang bán | 200 |
| GET /api/products/{slug} | Mọi người | Chi tiết | 200, 404 |
| POST /api/orders | Mọi người | Đặt hàng | 201, 400, 409 |
| POST /api/auth/register | Mọi người | Đăng ký | 201, 400, 409 |
| POST /api/auth/login, /logout | Mọi người | Đăng nhập, đăng xuất | 204, 401 |
| GET /api/auth/me | Mọi người | Tài khoản hiện tại | 200, 204 |
| GET /api/account/orders | Khách | Đơn của mình | 200, 401, 403 |
| GET /api/admin/me | Quản trị | Kiểm tra quyền | 200, 401, 403 |
| GET /api/admin/orders | Quản trị | 200 đơn mới nhất | 200 |
| PUT /api/admin/orders/{id}/status | Quản trị | Đổi trạng thái | 204, 404, 409 |
| GET, POST, PUT /api/admin/products | Quản trị | Quản lý sản phẩm | 200, 201, 400, 409 |
| POST /api/admin/images | Quản trị | Tải ảnh | 201, 400 |
| GET /api/images/{tên} | Mọi người | Đọc ảnh đã tải | 200, 404 |

## Thiết kế giao diện
| Đường dẫn | Màn hình |
|---|---|
| / | Trang chủ |
| /trai-bai | Trải bài 4 bước |
| /thu-vien, /thu-vien/{id} | Thư viện và chi tiết lá bài |
| /hang-ngay | Lá bài mỗi ngày |
| /cua-hang, /cua-hang/{slug} | Cửa hàng và chi tiết bộ bài |
| /gio-hang | Giỏ hàng và đặt hàng |
| /don-hang | Đơn của tôi |
| /nhat-ky, /kien-thuc | Nhật ký, kiến thức |
| /quan-tri | Quản trị đơn hàng và sản phẩm |

Phong cách: màu tím nhạt, kem, vàng đồng và xanh lá nhạt; logo rùa; menu thu gọn khi màn hình hẹp hơn 1280px.

## Thiết kế bảo mật
- Đăng nhập bằng phiên (cookie), hết hạn sau 2 giờ không hoạt động; mật khẩu băm BCrypt.
- Máy chủ quyết định quyền theo vai trò; giao diện chỉ ẩn hiện cho dễ dùng.
- CSRF: máy chủ đặt cookie `XSRF-TOKEN`, giao diện gửi lại trong header. Riêng đặt hàng được miễn vì khách vãng lai cũng đặt được, và cookie phiên là SameSite=Strict.
- Tài khoản của đơn lấy từ phiên đăng nhập, không nhận từ dữ liệu gửi lên.
- Ảnh tải lên được kiểm tra theo nội dung file, đặt tên ngẫu nhiên, tối đa 3MB.

## Quyết định thiết kế
| Quyết định | Lý do | Đánh đổi |
|---|---|---|
| Phiên thay vì JWT | Cùng một tên miền, thu hồi được ngay khi đăng xuất | Khởi động lại máy chủ thì mất phiên |
| Một tài khoản quản trị trong cấu hình | Cửa hàng nhỏ, một người vận hành | Muốn thêm người phải sửa thiết kế |
| H2 khi phát triển, PostgreSQL khi chạy thật | Máy phát triển không cần cài thêm | Phải kiểm lại trên PostgreSQL khi triển khai |
| Giỏ hàng lưu trên trình duyệt, chỉ gồm mã và số lượng | Đơn giản; sửa localStorage không đổi được giá | Đổi máy thì mất giỏ |
| Dữ liệu lá bài nằm trong giao diện | Nội dung ít đổi, tải nhanh | Sửa nội dung phải build lại |

## Triển khai
![Triển khai](images/so-do-trien-khai.png)

Các bước ở [09-nghiem-thu-trien-khai.md](09-nghiem-thu-trien-khai.md).

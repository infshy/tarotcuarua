# Turtle Tarot - Backend cửa hàng

Spring Boot, Java 21 trở lên. Không cần cài Maven (đã có `mvnw`).

## Chạy trên máy
Ở thư mục gốc của dự án:
```powershell
npm run dev
```
Lệnh này chạy cả backend (cổng 8080) lẫn giao diện (Vite). Nhấn `Ctrl + C` để tắt cả hai.
Backend mất vài giây mới sẵn sàng; nếu trang cửa hàng báo chưa kết nối thì bấm "Thử lại".

Chạy riêng từng phần: `npm run dev:be` và `npm run dev:fe`.

Dữ liệu trên máy lưu trong `backend/data/` (database H2 và ảnh tải lên). Xóa thư mục này để làm lại từ đầu.

## Trang quản trị
Bấm "Đăng nhập" trên web (cùng chỗ với khách), nhập tài khoản quản trị vào ô email là được chuyển sang `/quan-tri`.
Đặt mật khẩu trước:
```powershell
copy backend\admin.properties.example backend\admin.properties
```
Rồi mở `backend/admin.properties`, điền `shop.admin.password` và chạy lại.
Chưa đặt thì mỗi lần chạy sẽ in một mật khẩu tạm ra màn hình (tìm dòng "Mật khẩu tạm").

## Chạy test
```powershell
cd backend
.\mvnw.cmd test
```

## API
| Đường dẫn | Ai gọi được | Ý nghĩa |
|---|---|---|
| `GET /api/products` | Mọi người | Danh sách sản phẩm đang bán |
| `GET /api/products/{slug}` | Mọi người | Chi tiết một sản phẩm |
| `POST /api/orders` | Mọi người | Đặt hàng |
| `POST /api/auth/register` | Mọi người | Khách đăng ký tài khoản |
| `POST /api/auth/login`, `/logout` | Mọi người | Đăng nhập, đăng xuất (cả khách và quản trị) |
| `GET /api/auth/me` | Mọi người | Tài khoản đang đăng nhập, `admin: true` nếu là quản trị (204 nếu chưa) |
| `GET /api/account/orders` | Khách đã đăng nhập | Đơn của chính mình |
| `GET /api/admin/orders` | Quản trị | 200 đơn mới nhất |
| `PUT /api/admin/orders/{id}/status` | Quản trị | Đổi trạng thái đơn |
| `GET, POST, PUT /api/admin/products` | Quản trị | Xem, thêm, sửa sản phẩm |
| `POST /api/admin/images` | Quản trị | Tải ảnh sản phẩm |

## Khi deploy
Trên VPS Ubuntu, chạy `bash scripts/deploy-vps.sh` ở thư mục gốc; script làm đủ các việc dưới đây (xem [tài liệu triển khai](../docs/09-nghiem-thu-trien-khai.md)). Làm tay thì:

Đặt `SPRING_PROFILES_ACTIVE=prod`, `DB_URL`, `DB_USER`, `DB_PASSWORD` (PostgreSQL),
`ADMIN_PASSWORD` (nên dài và khó đoán vì web công khai) và `UPLOAD_DIR` (thư mục lưu ảnh, nhớ sao lưu).
Bắt buộc chạy sau HTTPS.
Nên giới hạn số lần gọi `/api/auth/login`, `/api/auth/register` và `/api/orders` ở Nginx để chống dò mật khẩu,
tạo tài khoản rác và đặt ảo.
Bản prod không nạp sản phẩm mẫu.

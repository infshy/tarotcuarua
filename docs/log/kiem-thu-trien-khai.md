# Kiểm tra sau triển khai

Ngày 11/12/2026, bản chạy trên VPS của lab (Ubuntu 24.04, Nginx, Spring Boot profile `prod`, PostgreSQL). TK-01 đến TK-09 gọi bằng `curl` từ máy ngoài; TK-10 và TK-11 do người thực hiện thử trên trình duyệt.

## Kết quả
| Mã | Tình huống | Kết quả thực tế | Kết luận |
|---|---|---|---|
| TK-01 | Mở trang chủ | 200, tiêu đề "Turtle Tarot" | Đạt |
| TK-02 | Mở thẳng đường dẫn `/cua-hang` | 200 | Đạt |
| TK-03 | Tải file JavaScript chính | 200, `application/javascript` | Đạt |
| TK-04 | `GET /api/products` | 200, 5 sản phẩm | Đạt |
| TK-05 | Tải 5 ảnh sản phẩm | 200, `image/jpeg` | Đạt |
| TK-06 | Chưa đăng nhập gọi API quản trị | 401 | Đạt |
| TK-07 | Đăng xuất có và không có mã CSRF | 204 và 403 | Đạt |
| TK-08 | 10 lần đăng nhập sai liên tiếp | 6 lần đầu 401, 4 lần sau 429 | Đạt |
| TK-09 | Vào bằng `http://` | 200, không chuyển sang `https://` | Ghi nhận (OPEN-07) |
| TK-10 | Đăng nhập quản trị | Đăng nhập được | Đạt |
| TK-11 | Đặt một đơn thử | Đặt được | Đạt |

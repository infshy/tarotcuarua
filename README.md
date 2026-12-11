# Turtle Tarot

Web xem bài Tarot kèm một cửa hàng nhỏ bán bộ bài, có tài khoản khách và trang quản trị.

Người dùng trải bài, tra ý nghĩa 78 lá, ghi nhật ký; khách đặt mua bộ bài; chủ cửa hàng quản lý đơn và sản phẩm. Tarot trên web chỉ mang tính tham khảo, không thay thế tư vấn chuyên môn.

## Ảnh màn hình
| Trang chủ | Trải bài ba lá |
|---|---|
| ![Trang chủ](docs/images/01-trang-chu.jpg) | ![Trải bài ba lá](docs/images/02-trai-bai.jpg) |
| **Cửa hàng** | **Quản trị đơn hàng** |
| ![Cửa hàng](docs/images/03-cua-hang.jpg) | ![Quản trị đơn hàng](docs/images/09-quan-tri-don.jpg) |

Dữ liệu trong ảnh là dữ liệu thử. Xem thêm ảnh trong [docs/images/](docs/images/).

## Chức năng
- **Tarot:** bốn kiểu trải bài, lá bài mỗi ngày, thư viện 78 lá có tìm kiếm và lọc, nhật ký, bài kiến thức.
- **Cửa hàng:** lọc theo giá, giỏ hàng, đặt hàng không cần tài khoản, tồn kho luôn được kiểm ở máy chủ.
- **Khách có tài khoản:** đăng ký, đăng nhập, xem "Đơn của tôi".
- **Quản trị:** xác nhận, hoàn tất, hủy đơn (hàng trả về kho); thêm, sửa, ẩn sản phẩm; tải ảnh.

Chưa có thanh toán trực tuyến, vận chuyển và đổi hoặc quên mật khẩu.

## Công nghệ
| Phần | Công nghệ |
|---|---|
| Giao diện | React 18, React Router 6, Vite 5, Tailwind CSS 3 |
| Máy chủ | Java 21, Spring Boot 4.2, Spring Security, Spring Data JPA, Flyway |
| Cơ sở dữ liệu | H2 khi phát triển, PostgreSQL khi chạy thật |
| Triển khai | Ubuntu, Nginx |

![Kiến trúc hệ thống](docs/images/so-do-kien-truc.png)

## Cấu trúc thư mục
```
src/        giao diện React
public/     hình ảnh tĩnh
backend/    máy chủ Spring Boot, xem backend/README.md
scripts/    chạy backend, kiểm thử, triển khai
docs/       hồ sơ dự án
```

## Chạy trên máy
Cần Node.js 22 trở lên và JDK 21 trở lên.

```powershell
npm install
copy backend\admin.properties.example backend\admin.properties
# mở backend\admin.properties, điền shop.admin.password
npm run dev
```

Mở địa chỉ hiện ở dòng `Local:`. Tài khoản quản trị là `admin`, đăng nhập bằng nút "Đăng nhập" trên web.

## Kiểm thử
```powershell
cd backend
.\mvnw.cmd test
```

Kiểm thử API và giao diện bằng hai script trong `scripts/`; cách chạy ghi ở đầu mỗi file, kết quả ở [docs/08-kiem-thu.md](docs/08-kiem-thu.md). Chỉ chạy trên backend có dữ liệu trống, đừng chạy trên dữ liệu thật.

## Triển khai lên VPS Ubuntu
Đã chạy trên Ubuntu 24.04, 2GB RAM. Bằng tài khoản có `sudo`:

```bash
git clone https://github.com/infshy/tarotcuarua.git turtle-src
bash turtle-src/scripts/deploy-vps.sh
```

Script cài Nginx, PostgreSQL, JDK, Node.js, build và chạy web ở cổng 80; mật khẩu quản trị được tạo ngẫu nhiên trong `/etc/turtle.env`. Đăng nhập chỉ hoạt động khi truy cập qua HTTPS, nên cần một tên miền hoặc proxy có HTTPS phía trước.

Cập nhật bản mới: `cd ~/turtle-src && git pull && bash scripts/deploy-vps.sh`.

Chi tiết: [tài liệu triển khai](docs/09-nghiem-thu-trien-khai.md).

## Tài liệu
- [Hồ sơ dự án](docs/README.md)
- [Backend và API](backend/README.md)
- [Nguồn ảnh lá bài](public/products/README.md)

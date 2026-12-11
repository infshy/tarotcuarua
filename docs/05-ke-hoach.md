# 5. Kế hoạch và quản lý dự án

## Phân rã công việc (WBS)
| Mã | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| W1 | Khởi tạo dự án, theme, logo, layout | | Xong |
| W2 | Dữ liệu 78 lá bài, hình vẽ, lật bài | W1 | Xong |
| W3 | Trang chủ, router | W1, W2 | Xong |
| W4 | Trải bài, lá bài mỗi ngày | W2, W3 | Xong |
| W5 | Thư viện, chi tiết lá bài | W2 | Xong |
| W6 | Nhật ký, kiến thức | W4 | Xong |
| W7 | Backend sản phẩm, trang cửa hàng | W3 | Xong |
| W8 | Giỏ hàng, đặt hàng, tồn kho | W7 | Xong |
| W9 | Trang quản trị, tải ảnh | W8 | Xong |
| W10 | Tài khoản khách, đơn của tôi, đăng nhập chung | W8 | Xong |
| W11 | Tài liệu, ca kiểm thử, sửa lỗi | W1–W10 | Xong |
| W12 | Triển khai lên VPS | W11, thông tin VPS | Xong |
| W13 | Báo cáo, slide | W11 | Xong |

## Lịch thực hiện theo đợt đưa mã lên Git
Dự án làm từ 24/11 đến 11/12/2026. Mỗi đợt ứng với một lần đưa mã lên GitHub.

| Đợt | Ngày đưa lên | Nội dung | Công việc | Pull request, ngày gộp |
|---|---|---|---|---|
| 1 | 25/11 | Theme, logo rùa, hooks, Header, Footer, thành phần dùng chung | W1 | #1, 27/11 |
| 2 | 27/11 | Dữ liệu 78 lá bài, hình vẽ, lật bài, lá bài của ngày | W2 | #2, 27/11 |
| 3 | 02/12 | Trang chủ, router, điểm khởi chạy | W3 | #3, 02/12 |
| 4 | 02/12 | Trải bài, Tarot mỗi ngày | W4 | #4, 02/12 |
| 5 | 03/12 | Thư viện, chi tiết lá bài | W5 | #5, 03/12 |
| 6 | 03/12 | Nhật ký, kiến thức | W6 | #6, 03/12 |
| 7 | 08/12 | Backend, cửa hàng, giỏ hàng, đặt hàng, tài khoản, quản trị (làm ngày 07 và 08/12) | W7–W10 | #7, 08/12 |
| 8 | 11/12 | Script triển khai lên VPS | W12 | #8, 11/12 |
| 9 | 11/12 | Hồ sơ dự án, ca kiểm thử, README (làm ngày 10 và 11/12) | W11 | #9, 11/12 |

Việc chia mã thành từng phần theo ngày được lên kế hoạch từ 24/11. Phần cửa hàng (07/12) là yêu cầu bổ sung so với kế hoạch ban đầu. Đề bài đưa ra khung 4 tuần; phần việc hiện có hoàn thành trong 18 ngày. Triển khai lên VPS (W12) hoàn thành ngày 11/12.

## Theo dõi tiến độ
- Mỗi phần là một nhánh và một pull request; gộp vào `main` là mốc hoàn thành.
- Bảng WBS và sổ lỗi ([08-kiem-thu.md](08-kiem-thu.md)) cập nhật khi xong việc.

## Sổ rủi ro
| Mã | Rủi ro | Mức | Cách xử lý | Trạng thái |
|---|---|---|---|---|
| R-01 | Chưa thử PostgreSQL, bản thật có thể lỗi khác H2 | Cao | Chạy với PostgreSQL khi triển khai, đặt đơn thử | Đã xử lý 11/12 |
| R-02 | Bị dò mật khẩu quản trị hoặc đặt đơn ảo | Cao | Giới hạn tần suất ở Nginx; mật khẩu mạnh | Đã xử lý 11/12 |
| R-03 | Mật khẩu quản trị đơn giản khi lên mạng | Cao | Script triển khai tạo `ADMIN_PASSWORD` ngẫu nhiên | Đã xử lý 11/12 |
| R-04 | Vi phạm bản quyền ảnh | Trung bình | Chỉ dùng tranh công cộng hoặc ảnh tự chụp | Đã xử lý 08/12 |

## Quản lý chất lượng
- Backend: test tự động chạy bằng `./mvnw test`.
- Giao diện: build được (`npm run build`) trước khi đưa lên Git.
- Trước mỗi bản chốt: chạy `scripts/kiem-thu-api.mjs` và `scripts/kiem-thu-giao-dien.mjs`.

## Quy ước Git
- Nhánh chính `main`; mỗi phần làm trên nhánh `feat/<tên>`, gộp bằng pull request, xong thì xóa nhánh.
- Commit theo dạng `feat:`, `fix:`, `docs:`, `chore:` và mô tả tiếng Việt.
- Không đưa lên Git: `node_modules/`, `dist/`, `backend/target/`, `backend/data/`, `backend/admin.properties`.

## Quản lý cấu hình
| Môi trường | Cấu hình | Cơ sở dữ liệu |
|---|---|---|
| Phát triển | `application.properties`, `admin.properties` | H2 lưu file |
| Kiểm thử tự động | `src/test/resources/config/` | H2 trong bộ nhớ |
| Chạy thật (VPS) | `application-prod.properties` + `/etc/turtle.env` | PostgreSQL |

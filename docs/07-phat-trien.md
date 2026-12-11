# 7. Phát triển và tích hợp

## Công nghệ
| Lớp | Công nghệ | Lý do chọn |
|---|---|---|
| Giao diện | JavaScript, React 18, React Router 6 | Chia trang thành thành phần, chuyển trang không tải lại |
| Công cụ build | Vite 5, Node.js | Khởi động nhanh, có proxy `/api` khi phát triển |
| Giao diện, kiểu dáng | Tailwind CSS 3 | Thống nhất màu và khoảng cách, dễ làm giao diện co giãn |
| Máy chủ | Java 21 trở lên, Spring Boot 4.2 | Có sẵn REST, bảo mật, kiểm tra dữ liệu |
| Truy cập dữ liệu | Spring Data JPA, Flyway | Viết ít SQL lặp; cấu trúc bảng có phiên bản |
| Bảo mật | Spring Security, BCrypt | Phiên, phân quyền, CSRF |
| Cơ sở dữ liệu | H2 (phát triển), PostgreSQL (chạy thật) | Không cần cài đặt khi phát triển |
| Quản lý mã | Git, GitHub | Nhánh và pull request |

## Kết nối giữa các phần
- Khi phát triển, Vite chuyển mọi yêu cầu `/api` sang `http://localhost:8080`, nên giao diện và máy chủ dùng chung một địa chỉ.
- `npm run dev` chạy cả hai (thư viện `concurrently`).
- Đăng nhập giữ bằng cookie phiên; giao diện không lưu mật khẩu.

## Mốc Git
| Đợt | Ngày đưa lên | Pull request | Ngày gộp | Nội dung |
|---|---|---|---|---|
| 1 | 25/11 | #1 | 27/11 | Theme, logo rùa, hooks, Header, Footer, thành phần dùng chung |
| 2 | 27/11 | #2 | 27/11 | Dữ liệu 78 lá bài, hình vẽ, lật bài, lá bài của ngày |
| 3 | 02/12 | #3 | 02/12 | Trang chủ, router, điểm khởi chạy |
| 4 | 02/12 | #4 | 02/12 | Trải bài, Tarot mỗi ngày |
| 5 | 03/12 | #5 | 03/12 | Thư viện, chi tiết lá bài |
| 6 | 03/12 | #6 | 03/12 | Nhật ký, kiến thức |
| 7 | 08/12 | #7 | 08/12 | Backend, cửa hàng, giỏ hàng, đặt hàng, tài khoản, quản trị |
| 8 | 11/12 | #8 | 11/12 | Script triển khai lên VPS |
| 9 | 11/12 | | | Hồ sơ dự án, kiểm thử, README |

Pull request #7 gộp một lần nhiều phần việc (07–08/12) nên khó xem lại từng bước. Bài học: tách nhỏ pull request theo từng chức năng như đợt đầu.

## Quy mô mã nguồn (10/12)
| Phần | Số dòng |
|---|---|
| Giao diện (`src/`) | khoảng 2.700 |
| Máy chủ (`backend/src/main`) | khoảng 1.200 |
| Test máy chủ | khoảng 350 |

## Chạy dự án
Cần Node.js 22 trở lên và JDK 21 trở lên.
```
npm install
copy backend\admin.properties.example backend\admin.properties
npm run dev
```
Điền mật khẩu quản trị vào `backend/admin.properties` trước khi chạy.

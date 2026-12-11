# 8. Kiểm thử và cải tiến

## Cách kiểm thử
| Mức | Công cụ | Phạm vi | Kết quả ngày 10/12 |
|---|---|---|---|
| Test backend | JUnit, MockMvc (`./mvnw test`) | Nghiệp vụ, quyền, dữ liệu | 17/17 đạt |
| API | `scripts/kiem-thu-api.mjs` | Chức năng, quyền, tích hợp, hiệu năng | 30/31 đạt |
| Giao diện | `scripts/kiem-thu-giao-dien.mjs` (Edge thật) | Luồng người dùng, di động, lỗi JavaScript | 18/18 đạt |

Chi tiết từng ca: [log/kiem-thu-api.md](log/kiem-thu-api.md), [log/kiem-thu-giao-dien.md](log/kiem-thu-giao-dien.md), [log/kiem-thu-don-vi.txt](log/kiem-thu-don-vi.txt).

Ngày 11/12, sau khi triển khai lên VPS, bản chạy thật được kiểm tra lại: [log/kiem-thu-trien-khai.md](log/kiem-thu-trien-khai.md). TC-31 không đạt trên máy phát triển; trên VPS, Nginx chặn từ lần đăng nhập sai thứ 7 liên tiếp (mã 429).

Lần chạy giao diện đầu tiên ngày 10/12 có 2 ca không đạt (UI-05, UI-08) do script thử mong đợi sai chữ hiển thị. Đã sửa script và chạy lại toàn bộ với dữ liệu mới.

## Sổ lỗi
| Mã | Ngày | Lỗi | Nguyên nhân | Cách sửa | Thử lại |
|---|---|---|---|---|---|
| BUG-01 | 07/12 | Thêm mục "Cửa hàng" làm menu bị chật | 7 mục chỉ vừa một hàng từ 1280px | Dùng menu thu gọn khi hẹp hơn | Xem ở nhiều bề rộng |
| BUG-02 | 08/12 | Hết phiên, "Đơn của tôi" báo chưa đăng nhập nhưng đăng nhập lại không hiện đơn | Trang không tải lại khi đăng nhập lại cùng tài khoản | Tải lại khi đối tượng tài khoản đổi, cập nhật header | Tái hiện rồi thử lại: đạt |
| BUG-03 | 08/12 | Backend có thể không khởi động sau khi quản trị bỏ đánh dấu "hàng mẫu" | Dữ liệu mẫu xóa theo cờ rồi chèn lại, gây trùng đường dẫn | Chỉ xóa đúng sản phẩm mẫu, chỉ chèn khi chưa có | Thử nâng cấp trên dữ liệu riêng: đạt |
| BUG-04 | 08/12 | Khách mới thấy sẵn 2 bài nhật ký giả | Dữ liệu mẫu trong mã giao diện | Bỏ dữ liệu mẫu, tự dọn ở trình duyệt đã lưu, giữ mục người dùng đã sửa | UI-02 đạt |
| BUG-05 | 08/12 | Tài khoản quản trị mở "Đơn của tôi" sẽ tải lại liên tục (phát hiện khi đang làm, chưa phát hành) | Làm mới tài khoản luôn tạo đối tượng mới | Giữ đối tượng cũ khi thông tin không đổi | Đếm số lần gọi API: dừng đúng |

## Tồn đọng
| Mã | Vấn đề | Mức | Hướng xử lý |
|---|---|---|---|
| OPEN-04 | Dòng "Đăng nhập để cá nhân hóa nhật ký" gây hiểu lầm vì nhật ký lưu theo trình duyệt | Thấp | Bỏ dòng hoặc lưu nhật ký theo tài khoản |
| OPEN-05 | Email và liên kết mạng xã hội ở chân trang là giữ chỗ | Thấp | Thay bằng thông tin thật hoặc bỏ |
| OPEN-06 | Chưa có đổi, quên mật khẩu | Trung bình | Phiên bản sau |
| OPEN-07 | Vào bằng `http://` không tự chuyển sang `https://`, đăng nhập không dùng được | Thấp | Bật chuyển hướng ở Cloudflare hoặc Nginx |

Đã đóng ngày 11/12: OPEN-01 (giới hạn số lần đăng nhập, đăng ký, đặt hàng, cấu hình ở Nginx; backend chạy riêng không tự giới hạn), OPEN-02 (chạy với PostgreSQL), OPEN-03 (triển khai lên VPS).

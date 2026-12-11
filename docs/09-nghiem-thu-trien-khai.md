# 9. Nghiệm thu và triển khai

## Biên bản tự nghiệm thu (10/12, cập nhật 11/12/2026)
| STT | Tiêu chí | Bằng chứng | Kết luận |
|---|---|---|---|
| 1 | Chức năng Tarot (FR-01 đến FR-04) | UI-02 đến UI-05 | Đạt |
| 2 | Cửa hàng, giỏ, đặt hàng, tồn kho (FR-05 đến FR-08) | TC-01 đến TC-08, TC-23, UI-06 đến UI-10 | Đạt |
| 3 | Tài khoản và đơn của tôi (FR-09, FR-10) | TC-09 đến TC-16, UI-11 | Đạt |
| 4 | Quản trị và phân quyền (FR-11 đến FR-13) | TC-17 đến TC-29, UI-12 đến UI-15 | Đạt |
| 5 | Bảo mật cơ bản (NFR-01 đến NFR-04) | TC-03, TC-20, UI-16 | Đạt |
| 6 | Hiệu năng, di động (NFR-05, NFR-06) | TC-30, UI-17 | Đạt trong điều kiện máy phát triển |
| 7 | Chống lạm dụng (NFR-08) | TK-08 | Đạt trên bản triển khai (TC-31 trước đó không đạt) |
| 8 | Chạy trên VPS với PostgreSQL, HTTPS (NFR-09) | TK-01 đến TK-11 | Đạt |

**Kết luận:** đạt các yêu cầu đã đặt ra và đã chạy trên VPS. Trước khi bán thật cần thay sản phẩm mẫu và kiểm tra thủ tục thông báo website (rủi ro R-07).

## Bản phát hành
- Phiên bản: `1.0.0` (trong `package.json`), mã nguồn tại nhánh `main`.
- Đóng gói: `npm run build` tạo `dist/`; `backend/mvnw package` tạo `backend/target/turtle-shop-0.0.1-SNAPSHOT.jar`.
- Đã triển khai lên VPS ngày 11/12/2026.

## Kịch bản demo (khoảng 8 phút)
1. Trang chủ, trải 3 lá, lưu và mở nhật ký.
2. Thư viện: tìm một lá, xem chi tiết.
3. Cửa hàng: lọc giá, xem bộ hết hàng, thêm vào giỏ.
4. Nhập sai số điện thoại để thấy kiểm tra dữ liệu.
5. Đăng ký tài khoản, đặt hàng, xem "Đơn của tôi".
6. Đăng xuất, đăng nhập quản trị, xác nhận đơn, hủy một đơn để thấy tồn kho trả về.
7. Chạy `./mvnw test` hoặc mở log kiểm thử.

## Triển khai lên VPS Ubuntu
Đã thực hiện ngày 11/12/2026 trên VPS của lab: Ubuntu 24.04, 2 vCPU, 2GB RAM, swap 2GB. VPS không có địa chỉ công khai riêng; tên miền do lab cấp đi qua Cloudflare (giữ HTTPS) rồi vào cổng 80 của VPS.

Toàn bộ bước cài đặt nằm trong [scripts/deploy-vps.sh](../scripts/deploy-vps.sh). Trên VPS, bằng tài khoản có `sudo`:

```bash
git clone https://github.com/infshy/tarotcuarua.git turtle-src
bash turtle-src/scripts/deploy-vps.sh
```

| Bước | Script làm gì |
|---|---|
| 1 | Kiểm tra Nginx; đang phục vụ trang khác thì dừng, không ghi đè |
| 2 | Cài Nginx, PostgreSQL, JDK 21, Node.js |
| 3 | Tải mã từ GitHub, build giao diện và backend |
| 4 | Tạo cơ sở dữ liệu, mật khẩu ngẫu nhiên trong `/etc/turtle.env` (chỉ `root` đọc được) |
| 5 | Chạy backend thành dịch vụ `turtle`, chỉ nghe nội bộ |
| 6 | Cấu hình Nginx: phục vụ giao diện, chuyển `/api`, giới hạn tần suất đăng nhập, đăng ký, đặt hàng |
| 7 | Gọi thử trang chủ, API sản phẩm và API quản trị |

Xem mật khẩu quản trị (tài khoản `admin`): `sudo grep ADMIN_PASSWORD /etc/turtle.env`.

Mặc định lần cài đầu nạp sản phẩm mẫu; muốn cửa hàng trống thì chạy `SHOP_SAMPLE=no bash turtle-src/scripts/deploy-vps.sh`.

**Tên miền riêng:** chưa thực hiện. Với VPS này cần Cloudflare Tunnel, vì bản ghi A không trỏ thẳng vào máy được.

## Vận hành
- **Cập nhật:** `cd ~/turtle-src && git pull && bash scripts/deploy-vps.sh` (giữ nguyên dữ liệu và mật khẩu).
- **Xem log:** `sudo journalctl -u turtle -f`
- **Khởi động lại:** `sudo systemctl restart turtle` (khách đang đăng nhập phải đăng nhập lại)
- **Sao lưu:** `sudo -u postgres pg_dump turtle > turtle-$(date +%F).sql`, chép ra ngoài VPS; sao lưu cả `/opt/turtle/uploads`.

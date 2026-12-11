# 6. Quản lý hồ sơ dự án

## Cấu trúc repo
```
├── src/                 giao diện React
├── public/              hình ảnh tĩnh
├── backend/             máy chủ Spring Boot (mã, di trú dữ liệu, test)
├── scripts/             chạy backend, kiểm thử API và giao diện
├── docs/                hồ sơ dự án
│   ├── 01..09-*.md      tài liệu theo từng công việc
│   ├── images/          sơ đồ và ảnh chụp màn hình
│   ├── log/             kết quả kiểm thử
│   └── bao-cao/         báo cáo (giữ trên máy, không đưa lên Git)
└── README.md            cách chạy
```

## Quản lý phiên bản
- Mã nguồn và tài liệu cùng nằm trong Git, nên mỗi phiên bản tài liệu gắn với một phiên bản mã.
- Lịch sử thay đổi xem bằng `git log`; mốc theo pull request ở [07-phat-trien.md](07-phat-trien.md).
- Phiên bản chốt để nộp sẽ được đánh tag `v1.0.0` (chưa tạo).

## Log và bằng chứng
| Bằng chứng | Vị trí |
|---|---|
| Lịch sử phát triển | Commit và pull request #1 đến #8 trên GitHub |
| Test backend | [log/kiem-thu-don-vi.txt](log/kiem-thu-don-vi.txt) |
| Kiểm thử API | [log/kiem-thu-api.md](log/kiem-thu-api.md) |
| Kiểm thử giao diện | [log/kiem-thu-giao-dien.md](log/kiem-thu-giao-dien.md) |
| Ảnh màn hình | [images/](images/) |

## Bảng truy vết
| User story | Yêu cầu | Thiết kế (API / màn hình) | Mã nguồn chính | Kiểm thử |
|---|---|---|---|---|
| US-01 | FR-01 | /trai-bai | `src/pages/Reading.jsx` | UI-03 |
| US-02 | FR-02 | /hang-ngay | `src/pages/Daily.jsx` | UI-04 |
| US-03 | FR-03 | /thu-vien, /kien-thuc | `src/pages/Library.jsx`, `Knowledge.jsx` | UI-05 |
| US-04 | FR-04 | /nhat-ky | `src/pages/Journal.jsx`, `context/AppContext.jsx` | UI-02, UI-03 |
| US-05, US-06 | FR-05 | GET /api/products | `product/ProductController`, `pages/Shop.jsx` | TC-01, TC-02, UI-06, UI-07 |
| US-07 | FR-06 | /gio-hang | `context/CartContext.jsx`, `pages/Cart.jsx` | UI-08, TC-07 |
| US-08 | FR-07, FR-08 | POST /api/orders | `order/OrderService` | TC-04 đến TC-08, UI-09, UI-10 |
| US-09 | FR-09 | /api/auth/* | `customer/AuthController`, `security/SecurityConfig` | TC-09 đến TC-14, TC-16 |
| US-10 | FR-10 | GET /api/account/orders | `order/MyOrderController`, `pages/MyOrders.jsx` | TC-15, UI-11 |
| US-11 | FR-11 | /quan-tri | `security/SecurityConfig`, `components/LoginModal.jsx` | TC-17 đến TC-20, UI-12, UI-13 |
| US-12 | FR-12 | /api/admin/orders | `order/AdminOrderService`, `OrdersPanel.jsx` | TC-21 đến TC-23, UI-14 |
| US-13 | FR-13 | /api/admin/products, /images | `product/AdminProductController`, `upload/ImageController` | TC-24 đến TC-29, UI-15 |

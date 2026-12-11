# 1. Hình thành ý tưởng

## Vấn đề thực tế
- Người mới tìm hiểu Tarot thường phải đọc rải rác ở nhiều nơi: ý nghĩa lá bài, cách đặt câu hỏi, cách trải bài. Tài liệu tiếng Việt trình bày dài và khó tra nhanh trên điện thoại.
- Sau mỗi lần trải bài, người dùng không có chỗ ghi lại câu hỏi và cảm nhận để xem lại.
- Người muốn mua một bộ bài phải so giá giữa nhiều cửa hàng, và dễ gặp hàng nhái giá rất rẻ.

## Người dùng và bên liên quan
| Đối tượng | Nhu cầu |
|---|---|
| Người tìm hiểu Tarot | Rút bài, đọc ý nghĩa, ghi nhật ký, tra cứu |
| Người mua bộ bài | Xem sản phẩm, giá rõ ràng, đặt hàng nhanh, không bắt buộc tài khoản |
| Chủ cửa hàng (quản trị) | Nhập sản phẩm, nhận và xử lý đơn, giữ đúng tồn kho |

## So sánh hướng đề tài
Bảng này phân tích lại khi viết tài liệu, để giải thích vì sao chọn hướng hiện tại.

| Phương án | Ưu điểm | Nhược điểm | Kết luận |
|---|---|---|---|
| A. Web xem Tarot chỉ có giao diện | Làm nhanh, không cần máy chủ | Không có dữ liệu dùng chung, không phân quyền, ít nội dung kỹ thuật | Dùng làm giai đoạn đầu |
| B. Web xem Tarot kèm cửa hàng bộ bài | Có đủ giao diện, nghiệp vụ, dữ liệu, phân quyền; phạm vi vừa một người làm | Cần backend và máy chủ để chạy thật | **Chọn** |
| C. Nền tảng đặt lịch với người đọc bài | Có doanh thu dịch vụ | Cần lịch, thanh toán, nhiều vai trò; quá rộng cho thời gian thực hiện | Loại |
| D. Sàn nhiều người bán | Quy mô lớn | Quản lý người bán, đối soát, tranh chấp; quá rộng | Loại |

## Ghi chép các quyết định trong quá trình làm
| Ngày | Câu hỏi | Quyết định | Lý do |
|---|---|---|---|
| 24/11 | Tên và hình ảnh thương hiệu | Đổi thành Turtle Tarot, logo rùa | Gợi ý nghĩa "đi chậm, lắng nghe" |
| 07/12 | Mở rộng thêm gì | Cửa hàng bán bộ bài, backend Java | Dùng được công nghệ đã học, có bài toán dữ liệu thật |
| 07/12 | Thứ tự làm cửa hàng | Trưng bày → đặt hàng → quản trị; thanh toán làm sau | Mỗi bước chạy được và kiểm tra được |
| 07/12 | Vận chuyển | Không làm phí ship và nối đơn vị vận chuyển | Ngoài phạm vi |
| 07/12 | Tài khoản khách | Đặt hàng không bắt buộc đăng nhập; đăng nhập để xem lại đơn | Không cản người mua lần đầu |
| 08/12 | Ảnh sản phẩm mẫu | Chỉ dùng tranh thuộc sở hữu công cộng, đổi 2 bộ mẫu | Tranh Modern Witch và Wild Unknown còn bản quyền |
| 08/12 | Đăng nhập quản trị | Chung một hộp đăng nhập với khách | Đơn giản cho người dùng, quyền do máy chủ quyết định |

## Khảo sát giá thị trường (tra ngày 07/12/2026)
| Sản phẩm | Giá niêm yết thấy được | Nguồn |
|---|---|---|
| Rider Waite Smith, bản in trong nước | 168.000 – 200.000đ | netabooks.vn, azvietnam.vn, newshop.vn |
| Rider Waite bản Mini / tiêu chuẩn / Premier | 450.000 / 650.000 / 700.000đ | mystictarot.vn |
| Modern Witch | 800.000 – 899.000đ | mystictarot.vn, mystichouse.vn |
| Wild Unknown | 1.299.000 – 1.429.000đ | mystichouse.vn, guutarot.com |

Từ đó cửa hàng chia ba tầm giá: nhập môn (dưới 300.000đ), phổ biến (300.000đ đến dưới 1 triệu) và sưu tầm (từ 1 triệu).

## Mục tiêu và tiêu chí thành công
1. Người dùng trải bài, tra 78 lá bài và lưu nhật ký được trên máy tính và điện thoại.
2. Khách đặt được hàng; giá và tồn kho luôn đúng.
3. Quản trị xem và xử lý được đơn, thêm sửa được sản phẩm.
4. Dữ liệu khách chỉ người có quyền xem được.
5. Chạy được trên máy phát triển bằng một lệnh, và triển khai được lên VPS 2 vCPU, 2GB RAM.

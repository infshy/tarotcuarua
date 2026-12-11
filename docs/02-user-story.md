# 2. User story

Mức ưu tiên theo MoSCoW: **M** (bắt buộc), **S** (nên có), **C** (có thì tốt), **W** (không làm đợt này).

## Danh sách user story
| Mã | Là | Tôi muốn | Để | Ưu tiên | Tiêu chí chấp nhận | Trạng thái |
|---|---|---|---|---|---|---|
| US-01 | người dùng | chọn kiểu trải bài và rút bài | có thông điệp để suy ngẫm | M | 4 kiểu trải; mỗi lá có ý nghĩa xuôi hoặc ngược theo vị trí | Xong |
| US-02 | người dùng | rút một lá mỗi ngày | có thói quen chiêm nghiệm | S | Mỗi ngày một lá, rút rồi thì nhắc quay lại hôm sau | Xong |
| US-03 | người mới | tra cứu thư viện lá bài và bài kiến thức | hiểu ý nghĩa từng lá | S | Đủ 78 lá; tìm theo tên, từ khóa; lọc theo nhóm, chủ đề | Xong |
| US-04 | người dùng | lưu lần trải bài vào nhật ký | xem lại và ghi cảm nhận | C | Lưu, tìm, lọc, sửa ghi chú, xóa; khách mới thấy nhật ký trống | Xong |
| US-05 | người mua | xem các bộ bài đang bán, lọc theo giá | chọn bộ hợp túi tiền | M | Giá tăng dần; 3 tầm giá; ghi rõ hàng mẫu và hết hàng | Xong |
| US-06 | người mua | xem chi tiết một bộ bài | quyết định có mua không | M | Ảnh, mô tả, giá, còn hay hết; hết hàng thì không thêm được | Xong |
| US-07 | người mua | thêm vào giỏ và đổi số lượng | mua nhiều bộ một lần | M | Tối đa 10 mỗi bộ; tải lại trang vẫn còn | Xong |
| US-08 | người mua | đặt hàng không cần tài khoản | mua nhanh | M | Cần họ tên, số điện thoại đúng dạng, địa chỉ; nhận mã đơn | Xong |
| US-09 | người mua | đăng ký và đăng nhập | lưu đơn vào tài khoản | S | Email không trùng; mật khẩu từ 6 ký tự | Xong |
| US-10 | khách có tài khoản | xem lại đơn của mình | theo dõi trạng thái | S | Chỉ thấy đơn của mình | Xong |
| US-11 | quản trị | đăng nhập ở cùng hộp đăng nhập | vào trang quản trị nhanh | M | Đăng nhập xong tự chuyển sang trang quản trị; khách không vào được | Xong |
| US-12 | quản trị | xem và xử lý đơn | giao hàng đúng | M | Mới → Đã xác nhận → Hoàn tất; hủy thì trả hàng về kho | Xong |
| US-13 | quản trị | thêm, sửa, ẩn sản phẩm và tải ảnh | cập nhật cửa hàng | M | Không trùng đường dẫn; chỉ nhận ảnh JPG, PNG, WEBP | Xong |
| US-14 | người mua | thanh toán trên web | không phải trả khi nhận | W | | Để sau |
| US-15 | người mua | xem phí và theo dõi vận chuyển | biết khi nào nhận hàng | W | | Không làm |

## Luồng sử dụng chính
**Luồng 1 – Trải bài:** chọn kiểu trải → tĩnh tâm, nhập câu hỏi (không bắt buộc) → xáo và chọn lá → xem luận giải → lưu vào nhật ký.

**Luồng 2 – Mua hàng:** Cửa hàng → chi tiết bộ bài → thêm vào giỏ → nhập thông tin → đặt hàng → nhận mã đơn → (nếu đã đăng nhập) xem ở "Đơn của tôi".

**Luồng 3 – Xử lý đơn:** quản trị đăng nhập → trang quản trị → xác nhận đơn → liên hệ khách → hoàn tất hoặc hủy.

![Luồng đặt hàng](images/so-do-dat-hang.png)

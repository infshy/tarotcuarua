-- Sản phẩm MẪU để dựng giao diện. Giá tham khảo thị trường, không phải giá bán thật.
-- File này chạy lại mỗi khi nội dung thay đổi, nên chỉ xóa đúng các sản phẩm mẫu của nó:
-- sản phẩm bạn tự thêm, hoặc sản phẩm mẫu đã bỏ nhãn "Hàng mẫu", được giữ nguyên.
DELETE FROM products WHERE is_sample = TRUE AND slug IN (
    'rider-waite-smith-ban-in-viet', 'rider-waite-mini', 'rider-waite-tieu-chuan',
    'oswald-wirth-tarot', 'visconti-sforza-tarot',
    'modern-witch-tarot', 'wild-unknown-tarot');

INSERT INTO products (slug, name, description, price, stock, image_url, is_sample)
SELECT * FROM (VALUES
    ('rider-waite-smith-ban-in-viet', 'Rider Waite Smith (bản in trong nước)',
     'Bộ 78 lá với hình ảnh kinh điển, dễ học. Phù hợp cho người mới bắt đầu.', 190000, 10, '/products/rws-fool.jpg', TRUE),
    ('rider-waite-mini', 'Rider-Waite Tarot bản Mini',
     'Phiên bản nhỏ gọn của bộ bài kinh điển, tiện mang theo bên mình.', 450000, 5, '/products/rws-sun.jpg', TRUE),
    ('rider-waite-tieu-chuan', 'Rider-Waite Tarot bản tiêu chuẩn',
     'Bộ bài được nhiều người đọc Tarot dùng làm nền tảng.', 650000, 5, '/products/rws-star.jpg', TRUE),
    ('oswald-wirth-tarot', 'Oswald Wirth Tarot',
     'Bộ 22 lá ẩn chính do Oswald Wirth vẽ năm 1889, giàu biểu tượng, hợp để nghiên cứu.', 850000, 3, '/products/wirth-magician.jpg', TRUE),
    ('visconti-sforza-tarot', 'Visconti-Sforza Tarot',
     'Phỏng theo bộ bài vẽ tay thế kỷ 15 ở Milan, một trong những bộ Tarot cổ nhất còn lại.', 1300000, 0, '/products/visconti-emperor.jpg', TRUE)
) AS s (slug, name, description, price, stock, image_url, is_sample)
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = s.slug);

package vn.turtletarot.shop.product;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.DynamicUpdate;

/** Một sản phẩm trong cửa hàng. Giá tính bằng đồng (số nguyên) để không bị sai số. */
@Entity
@Table(name = "products")
// Chỉ ghi những cột thật sự thay đổi: sửa mô tả không ghi đè tồn kho mà đơn hàng vừa trừ
@DynamicUpdate
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private long price;

    @Column(nullable = false)
    private int stock;

    @Column(name = "image_url")
    private String imageUrl;

    /** Sản phẩm mẫu để dựng giao diện, chưa phải hàng thật. */
    @Column(name = "is_sample", nullable = false)
    private boolean sample;

    @Column(nullable = false)
    private boolean active;

    protected Product() {
        // JPA cần constructor rỗng
    }

    /** Sản phẩm mới. Slug đặt một lần, không đổi vì đơn hàng cũ dựa vào nó để trả tồn kho. */
    Product(String slug) {
        this.slug = slug;
    }

    /** Cập nhật từ trang quản trị. stock = null nghĩa là giữ nguyên tồn kho. */
    void update(ProductForm form) {
        this.name = form.name().strip();
        this.description = form.description().strip();
        this.price = form.price();
        if (form.stock() != null) {
            this.stock = form.stock();
        }
        this.imageUrl = form.imageUrl() == null || form.imageUrl().isBlank() ? null : form.imageUrl();
        this.sample = form.sample();
        this.active = form.active();
    }

    public Long getId() { return id; }
    public boolean isActive() { return active; }

    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public long getPrice() { return price; }
    public int getStock() { return stock; }
    public String getImageUrl() { return imageUrl; }
    public boolean isSample() { return sample; }
}

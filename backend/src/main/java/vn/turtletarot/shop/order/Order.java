package vn.turtletarot.shop.order;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import vn.turtletarot.shop.customer.Customer;

/** Một đơn hàng. Tên bảng là "orders" vì "order" là từ khóa của SQL. */
@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Mã đơn khách nhìn thấy, ví dụ TT7K2M9QXD. */
    @Column(nullable = false, unique = true)
    private String code;

    @Column(name = "customer_name", nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String address;

    private String note;

    @Column(nullable = false)
    private long total;

    /** NEW: đơn mới, chờ shop gọi xác nhận. */
    @Column(nullable = false)
    private String status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    /** Tài khoản đã đặt đơn; null nếu khách đặt mà không đăng nhập. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer account;

    // Lưu Order thì các OrderItem cũng được lưu theo (cascade)
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "order_id", nullable = false)
    private List<OrderItem> items = new ArrayList<>();

    protected Order() {
        // JPA cần constructor rỗng
    }

    Order(String code, String customerName, String phone, String address, String note) {
        this.code = code;
        this.customerName = customerName;
        this.phone = phone;
        this.address = address;
        this.note = note;
        this.status = "NEW";
        this.createdAt = Instant.now();
    }

    /** Thêm một dòng hàng và cộng luôn vào tổng tiền. */
    void addItem(OrderItem item) {
        items.add(item);
        total += item.getUnitPrice() * item.getQuantity();
    }

    void assignTo(Customer account) {
        this.account = account;
    }

    public Customer getAccount() { return account; }
    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getCustomerName() { return customerName; }
    public String getPhone() { return phone; }
    public String getAddress() { return address; }
    public String getNote() { return note; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public long getTotal() { return total; }
    public List<OrderItem> getItems() { return items; }
}

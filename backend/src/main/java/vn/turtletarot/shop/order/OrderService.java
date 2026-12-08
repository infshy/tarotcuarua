package vn.turtletarot.shop.order;

import java.security.SecureRandom;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.turtletarot.shop.customer.CustomerRepository;
import vn.turtletarot.shop.product.Product;
import vn.turtletarot.shop.product.ProductRepository;

/** Nghiệp vụ đặt hàng. */
@Service
public class OrderService {

    // Bỏ các ký tự dễ đọc nhầm (0/O, 1/I) để khách đọc mã qua điện thoại
    private static final String CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final int MAX_PER_PRODUCT = 10;

    private final ProductRepository products;
    private final OrderRepository orders;
    private final CustomerRepository customers;
    private final SecureRandom random = new SecureRandom();

    public OrderService(ProductRepository products, OrderRepository orders, CustomerRepository customers) {
        this.products = products;
        this.orders = orders;
        this.customers = customers;
    }

    /**
     * @Transactional: tất cả cùng thành công hoặc cùng hủy. Món thứ hai hết hàng thì
     * tồn kho đã trừ của món thứ nhất cũng được trả lại.
     *
     * @param login tên đăng nhập của người đặt, null nếu không đăng nhập
     */
    @Transactional
    public Order place(OrderRequest request, String login) {
        // Gộp các dòng trùng sản phẩm. TreeMap giữ thứ tự cố định để hai đơn không khóa chéo nhau
        Map<String, Integer> quantities = new TreeMap<>();
        request.items().forEach(line -> quantities.merge(line.slug(), line.quantity(), Integer::sum));

        String note = request.note() == null || request.note().isBlank() ? null : request.note().strip();
        Order order = new Order(newCode(), request.customerName().strip(), request.phone(),
                request.address().strip(), note);

        quantities.forEach((slug, quantity) -> {
            if (quantity > MAX_PER_PRODUCT) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Mỗi bộ bài chỉ đặt tối đa " + MAX_PER_PRODUCT + " cái");
            }
            Product product = products.findBySlugAndActiveTrue(slug)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                            "Có sản phẩm trong giỏ không còn bán"));
            if (products.takeStock(slug, quantity) == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "\"" + product.getName() + "\" không còn đủ số lượng bạn chọn");
            }
            order.addItem(new OrderItem(slug, product.getName(), product.getPrice(), quantity));
        });

        // Tài khoản lấy từ phiên đăng nhập, không nhận từ dữ liệu khách gửi lên.
        // Gắn sau vòng lặp vì takeStock xóa bộ nhớ đệm của JPA
        if (login != null) {
            customers.findByEmail(login).ifPresent(order::assignTo);
        }

        return orders.save(order);
    }

    private String newCode() {
        StringBuilder code = new StringBuilder("TT");
        for (int i = 0; i < 8; i++) {
            code.append(CODE_ALPHABET.charAt(random.nextInt(CODE_ALPHABET.length())));
        }
        return code.toString();
    }
}

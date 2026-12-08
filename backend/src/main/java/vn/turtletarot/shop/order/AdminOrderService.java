package vn.turtletarot.shop.order;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.turtletarot.shop.product.ProductRepository;

/** Xem và xử lý đơn hàng. */
@Service
public class AdminOrderService {

    private final OrderRepository orders;
    private final ProductRepository products;

    public AdminOrderService(OrderRepository orders, ProductRepository products) {
        this.orders = orders;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<AdminOrder> latest() {
        return orders.findTop200ByOrderByCreatedAtDesc().stream().map(AdminOrder::from).toList();
    }

    @Transactional
    public void changeStatus(Long id, OrderStatus next) {
        Order order = orders.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn"));
        OrderStatus current = OrderStatus.valueOf(order.getStatus());
        // Đọc sẵn các dòng hàng trước khi chạy câu update (update sẽ xóa bộ nhớ đệm của JPA)
        List<OrderItem> items = List.copyOf(order.getItems());

        if (!current.canChangeTo(next) || orders.changeStatus(id, current.name(), next.name()) == 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn đã đổi trạng thái, hãy tải lại danh sách");
        }
        if (next == OrderStatus.CANCELLED) {
            items.forEach(item -> products.addStock(item.getProductSlug(), item.getQuantity()));
        }
    }
}

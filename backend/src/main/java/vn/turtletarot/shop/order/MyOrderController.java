package vn.turtletarot.shop.order;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Khách xem lại đơn của chính mình. Chỉ tài khoản khách gọi được (xem SecurityConfig). */
@RestController
public class MyOrderController {

    public record MyOrder(String code, String status, Instant createdAt, long total, String address,
            List<OrderResponse.Line> items) {

        static MyOrder from(Order o) {
            return new MyOrder(o.getCode(), o.getStatus(), o.getCreatedAt(), o.getTotal(), o.getAddress(),
                    OrderResponse.from(o).items());
        }
    }

    private final OrderRepository orders;

    public MyOrderController(OrderRepository orders) {
        this.orders = orders;
    }

    @GetMapping("/api/account/orders")
    @Transactional(readOnly = true)
    public List<MyOrder> mine(Principal principal) {
        // Lọc theo tài khoản đang đăng nhập, không nhận email hay id từ đường dẫn
        return orders.findTop100ByAccountEmailOrderByCreatedAtDesc(principal.getName())
                .stream().map(MyOrder::from).toList();
    }
}

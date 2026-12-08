package vn.turtletarot.shop.order;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * API đặt hàng, ai cũng gọi được. Xem đơn thì phải đăng nhập:
 * khách xem ở MyOrderController, quản trị xem ở AdminOrderController.
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    /** POST /api/orders. Trả 201 khi thành công, 400 dữ liệu sai, 409 hết hàng. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@Valid @RequestBody OrderRequest request, Authentication authentication) {
        String login = authentication == null ? null : authentication.getName();
        return OrderResponse.from(orderService.place(request, login));
    }
}

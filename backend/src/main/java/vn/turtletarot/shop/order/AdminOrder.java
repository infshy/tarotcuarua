package vn.turtletarot.shop.order;

import java.time.Instant;
import java.util.List;

/** Đơn hàng đầy đủ (có thông tin khách), chỉ trả cho quản trị viên. */
public record AdminOrder(Long id, String code, String customerName, String phone, String address, String note,
        long total, String status, Instant createdAt, String accountEmail, List<OrderResponse.Line> items) {

    static AdminOrder from(Order o) {
        String accountEmail = o.getAccount() == null ? null : o.getAccount().getEmail();
        return new AdminOrder(o.getId(), o.getCode(), o.getCustomerName(), o.getPhone(), o.getAddress(), o.getNote(),
                o.getTotal(), o.getStatus(), o.getCreatedAt(), accountEmail, OrderResponse.from(o).items());
    }
}

package vn.turtletarot.shop.order;

import java.util.List;

/** Trả về sau khi đặt thành công. Không gửi lại thông tin cá nhân của khách. */
public record OrderResponse(String code, long total, List<Line> items) {

    public record Line(String name, long unitPrice, int quantity) {
    }

    static OrderResponse from(Order order) {
        return new OrderResponse(order.getCode(), order.getTotal(), order.getItems().stream()
                .map(i -> new Line(i.getProductName(), i.getUnitPrice(), i.getQuantity()))
                .toList());
    }
}

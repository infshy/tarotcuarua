package vn.turtletarot.shop.order;

import java.util.Set;

/** Vòng đời đơn: NEW -> CONFIRMED -> DONE; hủy được khi chưa DONE. */
public enum OrderStatus {
    NEW, CONFIRMED, DONE, CANCELLED;

    boolean canChangeTo(OrderStatus next) {
        return switch (this) {
            case NEW -> Set.of(CONFIRMED, CANCELLED).contains(next);
            case CONFIRMED -> Set.of(DONE, CANCELLED).contains(next);
            case DONE, CANCELLED -> false;
        };
    }
}

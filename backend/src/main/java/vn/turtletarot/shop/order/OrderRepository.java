package vn.turtletarot.shop.order;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Lưu và đọc đơn hàng. Các hàm save, findById... đã có sẵn từ JpaRepository. */
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findTop200ByOrderByCreatedAtDesc();

    List<Order> findTop100ByAccountEmailOrderByCreatedAtDesc(String email);

    /** Đổi trạng thái chỉ khi trạng thái hiện tại đúng như đã đọc: bấm hủy hai lần không trả kho hai lần. */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Order o set o.status = :next where o.id = :id and o.status = :current")
    int changeStatus(@Param("id") Long id, @Param("current") String current, @Param("next") String next);
}

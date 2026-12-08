package vn.turtletarot.shop.product;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Truy vấn bảng products. Không cần viết SQL: Spring Data đọc TÊN HÀM rồi tự sinh câu truy vấn.
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

    /** Sản phẩm đang bán (active = true), giá thấp xếp trước. */
    List<Product> findByActiveTrueOrderByPriceAsc();

    /** Tìm theo slug (phần chữ trên đường dẫn). Optional rỗng nghĩa là không có. */
    Optional<Product> findBySlugAndActiveTrue(String slug);

    /**
     * Trừ tồn kho bằng MỘT câu lệnh có điều kiện "còn đủ hàng". Hai khách mua cùng lúc món cuối
     * thì chỉ một người trừ được. Trả về số dòng đã sửa: 0 nghĩa là không đủ hàng.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Product p set p.stock = p.stock - :quantity "
            + "where p.slug = :slug and p.active = true and p.stock >= :quantity")
    int takeStock(@Param("slug") String slug, @Param("quantity") int quantity);

    /** Trả hàng về kho khi đơn bị hủy. */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Product p set p.stock = p.stock + :quantity where p.slug = :slug")
    int addStock(@Param("slug") String slug, @Param("quantity") int quantity);

    boolean existsBySlug(String slug);

    List<Product> findAllByOrderByIdDesc();
}

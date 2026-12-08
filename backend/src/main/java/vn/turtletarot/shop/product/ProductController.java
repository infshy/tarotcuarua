package vn.turtletarot.shop.product;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * API sản phẩm. @RestController: giá trị trả về của mỗi hàm được tự đổi thành JSON.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository products;

    // Spring tự truyền repository vào qua constructor (dependency injection)
    public ProductController(ProductRepository products) {
        this.products = products;
    }

    /** GET /api/products */
    @GetMapping
    public List<ProductResponse> list() {
        return products.findByActiveTrueOrderByPriceAsc().stream().map(ProductResponse::from).toList();
    }

    /** GET /api/products/{slug}, trả 404 nếu không tìm thấy. */
    @GetMapping("/{slug}")
    public ProductResponse detail(@PathVariable String slug) {
        return products.findBySlugAndActiveTrue(slug)
                .map(ProductResponse::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm"));
    }
}

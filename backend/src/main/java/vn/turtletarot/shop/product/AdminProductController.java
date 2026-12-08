package vn.turtletarot.shop.product;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Quản lý sản phẩm. Không có xóa: bỏ chọn "đang bán" để ẩn, đơn cũ vẫn tra được. */
@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    /** Khác ProductResponse ở chỗ quản trị được thấy id, số tồn kho và cả hàng đang ẩn. */
    public record AdminProduct(Long id, String slug, String name, String description, long price, int stock,
            String imageUrl, boolean sample, boolean active) {

        static AdminProduct from(Product p) {
            return new AdminProduct(p.getId(), p.getSlug(), p.getName(), p.getDescription(), p.getPrice(),
                    p.getStock(), p.getImageUrl(), p.isSample(), p.isActive());
        }
    }

    private final ProductRepository products;

    public AdminProductController(ProductRepository products) {
        this.products = products;
    }

    @GetMapping
    public List<AdminProduct> list() {
        return products.findAllByOrderByIdDesc().stream().map(AdminProduct::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminProduct create(@Valid @RequestBody ProductForm form) {
        if (form.slug() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu đường dẫn (slug)");
        }
        if (products.existsBySlug(form.slug())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đường dẫn này đã có sản phẩm khác dùng");
        }
        Product product = new Product(form.slug());
        product.update(form);
        return AdminProduct.from(products.save(product));
    }

    @PutMapping("/{id}")
    @Transactional
    public AdminProduct update(@PathVariable Long id, @Valid @RequestBody ProductForm form) {
        Product product = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm"));
        product.update(form); // trong @Transactional nên tự lưu khi hàm kết thúc
        return AdminProduct.from(product);
    }
}

package vn.turtletarot.shop.product;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Dữ liệu form thêm/sửa sản phẩm ở trang quản trị. */
public record ProductForm(
        @Size(max = 120) @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$") String slug,
        @NotBlank @Size(max = 200) String name,
        @NotBlank @Size(max = 2000) String description,
        @Min(1000) @Max(1_000_000_000) long price,
        @Min(0) @Max(100_000) Integer stock,
        // Chỉ nhận ảnh nằm trên chính web này, không nhận link ngoài
        @Size(max = 500) @Pattern(regexp = "^$|^/(products|api/images)/[A-Za-z0-9._-]+$") String imageUrl,
        boolean sample,
        boolean active) {
}

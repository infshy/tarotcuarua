package vn.turtletarot.shop.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Dữ liệu trình duyệt gửi lên khi đặt hàng. Cố ý KHÔNG có giá tiền: giá luôn lấy từ database.
 * Các chú thích @NotBlank, @Size... được kiểm tra tự động nhờ @Valid ở controller.
 */
public record OrderRequest(
        @NotBlank @Size(max = 100) String customerName,
        @NotBlank @Pattern(regexp = "^(0|\\+84)[0-9]{9}$") String phone,
        @NotBlank @Size(max = 500) String address,
        @Size(max = 500) String note,
        @NotEmpty @Size(max = 20) List<@NotNull @Valid Line> items) {

    public record Line(@NotBlank String slug, @Min(1) @Max(10) int quantity) {
    }
}

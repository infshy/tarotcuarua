package vn.turtletarot.shop.product;

/** Dữ liệu trả về cho trình duyệt: chỉ gồm những gì khách được thấy. */
public record ProductResponse(
        String slug,
        String name,
        String description,
        long price,
        boolean inStock,
        String imageUrl,
        boolean sample) {

    /** Đổi entity trong database thành dữ liệu trả về. Số tồn kho chỉ lộ ra dạng còn/hết hàng. */
    static ProductResponse from(Product p) {
        return new ProductResponse(p.getSlug(), p.getName(), p.getDescription(), p.getPrice(),
                p.getStock() > 0, p.getImageUrl(), p.isSample());
    }
}

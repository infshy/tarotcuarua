package vn.turtletarot.shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Điểm khởi chạy backend. @SpringBootApplication bảo Spring tự quét các class
 * trong package này (controller, repository...) và tự cấu hình theo thư viện đang có.
 */
@SpringBootApplication
public class ShopApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShopApplication.class, args);
    }
}

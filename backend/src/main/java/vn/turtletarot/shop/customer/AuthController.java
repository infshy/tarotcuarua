package vn.turtletarot.shop.customer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Đăng ký tài khoản khách và thông tin tài khoản đang đăng nhập.
 * Đăng nhập, đăng xuất do Spring Security xử lý (xem SecurityConfig).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record RegisterRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Email @Size(max = 200) String email,
            @NotNull @Size(min = 6, max = 72) String password) {
    }

    /** admin = true là tài khoản quản trị (không có email). */
    public record AccountResponse(String name, String email, boolean admin) {

        static AccountResponse from(Customer c) {
            return new AccountResponse(c.getName(), c.getEmail(), false);
        }
    }

    private final CustomerRepository customers;
    private final PasswordEncoder encoder;

    public AuthController(CustomerRepository customers, PasswordEncoder encoder) {
        this.customers = customers;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse register(@Valid @RequestBody RegisterRequest request) {
        // BCrypt chỉ nhận tối đa 72 byte; chữ có dấu chiếm nhiều hơn 1 byte
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu quá dài");
        }
        // Không phân biệt hoa thường để một email không đăng ký được hai lần
        String email = request.email().toLowerCase(Locale.ROOT);
        if (customers.existsByEmail(email)) {
            throw emailTaken();
        }
        try {
            return AccountResponse.from(customers.saveAndFlush(
                    new Customer(email, request.name().trim(), encoder.encode(request.password()))));
        } catch (DataIntegrityViolationException e) {
            throw emailTaken(); // hai người đăng ký cùng email gần như cùng lúc
        }
    }

    /** Trả 204 khi chưa đăng nhập, để mỗi lần mở trang không sinh lỗi trên trình duyệt. */
    @GetMapping("/me")
    public ResponseEntity<AccountResponse> me(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.noContent().build();
        }
        if (authentication.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()))) {
            return ResponseEntity.ok(new AccountResponse(authentication.getName(), null, true));
        }
        return customers.findByEmail(authentication.getName())
                .map(c -> ResponseEntity.ok(AccountResponse.from(c)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    private static ResponseStatusException emailTaken() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Email này đã đăng ký rồi");
    }
}

package vn.turtletarot.shop.security;

import java.security.Principal;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Giao diện gọi API này để biết mình đã đăng nhập chưa (401 là chưa). */
@RestController
public class AdminSessionController {

    @GetMapping("/api/admin/me")
    public Map<String, String> me(Principal principal) {
        return Map.of("username", principal.getName());
    }
}

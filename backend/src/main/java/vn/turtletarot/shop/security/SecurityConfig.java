package vn.turtletarot.shop.security;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import vn.turtletarot.shop.customer.CustomerRepository;

/**
 * Phân quyền: /api/admin/** chỉ quản trị viên, /api/account/** chỉ khách đã đăng nhập,
 * còn lại ai cũng gọi được. Đăng nhập bằng session (cookie), có chống CSRF.
 */
@Configuration
public class SecurityConfig {

    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/account/**").hasRole("CUSTOMER")
                .anyRequest().permitAll())
            // CSRF: server đặt cookie XSRF-TOKEN, giao diện gửi lại trong header X-XSRF-TOKEN.
            // Đặt hàng được miễn vì khách vãng lai cũng đặt được; trang lạ không mượn được tài khoản
            // để đặt do cookie phiên là SameSite=Strict
            .csrf(csrf -> csrf.spa().ignoringRequestMatchers("/api/orders"))
            // Khách và quản trị đăng nhập chung một chỗ; quyền hạn phân biệt bằng vai trò
            .formLogin(form -> form
                .loginProcessingUrl("/api/auth/login")
                .successHandler((request, response, authentication) -> response.setStatus(204))
                .failureHandler((request, response, error) -> response.setStatus(401)))
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
            // Đây là API: chưa đăng nhập thì trả 401 chứ không chuyển sang trang đăng nhập HTML
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .requestCache(cache -> cache.disable());
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Một tài khoản quản trị duy nhất lấy từ cấu hình, còn lại là khách đã đăng ký trong database.
     * Mật khẩu chỉ giữ ở dạng đã băm.
     */
    @Bean
    UserDetailsService users(PasswordEncoder encoder, CustomerRepository customers,
            @Value("${shop.admin.username}") String username,
            @Value("${shop.admin.password}") String password) {
        if (password.isBlank()) {
            byte[] bytes = new byte[12];
            new SecureRandom().nextBytes(bytes);
            password = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
            log.warn("Chưa đặt mật khẩu quản trị. Mật khẩu tạm lần chạy này: {} (tài khoản: {})", password, username);
        }
        String adminHash = encoder.encode(password);
        return login -> {
            if (login.equals(username)) {
                return User.withUsername(username).password(adminHash).roles("ADMIN").build();
            }
            return customers.findByEmail(login.trim().toLowerCase(Locale.ROOT))
                    .map(c -> User.withUsername(c.getEmail()).password(c.getPasswordHash()).roles("CUSTOMER").build())
                    .orElseThrow(() -> new UsernameNotFoundException("Không có tài khoản này"));
        };
    }
}

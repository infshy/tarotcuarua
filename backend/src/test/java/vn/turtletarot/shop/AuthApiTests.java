package vn.turtletarot.shop;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthApiTests {

    @Autowired
    private MockMvc mvc;

    private ResultActions register(String email, String password) throws Exception {
        String body = """
                {"name":"Khách Thử","email":"%s","password":"%s"}
                """.formatted(email, password);
        return mvc.perform(post("/api/auth/register").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void registersThenLogsInAsCustomerWithoutAdminRights() throws Exception {
        register("Khach@Example.com", "mat-khau-1").andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("khach@example.com"));

        MockHttpSession session = (MockHttpSession) mvc.perform(post("/api/auth/login").with(csrf())
                .param("username", "KHACH@example.com").param("password", "mat-khau-1"))
                .andExpect(status().isNoContent())
                .andReturn().getRequest().getSession();

        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Khách Thử"));
        mvc.perform(get("/api/admin/orders").session(session)).andExpect(status().isForbidden());
    }

    @Test
    void rejectsDuplicateEmailAndBadInput() throws Exception {
        register("khach@example.com", "mat-khau-1").andExpect(status().isCreated());
        register("KHACH@example.com", "mat-khau-2").andExpect(status().isConflict());
        register("khong-phai-email", "mat-khau-1").andExpect(status().isBadRequest());
        register("ngan@example.com", "12345").andExpect(status().isBadRequest());
        register("dai@example.com", "ấ".repeat(40)).andExpect(status().isBadRequest());
    }

    private MockHttpSession signUp(String email) throws Exception {
        register(email, "mat-khau-1").andExpect(status().isCreated());
        return (MockHttpSession) mvc.perform(post("/api/auth/login").with(csrf())
                .param("username", email).param("password", "mat-khau-1"))
                .andReturn().getRequest().getSession();
    }

    @Test
    void customersSeeOnlyTheirOwnOrders() throws Exception {
        MockHttpSession first = signUp("a@example.com");
        MockHttpSession second = signUp("b@example.com");
        String order = """
                {"customerName":"Khách Thử","phone":"0900000000","address":"1 Đường Thử",
                 "items":[{"slug":"rider-waite-mini","quantity":1}]}
                """;
        mvc.perform(post("/api/orders").session(first).contentType(MediaType.APPLICATION_JSON).content(order))
                .andExpect(status().isCreated());
        // Đơn không đăng nhập không thuộc về ai
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/account/orders").session(first))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].items[0].quantity").value(1));
        mvc.perform(get("/api/account/orders").session(second))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/account/orders")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/orders").with(user("admin").roles("ADMIN")))
                .andExpect(jsonPath("$[?(@.accountEmail=='a@example.com')].code").isNotEmpty());
    }

    @Test
    void meTellsAdminApartFromCustomer() throws Exception {
        mvc.perform(get("/api/auth/me").with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.admin").value(true));
        mvc.perform(get("/api/auth/me").session(signUp("khach@example.com")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.admin").value(false));
    }

    @Test
    void anonymousVisitorHasNoAccount() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isNoContent());
    }
}

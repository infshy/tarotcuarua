package vn.turtletarot.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;
import vn.turtletarot.shop.product.ProductRepository;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional // mỗi test xong thì hoàn tác, không ảnh hưởng test khác
class AdminApiTests {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ProductRepository products;

    private static final RequestPostProcessor ADMIN = user("admin").roles("ADMIN");

    private static String productJson(String stock, String imageUrl) {
        return """
                {"slug":"bo-thu","name":"Bộ thử","description":"Mô tả","price":200000,"stock":%s,
                 "imageUrl":"%s","sample":false,"active":true}
                """.formatted(stock, imageUrl);
    }

    @Test
    void blocksAnonymousVisitors() throws Exception {
        mvc.perform(get("/api/admin/orders")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/products")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/products").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(productJson("1", ""))).andExpect(status().isUnauthorized());
    }

    @Test
    void logsInOnlyWithTheRightPassword() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).param("username", "admin").param("password", "sai-mat-khau"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").with(csrf()).param("username", "admin").param("password", "test-password-123"))
                .andExpect(status().isNoContent());
    }

    @Test
    void requiresCsrfTokenForChanges() throws Exception {
        mvc.perform(post("/api/admin/products").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content(productJson("1", ""))).andExpect(status().isForbidden());
    }

    @Test
    void createsAndUpdatesProductWithoutTouchingStock() throws Exception {
        String created = mvc.perform(post("/api/admin/products").with(ADMIN).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(productJson("7", "")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(created, "$.id");

        mvc.perform(post("/api/admin/products").with(ADMIN).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(productJson("1", "")))
                .andExpect(status().isConflict());
        mvc.perform(put("/api/admin/products/" + id).with(ADMIN).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(productJson("null", "")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(7));
        mvc.perform(put("/api/admin/products/" + id).with(ADMIN).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(productJson("7", "https://example.com/a.jpg")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void cancellingAnOrderRestocksExactlyOnce() throws Exception {
        int before = stockOf("rider-waite-mini");
        String body = """
                {"customerName":"Khách Thử","phone":"0900000000","address":"1 Đường Thử",
                 "items":[{"slug":"rider-waite-mini","quantity":2}]}
                """;
        String code = JsonPath.read(mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(), "$.code");
        assertEquals(before - 2, stockOf("rider-waite-mini"));

        String list = mvc.perform(get("/api/admin/orders").with(ADMIN)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        List<Integer> ids = JsonPath.read(list, "$[?(@.code=='" + code + "')].id");
        String statusUrl = "/api/admin/orders/" + ids.get(0) + "/status";
        String cancel = "{\"status\":\"CANCELLED\"}";

        mvc.perform(put(statusUrl).with(ADMIN).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(cancel))
                .andExpect(status().isNoContent());
        mvc.perform(put(statusUrl).with(ADMIN).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(cancel))
                .andExpect(status().isConflict());
        assertEquals(before, stockOf("rider-waite-mini"));
    }

    @Test
    void acceptsRealImagesOnly() throws Exception {
        mvc.perform(multipart("/api/admin/images")
                .file(new MockMultipartFile("file", "a.png", "image/png", "<html>".getBytes()))
                .with(ADMIN).with(csrf()))
                .andExpect(status().isBadRequest());

        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10};
        String url = JsonPath.read(mvc.perform(multipart("/api/admin/images")
                .file(new MockMultipartFile("file", "../../evil.exe", "image/png", png))
                .with(ADMIN).with(csrf()))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(), "$.url");
        mvc.perform(get(url)).andExpect(status().isOk()).andExpect(content().bytes(png));
    }

    private int stockOf(String slug) {
        return products.findBySlugAndActiveTrue(slug).orElseThrow().getStock();
    }
}

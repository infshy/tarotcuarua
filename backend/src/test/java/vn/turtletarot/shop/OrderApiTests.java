package vn.turtletarot.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import vn.turtletarot.shop.order.OrderRepository;
import vn.turtletarot.shop.product.ProductRepository;

@SpringBootTest
@AutoConfigureMockMvc
class OrderApiTests {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ProductRepository products;
    @Autowired
    private OrderRepository orders;

    private ResultActions order(String phone, String items) throws Exception {
        String body = """
                {"customerName":"Khách Thử","phone":"%s","address":"1 Đường Thử","items":[%s]}
                """.formatted(phone, items);
        return mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private int stockOf(String slug) {
        return products.findBySlugAndActiveTrue(slug).orElseThrow().getStock();
    }

    @Test
    void computesTotalOnServerAndTakesStock() throws Exception {
        int before = stockOf("rider-waite-mini");
        // Giá 1 đồng trình duyệt gửi kèm phải bị bỏ qua; hai dòng trùng được gộp lại
        order("0900000000", """
                {"slug":"rider-waite-mini","quantity":1,"price":1},{"slug":"rider-waite-mini","quantity":1}""")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(900000))
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.phone").doesNotExist());
        assertEquals(before - 2, stockOf("rider-waite-mini"));
    }

    @Test
    void rollsBackEverythingWhenOneItemIsOutOfStock() throws Exception {
        int before = stockOf("rider-waite-smith-ban-in-viet");
        long ordersBefore = orders.count();
        order("0900000000", """
                {"slug":"rider-waite-smith-ban-in-viet","quantity":1},{"slug":"visconti-sforza-tarot","quantity":1}""")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("\"Visconti-Sforza Tarot\" không còn đủ số lượng bạn chọn"));
        assertEquals(before, stockOf("rider-waite-smith-ban-in-viet"));
        assertEquals(ordersBefore, orders.count());
    }

    @Test
    void rejectsBadInput() throws Exception {
        order("12345", "{\"slug\":\"rider-waite-mini\",\"quantity\":1}").andExpect(status().isBadRequest());
        order("0900000000", "{\"slug\":\"rider-waite-mini\",\"quantity\":0}").andExpect(status().isBadRequest());
        order("0900000000", "").andExpect(status().isBadRequest());
        order("0900000000", "null").andExpect(status().isBadRequest());
    }
}

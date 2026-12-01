package com.tradewatch.backend.controllers;

import com.tradewatch.backend.models.OrderWithStatus;
import com.tradewatch.backend.services.HistoryService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(HistoryController.class)
class HistoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @SuppressWarnings("removal")
    @MockBean
    private HistoryService historyService;

    @Test
    @WithMockUser
    void getOrdersWithStatusByClientId_success() throws Exception {
        String clientId = "123";
        OrderWithStatus order = new OrderWithStatus();
        order.setOrderId("ORD001");
        order.setInstrumentId("INST001");
        order.setQuantity(10.0);
        order.setTargetPrice(100.0);
        order.setDirection("BUY");
        order.setClientId(clientId);
        order.setStatus("COMPLETED");
        List<OrderWithStatus> orders = List.of(order);

        when(historyService.getOrdersWithStatusByClientId(clientId)).thenReturn(orders);

        mockMvc.perform(get("/api/history/orders/{clientId}", clientId)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().json("[{\"orderId\":\"ORD001\",\"instrumentId\":\"INST001\",\"quantity\":10.0,\"targetPrice\":100.0,\"direction\":\"BUY\",\"clientId\":\"123\",\"status\":\"COMPLETED\"}]"));
    }

    @Test
    @WithMockUser
    void getOrdersWithStatusByClientId_noOrders() throws Exception {
        String clientId = "123";

        when(historyService.getOrdersWithStatusByClientId(clientId)).thenReturn(Collections.emptyList());

        mockMvc.perform(get("/api/history/orders/{clientId}", clientId)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    @WithMockUser
    void getOrdersWithStatusByClientId_invalidClientId() throws Exception {
        String clientId = "invalid";

        when(historyService.getOrdersWithStatusByClientId(clientId)).thenThrow(new IllegalArgumentException("Invalid clientId"));

        mockMvc.perform(get("/api/history/orders/{clientId}", clientId)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }
}

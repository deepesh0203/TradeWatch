package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.HistoryMapper;
import com.tradewatch.backend.models.OrderWithStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class HistoryServiceTest {

    @InjectMocks
    private HistoryService historyService;

    @Mock
    private HistoryMapper mockMapper;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testGetOrdersWithStatusByClientId_Success() {
        String clientId = "client1";
        OrderWithStatus order = new OrderWithStatus();
        order.setOrderId("ORD001");
        order.setInstrumentId("INST001");
        order.setQuantity(10.0);
        order.setTargetPrice(100.0);
        order.setDirection("BUY");
        order.setClientId(clientId);
        order.setStatus("COMPLETED");
        when(mockMapper.findOrdersWithStatusByClientId(clientId)).thenReturn(List.of(order));

        List<OrderWithStatus> result = historyService.getOrdersWithStatusByClientId(clientId);
        assertEquals(1, result.size());
        assertEquals("ORD001", result.get(0).getOrderId());
        assertEquals("COMPLETED", result.get(0).getStatus());
    }

    @Test
    void testGetOrdersWithStatusByClientId_NoOrders() {
        String clientId = "client1";
        when(mockMapper.findOrdersWithStatusByClientId(clientId)).thenReturn(Collections.emptyList());

        List<OrderWithStatus> result = historyService.getOrdersWithStatusByClientId(clientId);
        assertTrue(result.isEmpty());
    }

    @Test
    void testGetOrdersWithStatusByClientId_InvalidClientId() {
        String clientId = "invalid";
        when(mockMapper.findOrdersWithStatusByClientId(clientId)).thenThrow(new IllegalArgumentException("Invalid clientId"));

        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            historyService.getOrdersWithStatusByClientId(clientId);
        });

        assertEquals("Invalid clientId", exception.getMessage());
    }

    @Test
    void testGetOrdersWithStatusByClientId_NullClientId() {
        when(mockMapper.findOrdersWithStatusByClientId(null)).thenReturn(Collections.emptyList());

        List<OrderWithStatus> result = historyService.getOrdersWithStatusByClientId(null);
        assertTrue(result.isEmpty());
        verify(mockMapper).findOrdersWithStatusByClientId(null);
    }

    @Test
    void testHistoryServiceConstructor() {
        assertNotNull(new HistoryService());
    }
}
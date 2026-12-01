package com.tradewatch.backend.controllers;

import com.tradewatch.backend.dtos.HoldingDTO;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.services.PortfolioService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PortfolioControllerTest {

    private PortfolioService mockService;
    private PortfolioController controller;

    @BeforeEach
    void setUp() {
        mockService = mock(PortfolioService.class);
        controller = new PortfolioController(mockService);
    }

    @Test
    void testGetSummary_ReturnsUser() {
        AppUser user = new AppUser();
        user.setClientId("CL001");
        user.setBalance(BigDecimal.valueOf(1000));

        when(mockService.computeAndUpdatePortfolio("CL001")).thenReturn(user);

        AppUser result = controller.getSummary("CL001");

        assertNotNull(result);
        assertEquals("CL001", result.getClientId());
        assertEquals(BigDecimal.valueOf(1000), result.getBalance());
        verify(mockService, times(1)).computeAndUpdatePortfolio("CL001");
    }

    @Test
    void testGetSummary_NullServiceResponse() {
        when(mockService.computeAndUpdatePortfolio("CL002")).thenReturn(null);

        AppUser result = controller.getSummary("CL002");

        assertNull(result);
        verify(mockService).computeAndUpdatePortfolio("CL002");
    }

    @Test
    void testGetHoldings_ReturnsList() {
        HoldingDTO holding1 = new HoldingDTO();
        holding1.setInstrumentId("AAPL");
        holding1.setInstrumentDescription("Apple Inc");
        holding1.setQuantity(BigDecimal.valueOf(10));

        HoldingDTO holding2 = new HoldingDTO();
        holding2.setInstrumentId("GOOGL");
        holding2.setInstrumentDescription("Alphabet Inc");
        holding2.setQuantity(BigDecimal.valueOf(5));

        List<HoldingDTO> holdings = Arrays.asList(holding1, holding2);

        when(mockService.getHoldingsWithDescription("CL003")).thenReturn(holdings);

        List<HoldingDTO> result = controller.getHoldings("CL003");

        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("AAPL", result.get(0).getInstrumentId());
        assertEquals("GOOGL", result.get(1).getInstrumentId());
        verify(mockService, times(1)).getHoldingsWithDescription("CL003");
    }

    @Test
    void testGetHoldings_EmptyList() {
        when(mockService.getHoldingsWithDescription("CL004")).thenReturn(Collections.emptyList());

        List<HoldingDTO> result = controller.getHoldings("CL004");

        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(mockService).getHoldingsWithDescription("CL004");
    }

    @Test
    void testGetHoldings_ServiceThrowsException() {
        when(mockService.getHoldingsWithDescription("CL005")).thenThrow(new RuntimeException("Service error"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> controller.getHoldings("CL005"));
        assertEquals("Service error", ex.getMessage());
        verify(mockService).getHoldingsWithDescription("CL005");
    }

    @Test
    void testGetSummary_ServiceThrowsException() {
        when(mockService.computeAndUpdatePortfolio("CL006")).thenThrow(new RuntimeException("Service fail"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> controller.getSummary("CL006"));
        assertEquals("Service fail", ex.getMessage());
        verify(mockService).computeAndUpdatePortfolio("CL006");
    }
}

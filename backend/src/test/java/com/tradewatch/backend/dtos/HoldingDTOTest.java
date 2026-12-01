package com.tradewatch.backend.dtos;

import org.junit.jupiter.api.Test;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class HoldingDTOTest {

    @Test
    void testGettersAndSetters() {
        HoldingDTO dto = new HoldingDTO();
        dto.setInstrumentId("AAPL");
        dto.setInstrumentDescription("Apple Inc.");
        dto.setQuantity(BigDecimal.TEN);

        assertEquals("AAPL", dto.getInstrumentId());
        assertEquals("Apple Inc.", dto.getInstrumentDescription());
        assertEquals(BigDecimal.TEN, dto.getQuantity());
    }
}

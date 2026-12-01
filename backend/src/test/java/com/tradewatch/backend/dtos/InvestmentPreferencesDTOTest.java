package com.tradewatch.backend.dtos;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class InvestmentPreferencesDTOTest {

    @Test
    void testNoArgsConstructorAndSetters() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO();
        dto.setClientId("CL1");
        dto.setInvestmentPurpose("Retirement");
        dto.setRiskTolerance("AVERAGE");
        dto.setIncomeCategory("60,001 - 80,000");
        dto.setInvestmentLength("5-7 years");
        dto.setAcceptedTerms("YES");

        assertEquals("CL1", dto.getClientId());
        assertEquals("Retirement", dto.getInvestmentPurpose());
        assertEquals("AVERAGE", dto.getRiskTolerance());
        assertEquals("60,001 - 80,000", dto.getIncomeCategory());
        assertEquals("5-7 years", dto.getInvestmentLength());
        assertEquals("YES", dto.getAcceptedTerms());
    }

    @Test
    void testAllArgsConstructor() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO(
                "CL1", "Wealth", "CONSERVATIVE", "20,001 - 40,000", "7-10 years", "NO"
        );

        assertEquals("CL1", dto.getClientId());
        assertEquals("Wealth", dto.getInvestmentPurpose());
        assertEquals("CONSERVATIVE", dto.getRiskTolerance());
        assertEquals("20,001 - 40,000", dto.getIncomeCategory());
        assertEquals("7-10 years", dto.getInvestmentLength());
        assertEquals("NO", dto.getAcceptedTerms());
    }

    @Test
    void testEqualsAndHashCode() {
        InvestmentPreferencesDTO dto1 = new InvestmentPreferencesDTO("CL1", "Wealth", "AVERAGE", "40,001 - 60,000", "0-5 years", "YES");
        InvestmentPreferencesDTO dto2 = new InvestmentPreferencesDTO("CL1", "Wealth", "AVERAGE", "40,001 - 60,000", "0-5 years", "YES");

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    void testToStringNotNull() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL2", "Growth", "AGGRESSIVE", "150,000+", "10-15 years", "YES");
        assertNotNull(dto.toString());
    }
}

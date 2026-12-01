package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.InvestmentPreferencesDTO;
import com.tradewatch.backend.mappers.ClientPreferenceMapper;
import com.tradewatch.backend.models.InvestmentPreferences;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ClientPreferenceServiceTest {

    private ClientPreferenceMapper mapper;
    private ClientPreferenceService service;

    @BeforeEach
    void setup() {
        mapper = mock(ClientPreferenceMapper.class);
        service = new ClientPreferenceService(mapper);
    }

    @Test
    void testGetPreferencesFound() {
        InvestmentPreferences entity = new InvestmentPreferences();
        entity.setClientId("CL1");
        when(mapper.findByClientId("CL1")).thenReturn(Optional.of(entity));

        Optional<InvestmentPreferencesDTO> result = service.getPreferences("CL1");

        assertTrue(result.isPresent());
        assertEquals("CL1", result.get().getClientId());
        verify(mapper).findByClientId("CL1");
    }

    @Test
    void testGetPreferencesNotFound() {
        when(mapper.findByClientId("CL2")).thenReturn(Optional.empty());

        Optional<InvestmentPreferencesDTO> result = service.getPreferences("CL2");

        assertFalse(result.isPresent());
    }

    @Test
    void testSaveOrUpdateInsertValid() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL1", "Growth", "AVERAGE", "40,001 - 60,000", "5-7 years", "YES");
        when(mapper.findByClientId("CL1")).thenReturn(Optional.empty());

        InvestmentPreferencesDTO result = service.saveOrUpdate(dto);

        assertEquals("CL1", result.getClientId());
        verify(mapper).insert(any());
    }

    @Test
    void testSaveOrUpdateUpdateExisting() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL1", "Wealth", "CONSERVATIVE", "20,001 - 40,000", "0-5 years", "YES");
        when(mapper.findByClientId("CL1")).thenReturn(Optional.of(new InvestmentPreferences()));

        InvestmentPreferencesDTO result = service.saveOrUpdate(dto);

        assertEquals("CL1", result.getClientId());
        verify(mapper).update(any());
    }

    @Test
    void testValidatePreferenceInvalidTerms() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL1", "Growth", "AVERAGE", "40,001 - 60,000", "5-7 years", "MAYBE");

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> service.validatePreference(dto));
        assertEquals("Invalid acceptedTerms", ex.getMessage());
    }

    @Test
    void testValidatePreferenceInvalidRisk() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL1", "Growth", "INVALID", "40,001 - 60,000", "5-7 years", "YES");

        assertThrows(IllegalArgumentException.class,
                () -> service.validatePreference(dto));
    }

    @Test
    void testValidatePreferenceInvalidIncome() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL1", "Growth", "AVERAGE", "INVALID", "5-7 years", "YES");

        assertThrows(IllegalArgumentException.class,
                () -> service.validatePreference(dto));
    }

    @Test
    void testValidatePreferenceInvalidLength() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO("CL1", "Growth", "AVERAGE", "40,001 - 60,000", "50 years", "YES");

        assertThrows(IllegalArgumentException.class,
                () -> service.validatePreference(dto));
    }
}

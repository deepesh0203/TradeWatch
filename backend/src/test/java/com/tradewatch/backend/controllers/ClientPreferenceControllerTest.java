package com.tradewatch.backend.controllers;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.dtos.InvestmentPreferencesDTO;
import com.tradewatch.backend.services.ClientActivityService;
import com.tradewatch.backend.services.ClientPreferenceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ClientPreferenceControllerTest {

    private ClientPreferenceService prefService;
    private ClientActivityService activityService;
    private ClientPreferenceController controller;

    @BeforeEach
    void setUp() {
        prefService = mock(ClientPreferenceService.class);
        activityService = mock(ClientActivityService.class);
        controller = new ClientPreferenceController(prefService, activityService);
    }

    // ---------- Tests for getPreferences ----------
    @Test
    void testGetPreferences_Found() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO();
        dto.setClientId("CL1");
        dto.setAcceptedTerms("YES");

        when(prefService.getPreferences("CL1")).thenReturn(Optional.of(dto));

        Optional<InvestmentPreferencesDTO> result = controller.getPreferences("CL1");

        assertTrue(result.isPresent());
        assertEquals("CL1", result.get().getClientId());
    }

    @Test
    void testGetPreferences_NotFound() {
        when(prefService.getPreferences("CL2")).thenReturn(Optional.empty());

        Optional<InvestmentPreferencesDTO> result = controller.getPreferences("CL2");

        assertTrue(result.isEmpty());
    }

    // ---------- Tests for savePreference ----------
    @Test
    void testSavePreference_NewInsert() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO();
        dto.setClientId("CL1");
        dto.setAcceptedTerms("YES");
        dto.setRiskTolerance("AVERAGE");
        dto.setIncomeCategory("20,001 - 40,000");
        dto.setInvestmentLength("5-7 years");

        when(prefService.getPreferences("CL1")).thenReturn(Optional.empty());
        when(prefService.saveOrUpdate(dto)).thenReturn(dto);

        InvestmentPreferencesDTO result = controller.savePreference(dto);

        assertEquals("CL1", result.getClientId());

        // verify activity logging
        ArgumentCaptor<ClientActivityDto> captor = ArgumentCaptor.forClass(ClientActivityDto.class);
        verify(activityService).logActivity(captor.capture());
        assertEquals("INITIAL_PREFERENCES", captor.getValue().getActivity());
    }

    @Test
    void testSavePreference_Update() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO();
        dto.setClientId("CL1");
        dto.setAcceptedTerms("YES");
        dto.setRiskTolerance("AVERAGE");
        dto.setIncomeCategory("20,001 - 40,000");
        dto.setInvestmentLength("5-7 years");

        when(prefService.getPreferences("CL1")).thenReturn(Optional.of(dto));
        when(prefService.saveOrUpdate(dto)).thenReturn(dto);

        InvestmentPreferencesDTO result = controller.savePreference(dto);

        assertEquals("CL1", result.getClientId());

        // verify update activity logged
        ArgumentCaptor<ClientActivityDto> captor = ArgumentCaptor.forClass(ClientActivityDto.class);
        verify(activityService).logActivity(captor.capture());
        assertEquals("UPDATE_PREFERENCES", captor.getValue().getActivity());
    }

    @Test
    void testSavePreference_InvalidPreferenceThrows() {
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO();
        dto.setClientId("CL1");
        dto.setAcceptedTerms("INVALID"); // not allowed

        // Simulate service throwing validation exception
        when(prefService.getPreferences("CL1")).thenReturn(Optional.empty());
        when(prefService.saveOrUpdate(dto)).thenThrow(new IllegalArgumentException("Invalid acceptedTerms"));

        Exception ex = assertThrows(IllegalArgumentException.class,
                () -> controller.savePreference(dto));

        assertEquals("Invalid acceptedTerms", ex.getMessage());
    }
}

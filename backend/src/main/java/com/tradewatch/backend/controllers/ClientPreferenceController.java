package com.tradewatch.backend.controllers;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.dtos.InvestmentPreferencesDTO;
import com.tradewatch.backend.services.ClientActivityService;
import com.tradewatch.backend.services.ClientPreferenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * REST controller for client investment preferences.
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:4200}")
@RequiredArgsConstructor
@Slf4j
public class ClientPreferenceController {

    private final ClientPreferenceService service;
    private final ClientActivityService clientActivityService;

    /**
     * Fetch client preferences.
     */
    @GetMapping("/preferences/{clientId}")
    public Optional<InvestmentPreferencesDTO> getPreferences(@PathVariable String clientId) {
        return service.getPreferences(clientId);
    }

    /**
     * Save or update client preferences.
     * Determines initial save vs update without adding extra service method.
     */
    @PostMapping("/preferences")
    public InvestmentPreferencesDTO savePreference(@RequestBody InvestmentPreferencesDTO preference) {
        log.info("Saving investment preferences: {}", preference);

        // Check if existing preferences exist
        Optional<InvestmentPreferencesDTO> existingPreferences = service.getPreferences(preference.getClientId());
        boolean isUpdate = existingPreferences.isPresent();

        // Save or update
        InvestmentPreferencesDTO saved = service.saveOrUpdate(preference);

        // Log activity
        ClientActivityDto activityDto = new ClientActivityDto();
        activityDto.setClientId(preference.getClientId());
        if (isUpdate) {
            activityDto.setActivity("UPDATE_PREFERENCES");
            activityDto.setDescription("User updated investment preferences.");
        } else {
            activityDto.setActivity("INITIAL_PREFERENCES");
            activityDto.setDescription("User saved initial investment preferences.");
        }
        clientActivityService.logActivity(activityDto);

        return saved;
    }
}

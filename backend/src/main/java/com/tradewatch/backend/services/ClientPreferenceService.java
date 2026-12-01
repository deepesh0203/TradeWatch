package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.InvestmentPreferencesDTO;
import com.tradewatch.backend.mappers.ClientPreferenceMapper;
import com.tradewatch.backend.mappers.InvestmentPreferencesMapper;
import com.tradewatch.backend.models.InvestmentPreferences;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Service for handling client investment preferences.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ClientPreferenceService {

    private final ClientPreferenceMapper mapper;

    public Optional<InvestmentPreferencesDTO> getPreferences(String clientId) {
        log.info("Fetching preferences for clientId: {}", clientId);
        return mapper.findByClientId(clientId)
                     .map(InvestmentPreferencesMapper::toDto);
    }

    public InvestmentPreferencesDTO saveOrUpdate(InvestmentPreferencesDTO dto) {
        InvestmentPreferences entity = InvestmentPreferencesMapper.toEntity(dto);

        Optional<InvestmentPreferences> existing = mapper.findByClientId(dto.getClientId());
        if (existing.isPresent()) {
            log.info("Updating existing preferences for clientId: {}", dto.getClientId());
            mapper.update(entity);
        } else {
            log.info("Inserting new preferences for clientId: {}", dto.getClientId());
            validatePreference(dto);
            mapper.insert(entity);
        }
        return dto;
    }

    public void validatePreference(InvestmentPreferencesDTO pref) {
        List<String> allowedTerms = List.of("YES", "NO");
        List<String> allowedRisk = List.of("CONSERVATIVE", "BELOW AVERAGE", "AVERAGE", "ABOVE AVERAGE", "AGGRESSIVE");
        List<String> allowedIncome = List.of(
                "0 - 20,000", "20,001 - 40,000", "40,001 - 60,000",
                "60,001 - 80,000", "80,001 - 100,000",
                "100,001 - 150,000", "150,000+");
        List<String> allowedLength = List.of("0-5 years", "5-7 years", "7-10 years", "10-15 years");

        if (!allowedTerms.contains(pref.getAcceptedTerms())) {
            throw new IllegalArgumentException("Invalid acceptedTerms");
        }
        if (!allowedRisk.contains(pref.getRiskTolerance())) {
            throw new IllegalArgumentException("Invalid riskTolerance");
        }
        if (!allowedIncome.contains(pref.getIncomeCategory())) {
            throw new IllegalArgumentException("Invalid incomeCategory");
        }
        if (!allowedLength.contains(pref.getInvestmentLength())) {
            throw new IllegalArgumentException("Invalid investmentLength");
        }
    }
}

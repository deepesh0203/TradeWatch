package com.tradewatch.backend.mappers;

import org.springframework.aot.generate.Generated;

import com.tradewatch.backend.dtos.InvestmentPreferencesDTO;
import com.tradewatch.backend.models.InvestmentPreferences;

/**
 * Manual mapper between entity and DTO.
 */
@Generated
public class InvestmentPreferencesMapper {

    // Private constructor to prevent instantiation
    private InvestmentPreferencesMapper() {}

    public static InvestmentPreferencesDTO toDto(InvestmentPreferences entity) {
        if (entity == null) return null;
        InvestmentPreferencesDTO dto = new InvestmentPreferencesDTO();
        dto.setClientId(entity.getClientId());
        dto.setInvestmentPurpose(entity.getInvestmentPurpose());
        dto.setRiskTolerance(entity.getRiskTolerance());
        dto.setIncomeCategory(entity.getIncomeCategory());
        dto.setInvestmentLength(entity.getInvestmentLength());
        dto.setAcceptedTerms(entity.getAcceptedTerms());
        return dto;
    }

    public static InvestmentPreferences toEntity(InvestmentPreferencesDTO dto) {
        if (dto == null) return null;
        InvestmentPreferences entity = new InvestmentPreferences();
        entity.setClientId(dto.getClientId());
        entity.setInvestmentPurpose(dto.getInvestmentPurpose());
        entity.setRiskTolerance(dto.getRiskTolerance());
        entity.setIncomeCategory(dto.getIncomeCategory());
        entity.setInvestmentLength(dto.getInvestmentLength());
        entity.setAcceptedTerms(dto.getAcceptedTerms());
        return entity;
    }
}

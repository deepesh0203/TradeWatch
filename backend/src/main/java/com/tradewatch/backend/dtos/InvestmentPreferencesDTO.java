package com.tradewatch.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvestmentPreferencesDTO {
    private String clientId;
    private String investmentPurpose;
    private String riskTolerance;
    private String incomeCategory;
    private String investmentLength;
    private String acceptedTerms;
}

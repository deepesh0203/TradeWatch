package com.tradewatch.backend.models;

import org.springframework.aot.generate.Generated;

@Generated
public class InvestmentPreferences {
    private String clientId;
    private String investmentPurpose;
    private String riskTolerance;
    private String incomeCategory;
    private String investmentLength;
    private String acceptedTerms;

    // Default constructor required for frameworks like Spring and Jackson
    public InvestmentPreferences() {
        // No initialization required as fields are set via setters or reflection
    }
    // Getters and setters
    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }

    public String getInvestmentPurpose() { return investmentPurpose; }
    public void setInvestmentPurpose(String investmentPurpose) { this.investmentPurpose = investmentPurpose; }

    public String getRiskTolerance() { return riskTolerance; }
    public void setRiskTolerance(String riskTolerance) { this.riskTolerance = riskTolerance; }

    public String getIncomeCategory() { return incomeCategory; }
    public void setIncomeCategory(String incomeCategory) { this.incomeCategory = incomeCategory; }

    public String getInvestmentLength() { return investmentLength; }
    public void setInvestmentLength(String investmentLength) { this.investmentLength = investmentLength; }

    public String getAcceptedTerms() { return acceptedTerms; }
    public void setAcceptedTerms(String acceptedTerms) { this.acceptedTerms = acceptedTerms; }
}

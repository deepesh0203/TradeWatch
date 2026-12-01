// src/app/models/investment-preferences.ts
export class InvestmentPreferences {
  clientId!: string;
  investmentPurpose!: string;
  riskTolerance!: string;
  incomeCategory!: string;
  investmentLength!: string;
  acceptedTerms!: 'YES' | 'NO'; // updated

  constructor(
    investmentPurpose: string = '',
    riskTolerance: string = '',
    incomeCategory: string = '',
    investmentLength: string = '',
    acceptedTerms: 'NO' | 'YES' = 'NO'
  ) {
    this.investmentPurpose = investmentPurpose;
    this.riskTolerance = riskTolerance;
    this.incomeCategory = incomeCategory;
    this.investmentLength = investmentLength;
    this.acceptedTerms = acceptedTerms;
  }
}

import { Instruments } from './instruments';

describe('Instruments', () => {
  it('should create an instance', () => {
    expect(new Instruments('INST001','ISIN','US0378331005','EQUITY','Apple Inc. Common Stock',1000,10)).toBeTruthy();
  });
});

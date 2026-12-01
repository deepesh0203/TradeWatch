import { Instrument, Price } from './price';

describe('Price', () => {
  it('should create an instance', () => {
    const instrument = new Instrument("Q123","CUSIP","02079K107","STOCK","Alphabet Inc. Class C Capital Stock",100,1);
    expect(new Price(100,105,"21-AUG-19 10.00.01.042000000 AM GMT",instrument)).toBeTruthy();
  });
});

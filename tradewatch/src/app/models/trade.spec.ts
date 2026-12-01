import { Order } from './order';
import { Trade } from './trade';

describe('Trade', () => {
  it('should create an instance', () => {
    const orders=new Order("Q123",100,60,"B","CL001","O1")
    expect(new Trade("Q123",100,50,"B","CL001",orders,"T1",1000)).toBeTruthy();
  });
});

import { Order } from './order';

describe('Order', () => {
  it('should create an instance', () => {
    expect(new Order("1",100,200,'B',"CL001","1234")).toBeTruthy();
  });
});

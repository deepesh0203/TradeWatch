import { Client, Identification } from './client';

describe('Client', () => {
  it('should create an instance', () => {
    const id = new Identification('Aadhar', '1234-5678-9012');
    expect(new Client('CL001', 'aarav.mehta@example.com', '1990-05-12', 'India', '560001', id)).toBeTruthy();
  });
});

import { User, Identification, Client } from '../models/user'; // adjust path to your file

describe('Interfaces', () => {
  it('should create a valid User object', () => {
    const user: User = {
      email: 'test@example.com',
      password: 'Secret123',
      balance: 1500
    };

    expect(user).toBeTruthy();
    expect(user.email).toBe('test@example.com');
    expect(user.password).toBe('Secret123');
  });

  it('should create a valid Identification object', () => {
    const id: Identification = {
      type: 'Passport',
      value: 'X1234567'
    };

    expect(id).toBeTruthy();
    expect(id.type).toBe('Passport');
    expect(id.value).toBe('X1234567');
  });

  it('should create a valid Client object', () => {
    const client: Client = {
      clientId: 'CL001',
      email: 'client@example.com',
      dateOfBirth: '1990-05-20',
      country: 'USA',
      postalCode: '10001',
      identification: {
        type: 'Driver License',
        value: 'DL12345'
      }
    };

    expect(client).toBeTruthy();
    expect(client.clientId).toBe('CL001');
    expect(client.email).toContain('@');
    expect(client.dateOfBirth).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(client.identification.type).toBe('Driver License');
    expect(client.identification.value).toBe('DL12345');
  });
});

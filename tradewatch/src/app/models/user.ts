export interface User {
  email: string;
  password: string;
  balance: number; // User's wallet balance
}
export interface Identification {
  type: string;
  value: string;
}

export interface Client {
  clientId: string;
  email: string;
  dateOfBirth: string; // ISO format: 'YYYY-MM-DD'
  country: string;
  postalCode: string;
  identification: Identification;
}
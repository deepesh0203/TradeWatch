export class Identification{
    constructor(
        public type: 'SSN' | 'Aadhar',
        public value: string
    ){}
}
export class Client {
    constructor(
    public clientId: string,
    public email: string,
    public dateOfBirth: string,
    public country: 'India' | 'US',
    public postalCode: string,
    public identification: Identification
  ) {}
}

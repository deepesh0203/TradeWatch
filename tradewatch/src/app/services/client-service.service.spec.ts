import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ClientService } from './client-service.service';
import { User } from '../models/user';
import { of } from 'rxjs';
import { DataService } from './data.service';

describe('ClientService', () => {
  let service: ClientService;
  let httpMock: HttpTestingController;
  let dataServiceSpy: jasmine.SpyObj<DataService>;

  const mockUsers: User[] = [
    { email: 'test1@example.com', password: 'pass1', balance: 100 },
    { email: 'test2@example.com', password: 'pass2', balance: 200 }
  ];

  beforeEach(() => {
    const spy = jasmine.createSpyObj('DataService', ['getUserDataByEmail', 'registerClient']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ClientService,
        { provide: DataService, useValue: spy }
      ]
    });

    service = TestBed.inject(ClientService);
    httpMock = TestBed.inject(HttpTestingController);
    dataServiceSpy = TestBed.inject(DataService) as jasmine.SpyObj<DataService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load users from backend and set usersLoaded', () => {
    service.loadUsers().subscribe(users => {
      expect(users).toEqual(mockUsers);
    });

    const req = httpMock.expectOne('http://localhost:3031/spring/users');
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers);

    service.usersLoaded$().subscribe(loaded => {
      expect(loaded).toBeTrue();
    });
  });

  it('should find user by email (case-insensitive)', () => {
    (service as any).users = mockUsers;

    expect(service.findUserByEmail('TEST1@example.com')).toEqual(mockUsers[0]);
    expect(service.findUserByEmail('notfound@example.com')).toBeUndefined();
  });

  it('should validate user credentials correctly', () => {
    (service as any).users = mockUsers;

    expect(service.validateUser('test1@example.com', 'pass1')).toBeTrue();
    expect(service.validateUser('TEST2@example.com', 'pass2')).toBeTrue();
    expect(service.validateUser('test1@example.com', 'wrongpass')).toBeFalse();
    expect(service.validateUser('notfound@example.com', 'pass1')).toBeFalse();
  });

  it('should update and get login status', () => {
    service.updateLoginStatus('user@example.com', true);

    const status = service.getLoginStatusValue();
    expect(status).toEqual({ email: 'user@example.com', isLoggedIn: true });

    service.getLoginStatus().subscribe(s => {
      expect(s).toEqual(status);
    });
  });

  it('should logout correctly and update status after backend call', () => {
    service.updateLoginStatus('user@example.com', true);
    service.logout('123');

    const req = httpMock.expectOne('http://localhost:3031/spring/logout');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ clientId: '123' });
    req.flush('OK'); // simulate backend success

    expect(service.getLoginStatusValue()).toEqual({ email: '', isLoggedIn: false });
  });

  it('should check if email exists', () => {
    service.checkEmailExists('test@example.com').subscribe(users => {
      expect(users).toEqual([mockUsers[0]]);
    });

    const req = httpMock.expectOne('http://localhost:3031/spring/users?email=test%40example.com');
    expect(req.request.method).toBe('GET');
    req.flush([mockUsers[0]]);
  });

  it('should delegate getUserDataByEmail to DataService', () => {
    const fakeData = [{ id: 1, email: 'abc@example.com' }];
    dataServiceSpy.getUserDataByEmail.and.returnValue(of(fakeData));

    service.getUserDataByEmail('abc@example.com').subscribe(data => {
      expect(data).toEqual(fakeData);
    });

    expect(dataServiceSpy.getUserDataByEmail).toHaveBeenCalledWith('abc@example.com');
  });

  it('should delegate register to DataService.registerClient', () => {
    const registrationData = { email: 'new@example.com', password: 'pass123' };
    dataServiceSpy.registerClient.and.returnValue(of({ success: true }));

    service.register(registrationData).subscribe(res => {
      expect(res).toEqual({ success: true });
    });

    expect(dataServiceSpy.registerClient).toHaveBeenCalledWith(registrationData);
  });

  // --- NEW TESTS FOR MISSING METHODS ---

  it('should update user balance via PATCH request', () => {
    service.updateUserBalance('CL001', 500).subscribe(res => {
      expect(res).toEqual({ balance: 500 });
    });

    const req = httpMock.expectOne('http://localhost:3031/spring/users/CL001/balance');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ amount: 500 });
    req.flush({ balance: 500 });
  });

  it('should handle updateUserBalance error', () => {
    service.updateUserBalance('CL001', 500).subscribe({
      next: () => fail('should have failed'),
      error: (err) => expect(err.status).toBe(500)
    });

    const req = httpMock.expectOne('http://localhost:3031/spring/users/CL001/balance');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
  });
  
  it('should handle logout backend error without updating login status', () => {
  spyOn(console, 'error'); // spy on console.error
  service.updateLoginStatus('user@example.com', true);

  service.logout('123');

  const req = httpMock.expectOne('http://localhost:3031/spring/logout');
  expect(req.request.method).toBe('POST');
  req.flush('Error', { status: 500, statusText: 'Server Error' });

  // login status should remain unchanged because logout failed
  expect(service.getLoginStatusValue()).toEqual({ email: 'user@example.com', isLoggedIn: true });
  expect(console.error).toHaveBeenCalledWith('Logout failed via Node middleware', jasmine.anything());
});

  
});

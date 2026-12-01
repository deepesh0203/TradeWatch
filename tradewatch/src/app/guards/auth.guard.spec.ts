import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { authGuard } from './auth.guard';
import { ClientService } from '../services/client-service.service';

describe('authGuard', () => {
  let clientServiceMock: jasmine.SpyObj<ClientService>;
  let routerMock: jasmine.SpyObj<Router>;

  beforeEach(() => {
    clientServiceMock = jasmine.createSpyObj('ClientService', ['getLoginStatusValue']);
    routerMock = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        { provide: ClientService, useValue: clientServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });
  });

  it('should allow navigation if user is logged in', () => {
    clientServiceMock.getLoginStatusValue.and.returnValue({ 
      email: 'test@example.com',
      isLoggedIn: true 
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(result).toBeTrue();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should block navigation and redirect if user is not logged in', () => {
    clientServiceMock.getLoginStatusValue.and.returnValue({ 
      email: '',
      isLoggedIn: false 
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(result).toBeFalse();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });
});

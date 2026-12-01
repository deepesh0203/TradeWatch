import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ClientLoginComponent } from './client-login.component';
import { ClientService } from '../../services/client-service.service';
import { User } from '../../models/user';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ClientLoginComponent', () => {
  let component: ClientLoginComponent;
  let fixture: ComponentFixture<ClientLoginComponent>;
  let mockClientService: any;
  let mockRouter: any;

  const mockUser: User = { email: 'test@example.com', password: 'password123' , balance: 1000};

  beforeEach(async () => {
    mockClientService = {
      loadUsers: jasmine.createSpy().and.returnValue(of([mockUser])),
      dataService: {
        signIn: jasmine.createSpy()
      },
      getUserDataByEmail: jasmine.createSpy().and.returnValue(of([mockUser])),
      updateLoginStatus: jasmine.createSpy()
    };

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatIcon,
        NoopAnimationsModule
      ],
      declarations: [ClientLoginComponent],
      providers: [
        { provide: ClientService, useValue: mockClientService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();
  });

  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(ClientLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should build form in normal mode', () => {
    expect(component.authForm.contains('email')).toBeTrue();
    expect(component.authForm.contains('password')).toBeTrue();
  });

  it('should build form in forgot mode', () => {
    component.forgotMode = true;
    component.buildForm();
    expect(component.authForm.contains('email')).toBeTrue();
    expect(component.authForm.contains('password')).toBeFalse();
  });

  it('should toggle forgot password mode and reset error', () => {
    component.loginError = 'Some error';
    component.toggleForgotPassword();
    expect(component.forgotMode).toBeTrue();
    expect(component.loginError).toBe('');
  });

  it('should navigate to register page', () => {
    component.goToRegistration();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/register']);
  });

  it('should show error if form is invalid', () => {
    component.authForm.setValue({ email: '', password: '' });
    component.onSubmit();
    expect(component.loginError).toBe('');
    expect(mockClientService.dataService.signIn).not.toHaveBeenCalled();
  });

  it('should show error if users are not loaded', () => {
    component.usersLoaded = false;
    component.authForm.setValue({ email: 'a@b.com', password: '123456' });
    component.onSubmit();
    expect(component.loginError).toBe('User data is still loading. Please wait.');
  });

  it('should handle forgot password mode submission', () => {
    spyOn(console, 'log');
    component.forgotMode = true;
    component.usersLoaded = true;
    component.buildForm();
    component.authForm.setValue({ email: 'test@example.com' });
    component.onSubmit();
    expect(console.log).toHaveBeenCalledWith(
      'Send password reset link to',
      'test@example.com'
    );
    expect(component.loginError).toBe('');
  });

  it('should set error if signIn fails', () => {
    component.usersLoaded = true;
    component.authForm.setValue({ email: mockUser.email, password: 'wrongpass' });
    mockClientService.dataService.signIn.and.returnValue(throwError(() => new Error('Invalid credentials')));
    
    component.onSubmit();
    
    expect(component.loginError).toBe('Invalid email or password.');
  });

  it('should succeed on correct login', () => {
    spyOn(console, 'log');
    component.usersLoaded = true;
    component.authForm.setValue({ email: mockUser.email, password: mockUser.password });
    const mockSignInResponse = {
      ...mockUser,
      fmtsClientid: 'some-fmts-client-id',
      token: 'some-token'
    };
    mockClientService.dataService.signIn.and.returnValue(of(mockSignInResponse));

    component.onSubmit();

    expect(component.loginError).toBe('');
    expect(console.log).toHaveBeenCalledWith('Login successful:', mockSignInResponse);
    expect(mockClientService.updateLoginStatus).toHaveBeenCalledWith(mockUser.email.toLowerCase(), true);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('should fail on login if fmts token is not received', () => {
    spyOn(console, 'warn');
    component.usersLoaded = true;
    component.authForm.setValue({ email: mockUser.email, password: mockUser.password });
    const mockSignInResponse = {
      ...mockUser,
      fmtsClientid: 'some-fmts-client-id',
      token: null
    };
    mockClientService.dataService.signIn.and.returnValue(of(mockSignInResponse));

    component.onSubmit();

    expect(component.loginError).toBe('Login failed: Could not retrieve FMTS token.');
    expect(console.warn).toHaveBeenCalledWith('Sign-in failed: FMTS token not received.', mockSignInResponse);
    expect(mockClientService.updateLoginStatus).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('should toggle password visibility', () => {
    component.showPassword = false;
    component.togglePasswordVisibility();
    expect(component.showPassword).toBeTrue();
    component.togglePasswordVisibility();
    expect(component.showPassword).toBeFalse();
  });
});

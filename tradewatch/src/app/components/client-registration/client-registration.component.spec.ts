import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ClientRegistrationComponent } from './client-registration.component';
import { DataService } from '../../services/data.service';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('ClientRegistrationComponent', () => {
  let component: ClientRegistrationComponent;
  let fixture: ComponentFixture<ClientRegistrationComponent>;
  let mockDataService: any;
  let mockRouter: any;

  const fillValidForm = () => {
    const form = component.registrationForm;
    form.get('name')?.setValue('Valid Name');
    form.get('email')?.setValue('valid@test.com');
    form.get('password')?.setValue('Strong1!');
    form.get('confirmPassword')?.setValue('Strong1!');
    form.get('country')?.setValue('IN');
    form.get('identification')?.setValue('123456789012');
    form.get('postalCode')?.setValue('12345');
    form.get('dob')?.setValue('2000-01-01');
  };

  beforeEach(async () => {
    mockDataService = {
      getUserDataByEmail: jasmine.createSpy('getUserDataByEmail').and.returnValue(of([])),
      registerClient: jasmine.createSpy('registerClient').and.returnValue(of([{ email: 'valid@test.com' }, { clientId: 'CL001' }]))
    };

    mockRouter = { navigate: jasmine.createSpy('navigate') };

    await TestBed.configureTestingModule({
      declarations: [ClientRegistrationComponent],
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: DataService, useValue: mockDataService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  describe('Form Initialization & Controls', () => {
    it('should have all required form controls', () => {
      const controls = component.registrationForm.controls;
      ['name', 'email', 'password', 'confirmPassword', 'country', 'identification', 'postalCode', 'dob']
        .forEach(c => expect(controls[c]).toBeTruthy());
    });

    it('should mark name invalid if empty', () => {
      const name = component.registrationForm.get('name');
      name?.setValue('');
      expect(name?.invalid).toBeTrue();
      expect(name?.errors?.['required']).toBeTrue();
    });

    it('should mark name invalid if contains numbers or special chars', () => {
      const name = component.registrationForm.get('name');
      name?.setValue('John123!');
      expect(name?.errors?.['invalidName']).toBeTrue();
    });

    it('should mark name invalid if less than 2 characters', () => {
      const name = component.registrationForm.get('name');
      name?.setValue('a');
      expect(name?.invalid).toBeTrue();
      expect(name?.errors?.['minlength']).toBeTruthy();
    });

    it('should mark email as invalid for incorrect format', () => {
      const email = component.registrationForm.get('email');
      email?.setValue('invalid-email');
      expect(email?.invalid).toBeTrue();
      expect(email?.errors?.['email']).toBeTrue();
    });

    it('should mark postalCode as invalid for incorrect pattern', () => {
      const postalCode = component.registrationForm.get('postalCode');
      postalCode?.setValue('123'); // too short
      expect(postalCode?.invalid).toBeTrue();
      expect(postalCode?.errors?.['pattern']).toBeTruthy();
    });

    it('should mark dob as invalid if under 18', () => {
      const dob = component.registrationForm.get('dob');
      const today = new Date();
      const under18 = new Date(today.getFullYear() - 17, today.getMonth(), today.getDate());
      dob?.setValue(under18.toISOString().substring(0, 10));
      expect(dob?.errors?.['underage']).toBeTrue();
    });

    it('should not have errors for dob if value is null', () => {
      const dob = component.registrationForm.get('dob');
      dob?.setValue(null);
      expect(dob?.errors?.['underage']).toBeFalsy();
    });
  });

  describe('Password Validation', () => {
    it('should detect weak password', () => {
      const password = component.registrationForm.get('password');
      password?.setValue('abc');
      expect(password?.errors?.['weakPassword']).toBeTrue();
    });

    it('should validate password mismatch', () => {
      const form = component.registrationForm;
      form.get('password')?.setValue('Strong1!');
      form.get('confirmPassword')?.setValue('Wrong1!');
      component.passwordMatchValidator(form as any);
      expect(form.get('confirmPassword')?.errors?.['mismatch']).toBeTrue();
    });

    it('should clear mismatch error if passwords match', () => {
      const form = component.registrationForm;
      const confirmControl = form.get('confirmPassword');
      form.get('password')?.setValue('Strong1!');
      confirmControl?.setValue('Strong1!');
      // Set the error first
      confirmControl?.setErrors({ mismatch: true });
      component.passwordMatchValidator(form as any);
      expect(confirmControl?.errors?.['mismatch']).toBeFalsy();
    });

    it('should not set mismatch error if passwords match from the start', () => {
      const form = component.registrationForm;
      form.get('password')?.setValue('Strong1!');
      form.get('confirmPassword')?.setValue('Strong1!');
      component.passwordMatchValidator(form as any);
      expect(form.get('confirmPassword')?.errors).toBeNull();
    });

    it('should preserve other errors when clearing mismatch error', () => {
      const form = component.registrationForm;
      const confirmControl = form.get('confirmPassword');
      form.get('password')?.setValue('Strong1!');
      confirmControl?.setValue('Strong1!');
      confirmControl?.setErrors({ mismatch: true, someOtherError: true });
      component.passwordMatchValidator(form as any);
      expect(confirmControl?.hasError('mismatch')).toBeFalse();
      expect(confirmControl?.hasError('someOtherError')).toBeTrue();
    });
  });

  describe('Identification & Country Validators', () => {
    it('should validate IN identification pattern', () => {
      component.registrationForm.get('country')?.setValue('IN');
      component.onCountryChange();
      const idField = component.registrationForm.get('identification');
      idField?.setValue('123456789012');
      expect(idField?.valid).toBeTrue();
    });

    it('should set US identification validators on country change', () => {
      component.registrationForm.get('country')?.setValue('US');
      component.onCountryChange();
      const idField = component.registrationForm.get('identification');
      idField?.setValue('12345678'); // Invalid
      expect(idField?.invalid).toBeTrue();
      idField?.setValue('123456789'); // Valid
      expect(idField?.valid).toBeTrue();
    });

    it('should set default identification validators for other countries', () => {
      component.registrationForm.get('country')?.setValue('UK');
      component.onCountryChange();
      const idField = component.registrationForm.get('identification');
      idField?.setValue('any-id-is-fine'); // Valid
      expect(idField?.valid).toBeTrue();
    });
  });

  describe('Real-time Email Validation', () => {
    it('should mark emailExists true if email already exists', fakeAsync(() => {
      mockDataService.getUserDataByEmail.and.returnValue(of([{ email: 'test@test.com' }]));
      const emailControl = component.registrationForm.get('email');
      emailControl?.setValue('test@test.com');
      tick(500);
      fixture.detectChanges();
      expect(component.emailExists).toBeTrue();
      expect(emailControl?.errors?.['emailTaken']).toBeTrue();
      flush();
    }));

    it('should not check email if format is invalid', fakeAsync(() => {
      const emailControl = component.registrationForm.get('email');
      emailControl?.setValue('invalid-email');
      tick(500);
      fixture.detectChanges();
      expect(mockDataService.getUserDataByEmail).not.toHaveBeenCalled();
      flush();
    }));

    it('should clear emailTaken error when email is changed to a non-existing one', fakeAsync(() => {
      const emailControl = component.registrationForm.get('email');
      // First, set the error
      mockDataService.getUserDataByEmail.and.returnValue(of([{ email: 'exists@test.com' }]));
      emailControl?.setValue('exists@test.com');
      tick(500);
      expect(emailControl?.hasError('emailTaken')).toBeTrue();

      // Then, change to a non-existing one
      mockDataService.getUserDataByEmail.and.returnValue(of([]));
      emailControl?.setValue('new@test.com');
      tick(500);
      expect(component.emailExists).toBeFalse();
      expect(emailControl?.hasError('emailTaken')).toBeFalsy();
      flush();
    }));
  });

  describe('Form Submission', () => {
    it('should not submit if form invalid', () => {
      spyOn(component.registrationForm, 'markAllAsTouched');
      component.onSubmit();
      expect(mockDataService.registerClient).not.toHaveBeenCalled();
      expect(component.registrationForm.markAllAsTouched).toHaveBeenCalled();
    });

    it('should submit if form valid and email not exists', () => {
      spyOn(window, 'alert');
      spyOn(console, 'log');

      fillValidForm();
      component.emailExists = false;

      component.onSubmit();

      expect(mockDataService.registerClient).toHaveBeenCalledWith(jasmine.objectContaining({ email: 'valid@test.com', country: 'IN' }));
      expect(console.log).toHaveBeenCalledWith('User and Client registered successfully', jasmine.any(Array));
      expect(window.alert).toHaveBeenCalledWith(jasmine.stringMatching(/Registration successful! Your Client ID is: CL001/));
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should alert if email already exists', () => {
      spyOn(window, 'alert');
      fillValidForm();
      component.emailExists = true;
      component.onSubmit();
      expect(window.alert).toHaveBeenCalledWith('This email is already associated with a user.');
    });

    it('should map identificationType to SSN for US user', () => {
      fillValidForm();
      component.registrationForm.get('country')?.setValue('US');
      component.registrationForm.get('identification')?.setValue('123456789');
      component.emailExists = false;
      component.onSubmit();
      expect(mockDataService.registerClient).toHaveBeenCalledWith(jasmine.objectContaining({ identificationType: 'SSN' }));
    });

    it('should map identificationType to Identification Number for other countries', () => {
      fillValidForm();
      component.registrationForm.get('country')?.setValue('UK');
      component.registrationForm.get('identification')?.setValue('ABC-123');
      component.emailExists = false;
      component.onSubmit();
      expect(mockDataService.registerClient).toHaveBeenCalledWith(jasmine.objectContaining({ identificationType: 'Identification Number' }));
    });

    it('should handle registration failure', () => {
      spyOn(window, 'alert');
      spyOn(console, 'error');
      const error = new Error('Registration failed');
      mockDataService.registerClient.and.returnValue(throwError(() => error));

      fillValidForm();
      component.emailExists = false;
      component.onSubmit();

      expect(console.error).toHaveBeenCalledWith('Registration failed', error);
      expect(window.alert).toHaveBeenCalledWith('An error occurred during registration. Please try again.');
    });

    it('should handle non-array response from registerClient', () => {
      spyOn(window, 'alert');
      mockDataService.registerClient.and.returnValue(of({ clientId: 'CL002' }));

      fillValidForm();
      component.emailExists = false;
      component.onSubmit();

      expect(window.alert).toHaveBeenCalledWith(jasmine.stringMatching(/Registration successful! Your Client ID is: CL002/));
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should handle null response from registerClient', () => {
      spyOn(window, 'alert');
      mockDataService.registerClient.and.returnValue(of(null));

      fillValidForm();
      component.emailExists = false;
      component.onSubmit();

      expect(window.alert).toHaveBeenCalledWith(jasmine.stringMatching(/Registration successful! Your Client ID is: undefined/));
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('Custom Validators', () => {
    it('should return weakPassword error for null password', () => {
      const password = component.registrationForm.get('password');
      password?.setValue(null);
      expect(component.strongPasswordValidator(password as any)).toEqual({ weakPassword: true });
    });

    it('should return invalidName error for null name', () => {
      const name = component.registrationForm.get('name');
      name?.setValue(null);
      expect(component.nameValidator(name as any)).toEqual({ invalidName: true });
    });

    it('should validate dob for exactly 18 years old (month greater)', () => {
      const dob = component.registrationForm.get('dob');
      const today = new Date();
      const exactly18 = new Date(today.getFullYear() - 18, today.getMonth() - 1, today.getDate());
      dob?.setValue(exactly18.toISOString().substring(0, 10));
      expect(component.dobValidator(dob as any)).toBeNull();
    });

    it('should validate dob for exactly 18 years old (day greater)', () => {
      const dob = component.registrationForm.get('dob');
      const today = new Date();
      const exactly18 = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
      dob?.setValue(exactly18.toISOString().substring(0, 10));
      expect(component.dobValidator(dob as any)).toBeNull();
    });
  });
});

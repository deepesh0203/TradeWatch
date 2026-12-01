import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-client-registration',
  templateUrl: './client-registration.component.html',
  styleUrls: ['./client-registration.component.css']
})
export class ClientRegistrationComponent implements OnInit {
  registrationForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  emailExists = false; // for real-time email validation

  countries = [
    { code: 'US', name: 'United States' },
    { code: 'IN', name: 'India' },
    { code: 'UK', name: 'United Kingdom' },
    { code: 'CA', name: 'Canada' }
  ];

  constructor(
  private readonly fb: FormBuilder,
  private readonly dataService: DataService,
  private readonly router: Router,
  ) {}

  ngOnInit() {
    this.buildForm();
  this.checkEmailRealTime();
  }

  buildForm() {
    this.registrationForm = this.fb.group({
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          this.nameValidator // <-- Custom validator for name
        ]
      ],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), this.strongPasswordValidator]],
      confirmPassword: ['', [Validators.required]],
      country: ['', Validators.required],
      identification: ['', Validators.required],
      postalCode: ['', [Validators.required, Validators.pattern(/^[0-9A-Za-z]{4,10}$/)]],
      dob: ['', [Validators.required, this.dobValidator]] // <-- Custom validator for dob
    }, { validators: this.passwordMatchValidator });
  }

  // Strong password: at least 1 letter, 1 number, 1 symbol
  strongPasswordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    const pattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\[\]{};':"\\|,.<>/?-]).{8,}$/;
    return pattern.test(value) ? null : { weakPassword: true };
  }

  // Confirm password validator
  passwordMatchValidator(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    const confirmControl = group.get('confirmPassword');

    if (pass !== confirm) {
      confirmControl?.setErrors({ ...confirmControl.errors, mismatch: true });
    } else if (confirmControl?.hasError('mismatch')) {
        const errors = { ...confirmControl.errors };
        delete errors['mismatch'];
        confirmControl.setErrors(Object.keys(errors).length ? errors : null);
      }
    return null;
  }

  // Update identification validators based on country
  onCountryChange() {
    const idField = this.registrationForm.get('identification');
    const countryCode = this.registrationForm.get('country')?.value;

      if (countryCode === 'US') {
        // SSN should accept exactly 9 digits (no dashes)
        idField?.setValidators([Validators.required, Validators.pattern(/^\d{9}$/)]);
    } else if (countryCode === 'IN') {
      idField?.setValidators([Validators.required, Validators.pattern(/^\d{12}$/)]);
    } else {
      idField?.setValidators([Validators.required]);
    }
    idField?.updateValueAndValidity();
  }

  // Real-time email check
  checkEmailRealTime() {
    this.registrationForm.get('email')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap(email => {
          if (!email || this.registrationForm.get('email')?.hasError('email')) {
            return of([]);
          }
          return this.dataService.getUserDataByEmail(email.toLowerCase());
        })
      )
      .subscribe(users => {
        this.emailExists = users.length > 0;
        const emailControl = this.registrationForm.get('email');
        if (this.emailExists) {
          emailControl?.setErrors({ ...emailControl.errors, emailTaken: true });
        } else if (emailControl?.hasError('emailTaken')) {
            const errors = { ...emailControl.errors };
            delete errors['emailTaken'];
            emailControl.setErrors(Object.keys(errors).length ? errors : null);
          }
      });
  }

  // Name must contain only letters and spaces
  nameValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    const pattern = /^[A-Za-z\s]+$/;
    return pattern.test(value) ? null : { invalidName: true };
  }

  // DOB must be at least 18 years ago
  dobValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;
    const dob = new Date(value);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    const d = today.getDate() - dob.getDate();
    if (
      age > 18 ||
      (age === 18 && (m > 0 || (m === 0 && d >= 0)))
    ) {
      return null;
    }
    return { underage: true };
  }

  onSubmit() {
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    if (this.emailExists) {
      alert('This email is already associated with a user.');
      return;
    }

    // Map form values to the backend-expected payload
    const raw = this.registrationForm.value;
    const identificationType = raw.country === 'US' ? 'SSN' : (raw.country === 'IN' ? 'Aadhar' : 'Identification Number');

    const payload = {
      clientId: '',
      name: raw.name,
      email: (raw.email || '').toLowerCase(),
      password: raw.password,
      dateOfBirth: raw.dob,
      country: raw.country,
      postalCode: raw.postalCode,
      identificationType: identificationType,
      identificationValue: raw.identification
    };

    this.dataService.registerClient(payload).subscribe({
      next: (response) => {
        console.log('User and Client registered successfully', response);
        // backend returns [ userStatus, clientStatus ] where clientStatus includes clientId
        const clientStatus = Array.isArray(response) ? response[1] : response;
        const clientId = clientStatus?.clientId;
        alert(`Registration successful! Your Client ID is: ${clientId}. You will now be redirected to the login page.`);
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Registration failed', err);
        alert('An error occurred during registration. Please try again.');
      },
    });
  }
}

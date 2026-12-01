import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClientService } from '../../services/client-service.service';

@Component({
  selector: 'app-client-login',
  templateUrl: './client-login.component.html',
  styleUrls: ['./client-login.component.css']
})
export class ClientLoginComponent implements OnInit {
  authForm!: FormGroup;
  forgotMode = false;
  loginError: string = '';
  usersLoaded = false;
  showPassword = false; 
  isLoggedIn: boolean = false;  

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly clientService: ClientService
  ) {}

  ngOnInit() {
    this.buildForm();
    this.clientService.loadUsers().subscribe(() => {
      this.usersLoaded = true;
    });
  }

  buildForm() {
    if (this.forgotMode) {
      this.authForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]]
      });
    } else {
      this.authForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]]
      });
    }
  }

  toggleForgotPassword() {
    this.forgotMode = !this.forgotMode;
    this.buildForm();
    this.loginError = '';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  goToRegistration() {
    this.router.navigate(['/register']);
  }

  onSubmit() {
    if (this.authForm.invalid) return;
    if (!this.usersLoaded) {
      this.loginError = 'User data is still loading. Please wait.';
      return;
    }

    if (this.forgotMode) {
      console.log('Send password reset link to', this.authForm.value.email);
      this.loginError = '';
    } else {
      const { email, password } = this.authForm.value;
      // Delegate authentication to backend which checks hashed password
      // Using DataService.signIn via ClientService delegation keeps responsibilities separated
      this.clientService.getUserDataByEmail(email).subscribe(); // ensure users cache updated (harmless)
      // call backend sign-in
      this.clientService['dataService'].signIn(email, password).subscribe({
        next: (res) => {
          // successful sign-in returns client info; update login status and navigate
          if (res && res.fmtsClientid && res.token) {
            console.log('Login successful:', res);
            this.isLoggedIn = true;
            this.clientService.updateLoginStatus(email.trim().toLowerCase(), true);
            this.loginError = '';
            this.router.navigate(['/home']);
          } else {
            console.warn('Sign-in failed: FMTS token not received.', res);
            this.loginError = 'Login failed: Could not retrieve FMTS token.';
          }
        },
        error: (err) => {
          console.warn('Sign-in failed', err);
          this.loginError = 'Invalid email or password.';
        }
      });
    }
  }
  
}

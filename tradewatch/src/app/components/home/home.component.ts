import { Component, OnInit } from '@angular/core';
import { Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { PreferenceComponent } from '../preference/preference.component';
import { ProfilePopupComponent } from '../profile-popup/profile-popup.component';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  clientId!: string;
  clientData: any;
  userData: any;
  loginStatus: { email: string; isLoggedIn: boolean } = { email: '', isLoggedIn: false };

  constructor(
    private cs: ClientService,
    private ds: DataService,
    private dialog: MatDialog,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    
    // (Login status restoration now handled globally in AppComponent)
    this.cs.getLoginStatus().subscribe(status => {
      this.loginStatus = status;
      console.log('HomeComponent detected loginStatus change:', this.loginStatus);
      if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
        this.fetchClientData(this.loginStatus.email);
        // Only fetch user data and handle PayPal after login
        this.ds.getUserDataByEmail(this.loginStatus.email).subscribe({
          next: (data) => {
            if (data.length > 0) {
              this.userData = data[0];
              // Check PayPal redirect after user is loaded
              if (isPlatformBrowser(this.platformId)) {
                setTimeout(() => {
                  const params = new URLSearchParams(window.location.search);
                  const paymentId = params.get('paymentId');
                  const PayerID = params.get('PayerID');
                  if (paymentId && PayerID) {
                    // If not already on /home, navigate there and then open popup
                    if (this.router.url !== '/home') {
                      this.router.navigate(['/home'], { queryParams: { paymentId, PayerID } }).then(() => {
                        this.openProfileDialog(paymentId, PayerID);
                      });
                    } else {
                      this.openProfileDialog(paymentId, PayerID);
                    }
                  }
                }, 0);
              }
            }
          },
          error: (error) => {
            console.error('Error fetching user data:', error);
          }
        });
      }
    });
  }

  fetchClientData(email: string): void {
    this.ds.getUserDataByEmail(email).subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.clientData = data[0];
          this.clientId = this.clientData.clientId;
          this.checkPreferences();
        }
      },
      error: (error) => {
        console.error('Error fetching client data:', error);
      }
    });
  }

  fetchUserData(email: string): void {
    this.ds.getUserDataByEmail(email).subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.userData = data[0];
        }
      },
      error: (error) => {
        console.error('Error fetching user data:', error);
      }
    });
  }

  checkPreferences() {
    console.log('Checking preferences for clientId:', this.clientId);
    this.ds.getPreferencesByClientId(this.clientId).subscribe(pref => {
      if (!pref) {
        console.log('No preferences found, opening dialog.');
        this.openPreferencesDialog();
      }
    });
  }

  openPreferencesDialog(): void {
    // Avoid opening a second Preference dialog if one is already open
    if (this.dialog.openDialogs.some(d => d.componentInstance instanceof PreferenceComponent)) {
      return;
    }

    const dialogRef = this.dialog.open(PreferenceComponent, {
    width: '900px',         // wider for fields
    height: '500px',         // let it grow with content
    maxHeight: 'calc(100vh - 60px)', // keep it within viewport
      disableClose: false,
      panelClass: 'custom-preference-dialog',
      data: { clientId: this.clientId }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) console.log('Preferences saved:', result);
    });
  }

  openProfileDialog(paymentId?: string, PayerID?: string): void {
    console.log('Opening profile dialog with PayPal params:', { paymentId, PayerID });
    if (paymentId && PayerID && this.clientId) {
      console.log('Executing PayPal payment for clientId:', this.clientId);
      console.log('PayPal params:', { paymentId, PayerID });
      // Clean PayPal params from URL immediately to prevent repeated execution
      if (isPlatformBrowser(this.platformId)) {
        const url = this.router.url.split('?')[0];
        window.history.replaceState({}, document.title, url);
      }
      // Call executePaypalPayment in DataService, then open dialog with result
      this.ds.executePaypalPayment(paymentId, PayerID, this.clientId).subscribe({
        next: (res: any) => {
          let successMessage = '';
          let errorMessage = '';
          if (res && res.status === 'success') {
            successMessage = 'Balance updated successfully via PayPal!';
            this.userData.balance = res.balance;
          } else {
            errorMessage = res?.error ?? 'Payment failed';
          }
          const dialogRef = this.dialog.open(ProfilePopupComponent, {
            width: '400px',
            data: { userData: this.userData, successMessage, errorMessage }
          });
          dialogRef.afterClosed().subscribe(result => {
            console.log('The profile dialog was closed');
          });
        },
        error: (err) => {
          const dialogRef = this.dialog.open(ProfilePopupComponent, {
            width: '400px',
            data: { userData: this.userData, successMessage: '', errorMessage: 'Error executing payment' }
          });
          dialogRef.afterClosed().subscribe(result => {
          });
        }
      });
    } else {
      // Normal profile dialog
      const dialogRef = this.dialog.open(ProfilePopupComponent, {
        width: '400px',
        data: { userData: this.userData }
      });
      dialogRef.afterClosed().subscribe(result => {
        if (isPlatformBrowser(this.platformId)) {
          const url = this.router.url.split('?')[0];
          window.history.replaceState({}, document.title, url);
        }
      });
    }
  }

  logout(): void {
  if (!this.clientId) {
    console.error('Client ID not found. Cannot logout.');
    return;
  }
  // Call backend logout
  this.cs.logout(this.clientId);

  // Navigate to login page
  this.router.navigate(['/login']);
}

}
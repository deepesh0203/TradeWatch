import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ClientService } from '../../services/client-service.service';
import { User } from '../../models/user';
import { DataService } from '../../services/data.service';
import {  Router } from '@angular/router';

@Component({
  selector: 'app-profile-popup',
  templateUrl: './profile-popup.component.html',
  styleUrls: ['./profile-popup.component.css']
})
export class ProfilePopupComponent implements OnInit {
  userData: any;
  clientId: string = '';
  showRecharge: boolean = false;
  cashAmount: number = 0;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    public dialogRef: MatDialogRef<ProfilePopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { userData: User, successMessage?: string, errorMessage?: string },
    private readonly clientService: ClientService,
    private readonly ds: DataService,
    private readonly router: Router
  ) {
    this.userData = data.userData;
    if (data.successMessage) this.successMessage = data.successMessage;
    if (data.errorMessage) this.errorMessage = data.errorMessage;
  }

  ngOnInit(): void {
    if (this.userData && this.userData.email) {
      this.fetchClientData(this.userData.email);
    }
  }

  fetchClientData(email: string): void {
    this.ds.getUserDataByEmail(email).subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.userData = data[0];
          this.clientId = this.userData.clientId;
        }
      },
      error: (error) => console.error(error)
    });
  }

  toggleRecharge(): void {
    this.showRecharge = !this.showRecharge;
    this.successMessage = '';
    this.errorMessage = '';
  }

  redirect(url: string): void {
    window.location.href = url;
  }

  addBalance(): void {
    if (this.cashAmount <= 0) {
      this.errorMessage = 'Enter valid amount.';
      return;
    }

    this.ds.createPaypalPayment(this.cashAmount).subscribe((res: any) => {
      if (res.approval_url) {
        this.redirect(res.approval_url); // redirect to PayPal
      } else {
        this.errorMessage = 'Failed to initiate payment';
      }
    });
  }

  executePaypalPayment(paymentId: string, PayerID: string): void {
    this.ds.executePaypalPayment(paymentId, PayerID, this.clientId).subscribe({
      next: (res: any) => {
        if (res && res.status === 'success') {
          this.clientService.updateUserBalance(this.clientId, this.cashAmount).subscribe({
            next: (updatedUser: any) => {
              this.userData.balance = updatedUser.balance;
              this.successMessage = 'Balance updated successfully via PayPal!';
              this.cashAmount = 0;
              this.showRecharge = false;
            },
            error: (err) => this.errorMessage = 'Failed to update wallet balance'
          });
        } else {
          this.errorMessage = res?.error ?? 'Payment failed';
        }
      },
      error: (err) => this.errorMessage = 'Error executing payment'
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }
}

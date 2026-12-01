import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProfilePopupComponent } from './profile-popup.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';
import { of, throwError } from 'rxjs';

describe('ProfilePopupComponent', () => {
  let component: ProfilePopupComponent;
  let fixture: ComponentFixture<ProfilePopupComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<ProfilePopupComponent>>;
  let mockClientService: any;
  let mockDataService: any;

  const mockUserData = { name: 'John Doe', email: 'john@example.com', balance: 5000 };
  const mockClientData = [{ clientId: 'CL001', email: 'john@example.com', balance: 5000 }];
  const updatedUser = { clientId: 'CL001', balance: 6000 };

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    mockClientService = {
      updateUserBalance: jasmine.createSpy('updateUserBalance').and.returnValue(of(updatedUser))
    };
    mockDataService = {
      getUserDataByEmail: jasmine.createSpy('getUserDataByEmail').and.returnValue(of(mockClientData)),
      createPaypalPayment: jasmine.createSpy('createPaypalPayment').and.returnValue(of({ approval_url: 'http://paypal.com/approve' })),
      executePaypalPayment: jasmine.createSpy('executePaypalPayment').and.returnValue(of('success'))
    };

    await TestBed.configureTestingModule({
      declarations: [ProfilePopupComponent],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        // Pass a copy to avoid mutation issues
        { provide: MAT_DIALOG_DATA, useValue: { userData: { ...mockUserData } } },
        { provide: ClientService, useValue: mockClientService },
        { provide: DataService, useValue: mockDataService }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfilePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call dialogRef.close() when onClose is called', () => {
    component.onClose();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('should toggle showRecharge and reset messages', () => {
    component.showRecharge = false;
    component.successMessage = 'Success';
    component.errorMessage = 'Error';
    component.toggleRecharge();
    expect(component.showRecharge).toBeTrue();
    expect(component.successMessage).toBe('');
    expect(component.errorMessage).toBe('');
    component.toggleRecharge();
    expect(component.showRecharge).toBeFalse();
  });

  it('should fetch client data on ngOnInit using email', fakeAsync(() => {
    component.ngOnInit();
    tick();
    expect(mockDataService.getUserDataByEmail).toHaveBeenCalledWith('john@example.com');
    expect(component.clientId).toBe('CL001');
  }));

  it('should handle fetchClientData error', fakeAsync(() => {
    spyOn(console, 'error');
    mockDataService.getUserDataByEmail.and.returnValue(throwError(() => new Error('Network error')));
    component.fetchClientData('john@example.com');
    tick();
    expect(console.error).toHaveBeenCalled();
  }));

  it('should set error if cashAmount is invalid', () => {
    component.cashAmount = -5;
    component.addBalance();
    expect(component.errorMessage).toBe('Enter valid amount.');

    component.cashAmount = 0;
    component.addBalance();
    expect(component.errorMessage).toBe('Enter valid amount.');
  });

  it('should redirect to paypal on successful payment creation', () => {
    const redirectSpy = spyOn(component, 'redirect').and.callFake(() => {});
    component.cashAmount = 100;
    component.addBalance();
    expect(mockDataService.createPaypalPayment).toHaveBeenCalledWith(100);
    expect(redirectSpy).toHaveBeenCalledWith('http://paypal.com/approve');
  });

  it('should show error on payment creation failure', () => {
    mockDataService.createPaypalPayment.and.returnValue(of({})); // no approval_url
    component.cashAmount = 100;
    component.addBalance();
    expect(component.errorMessage).toBe('Failed to initiate payment');
  });

  it('should execute payment and update balance on paypal redirect', fakeAsync(() => {
    mockDataService.executePaypalPayment.and.returnValue(of({ status: 'success' }));
    component.clientId = 'CL001';
    component.cashAmount = 100;
    component.executePaypalPayment('paymentId123', 'PayerID456');
    tick();

    expect(mockDataService.executePaypalPayment).toHaveBeenCalledWith('paymentId123', 'PayerID456', 'CL001');
    expect(mockClientService.updateUserBalance).toHaveBeenCalledWith('CL001', 100);
    expect(component.userData.balance).toBe(6000);
    expect(component.successMessage).toBe('Balance updated successfully via PayPal!');
  }));

  it('should not fetch client data on ngOnInit if userData is missing', () => {
    mockDataService.getUserDataByEmail.calls.reset(); // Reset spy
    component.userData = null;
    component.ngOnInit();
    expect(mockDataService.getUserDataByEmail).not.toHaveBeenCalled();
  });

  it('should handle executePaypalPayment failure', fakeAsync(() => {
    mockDataService.executePaypalPayment.and.returnValue(throwError(() => new Error('Payment execution failed')));
    component.executePaypalPayment('paymentId123', 'PayerID456');
    tick();
    expect(component.errorMessage).toBe('Error executing payment');
  }));

  it('should handle updateUserBalance failure', fakeAsync(() => {
    mockDataService.executePaypalPayment.and.returnValue(of({ status: 'success' }));
    mockClientService.updateUserBalance.and.returnValue(throwError(() => new Error('Balance update failed')));
    component.clientId = 'CL001';
    component.cashAmount = 100;
    component.executePaypalPayment('paymentId123', 'PayerID456');
    tick();
    expect(component.errorMessage).toBe('Failed to update wallet balance');
  }));

  it('should handle non-success response from executePaypalPayment', fakeAsync(() => {
    mockDataService.executePaypalPayment.and.returnValue(of('failure'));
    component.executePaypalPayment('paymentId123', 'PayerID456');
    tick();
    expect(component.errorMessage).toBe('Payment failed');
  }));
});

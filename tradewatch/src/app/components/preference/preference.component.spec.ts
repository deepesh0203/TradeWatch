import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { PreferenceComponent } from './preference.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { DataService } from '../../services/data.service';
import { ClientService } from '../../services/client-service.service';
import { InvestmentPreferences } from '../../models/investment-preferences.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('PreferenceComponent', () => {
  let component: PreferenceComponent;
  let fixture: ComponentFixture<PreferenceComponent>;
  let mockDataService: jasmine.SpyObj<DataService>;
  let mockClientService: jasmine.SpyObj<ClientService>;
  let mockSnackBar: jasmine.SpyObj<MatSnackBar>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<PreferenceComponent>>;

  const mockPref: InvestmentPreferences = {
    clientId: '123',
    investmentPurpose: 'Retirement',
    riskTolerance: 'AVERAGE',
    incomeCategory: '40,001 - 60,000',
    investmentLength: '5-7 years',
    acceptedTerms: 'YES'
  };

  beforeEach(async () => {
    mockDataService = jasmine.createSpyObj('DataService', [
      'getPreferencesByClientId',
      'savePreference',
      'getUserDataByEmail'
    ]);
    mockClientService = jasmine.createSpyObj('ClientService', ['getLoginStatus']);
    mockSnackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule,
        MatSelectModule,
        MatCheckboxModule, BrowserAnimationsModule],
      declarations: [PreferenceComponent],
      providers: [
        { provide: DataService, useValue: mockDataService },
        { provide: ClientService, useValue: mockClientService },
        { provide: MatSnackBar, useValue: mockSnackBar },
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PreferenceComponent);
    component = fixture.componentInstance;

    // ✅ Setup default spies to return Observables
    mockClientService.getLoginStatus.and.returnValue(of({ isLoggedIn: true, email: 'test@example.com' }));
    mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123' }]));
    mockDataService.getPreferencesByClientId.and.returnValue(of(mockPref));
    mockDataService.savePreference.and.returnValue(of(mockPref));

    // Initialize component AFTER spies are set
    component.ngOnInit();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with required controls', () => {
    expect(component.form.contains('investmentPurpose')).toBeTrue();
    expect(component.form.contains('riskTolerance')).toBeTrue();
    expect(component.form.contains('incomeCategory')).toBeTrue();
    expect(component.form.contains('lengthOfInvestment')).toBeTrue();
    expect(component.form.contains('acceptedTerms')).toBeTrue();
  });

  it('should load preferences when clientId provided via dialog data', () => {
    component.data = { clientId: '123' };
    mockDataService.getPreferencesByClientId.and.returnValue(of(mockPref));

    component.ngOnInit();
    fixture.detectChanges();

    expect(mockDataService.getPreferencesByClientId).toHaveBeenCalledWith('123');
    expect(component.form.value.investmentPurpose).toEqual('Retirement');
  });

  it('should load clientId from login flow if not passed in dialog data', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ isLoggedIn: true, email: 'test@example.com' }));
    mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '456' }]));
    mockDataService.getPreferencesByClientId.and.returnValue(of(mockPref));

    component.ngOnInit();
    tick();

    expect(mockDataService.getUserDataByEmail).toHaveBeenCalledWith('test@example.com');
    expect(mockDataService.getPreferencesByClientId).toHaveBeenCalledWith('456');
  }));

  it('should patch form when preferences exist', () => {
    mockDataService.getPreferencesByClientId.and.returnValue(of(mockPref));
    component.clientId = '123';

    component.loadPreferences();

    expect(component.form.value.riskTolerance).toEqual('AVERAGE');
    expect(component.initialData).toEqual(mockPref);
  });

  it('should set initialData null when no preferences exist', () => {
    mockDataService.getPreferencesByClientId.and.returnValue(of(null));
    component.clientId = '123';

    component.loadPreferences();

    expect(component.initialData).toBeNull();
  });

  it('should save preference on submit success', () => {
    component.clientId = '123';
    component.form.setValue({
      investmentPurpose: 'Wealth Building',
      riskTolerance: 'CONSERVATIVE',
      incomeCategory: '20,001 - 40,000',
      lengthOfInvestment: '7-10 years',
      acceptedTerms: true
    });

    component.onSubmit();

    expect(mockDataService.savePreference).toHaveBeenCalled();
    expect(mockSnackBar.open).toHaveBeenCalledWith(
      'Preferences saved successfully!',
      'Close',
      jasmine.any(Object)
    );
    expect(mockDialogRef.close).toHaveBeenCalledWith(mockPref);
  });

  it('should not call savePreference if form invalid', () => {
    component.clientId = '123';
    component.form.patchValue({ investmentPurpose: '' }); // invalid
    component.onSubmit();
    expect(mockDataService.savePreference).not.toHaveBeenCalled();
  });

  it('should handle error on submit failure', () => {
    spyOn(console, 'error');
    component.clientId = '123';
    component.form.setValue({
      investmentPurpose: 'Wealth Building',
      riskTolerance: 'CONSERVATIVE',
      incomeCategory: '20,001 - 40,000',
      lengthOfInvestment: '7-10 years',
      acceptedTerms: true
    });
    mockDataService.savePreference.and.returnValue(throwError(() => new Error('Save failed')));

    component.onSubmit();

    expect(console.error).toHaveBeenCalled();
    expect(component.isSubmitDisabled).toBeFalse();
  });

  it('should reset form to initialData on cancel', () => {
    component.initialData = mockPref;
    component.onCancel();

    expect(component.form.value.investmentPurpose).toEqual('Retirement');
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('should reset form to defaults on cancel if no initialData', () => {
  component.initialData = null;
  // Simulate inline mode by clearing dialogRef so onCancel will reset form instead of closing dialog
  (component as any).dialogRef = undefined;
  component.onCancel();

  expect(component.form.value.investmentPurpose).toBe('');
  expect(component.form.value.acceptedTerms).toBeFalse();
  // dialogRef should not be called in inline mode
  expect(mockDialogRef.close).not.toHaveBeenCalled();
  });

  it('should not load preferences if not logged in', fakeAsync(() => {
    mockDataService.getUserDataByEmail.calls.reset();
    mockClientService.getLoginStatus.and.returnValue(of({ isLoggedIn: false, email: '' }));
    component.ngOnInit();
    tick();
    expect(mockDataService.getUserDataByEmail).not.toHaveBeenCalled();
  }));

  it('should not load preferences if user data is not found', fakeAsync(() => {
    mockDataService.getPreferencesByClientId.calls.reset();
    mockDataService.getUserDataByEmail.calls.reset();
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    component.ngOnInit();
    tick();
    expect(mockDataService.getPreferencesByClientId).not.toHaveBeenCalled();
  }));

  it('should not load preferences if clientId is not set', () => {
    mockDataService.getPreferencesByClientId.calls.reset();
    component.clientId = null;
    component.loadPreferences();
    expect(mockDataService.getPreferencesByClientId).not.toHaveBeenCalled();
  });

  it('should close dialog on cancel when dialogRef is present', () => {
    component.onCancel();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });
});

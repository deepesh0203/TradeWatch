import { Component, OnInit, Inject, Optional } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { InvestmentPreferences } from '../../models/investment-preferences.model';
import { PreferenceService } from '../../services/preference.service';

@Component({
  selector: 'app-preference',
  templateUrl: './preference.component.html',
  styleUrls: ['./preference.component.css']
})
export class PreferenceComponent implements OnInit {
  form!: FormGroup;
  initialData: any;
  clientId: any;
  isSubmitDisabled = false;

  riskTolerances = ['CONSERVATIVE', 'BELOW AVERAGE', 'AVERAGE', 'ABOVE AVERAGE', 'AGGRESSIVE'];
  incomeCategories = [
    '0 - 20,000', '20,001 - 40,000', '40,001 - 60,000',
    '60,001 - 80,000', '80,001 - 100,000', '100,001 - 150,000', '150,000+'
  ];
  investmentLengths = ['0-5 years', '5-7 years', '7-10 years', '10-15 years'];

  constructor(
    private readonly fb: FormBuilder,
    private readonly snackBar: MatSnackBar,
    private readonly cs: ClientService,
    private readonly ds: DataService,
    private readonly preferenceService: PreferenceService,
    @Optional() private readonly dialogRef: MatDialogRef<PreferenceComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data: { clientId: string } // when opened from HomeComponent
  ) { }

  ngOnInit() {
    this.form = this.fb.group({
      investmentPurpose: ['', Validators.required],
      riskTolerance: ['', Validators.required],
      incomeCategory: ['', Validators.required],
      lengthOfInvestment: ['', Validators.required],
      acceptedTerms: [false, Validators.requiredTrue]
    });

    this.preferenceService.preferenceUpdated$.subscribe(() => {
      this.loadPreferences();
    });

    if (this.data?.clientId) {
      // Case: Opened from Home Dialog
      this.clientId = this.data.clientId;
      this.loadPreferences();
    } else {
      // Case: Inline tab mode → get clientId from ClientService
      this.cs.getLoginStatus().subscribe(status => {
        if (status.isLoggedIn && status.email) {
          this.ds.getUserDataByEmail(status.email).subscribe(clientData => {
            if (clientData.length > 0) {
              this.clientId = clientData[0].clientId;
              this.loadPreferences();
            }
          });
        }
      });
    }
  }

  loadPreferences() {
    if (!this.clientId) return;

    this.ds.getPreferencesByClientId(this.clientId).subscribe(pref => {
      console.log('Loaded preferences:', pref); 
      if (pref) {
        this.initialData = pref;
        this.form.patchValue({
          investmentPurpose: pref.investmentPurpose,
          riskTolerance: pref.riskTolerance,
          incomeCategory: pref.incomeCategory,
          lengthOfInvestment: pref.investmentLength,
          acceptedTerms: pref.acceptedTerms === 'YES'
        });
      } else {
        this.initialData = null;
      }
    });
  }




  onSubmit() {
    if (this.form.invalid) return;

    const formData: InvestmentPreferences = {
      clientId: this.clientId,
      investmentPurpose: this.form.value.investmentPurpose,
      riskTolerance: this.form.value.riskTolerance,
      incomeCategory: this.form.value.incomeCategory,
      investmentLength: this.form.value.lengthOfInvestment,
      acceptedTerms: this.form.value.acceptedTerms ? 'YES' : 'NO'
    };

    this.isSubmitDisabled = true;

    this.ds.savePreference(formData).subscribe({
      next: res => {
        this.isSubmitDisabled = false;
        this.snackBar.open('Preferences saved successfully!', 'Close', {
          duration: 3000, horizontalPosition: 'right', verticalPosition: 'top', panelClass: ['success-snackbar']
        });
        this.dialogRef?.close(res);
        this.preferenceService.notifyPreferenceUpdate();
      },
      error: err => {
        this.isSubmitDisabled = false;
        console.error(err);
      }
    });
  }



  onCancel(event?: Event) {
    // Prevent a default submit (button inside <form>) and stop propagation
    event?.preventDefault();
    event?.stopPropagation();
    // If this component is opened as a MatDialog, close immediately
    // Closing early prevents validators from re-running and showing errors.
    if (this.dialogRef) {
      this.dialogRef.close();
      return;
    }

    // Inline mode: revert form to initial values (if present) so state is consistent for next open
    if (this.initialData) {
      this.form.patchValue({
        investmentPurpose: this.initialData.investmentPurpose,
        riskTolerance: this.initialData.riskTolerance,
        incomeCategory: this.initialData.incomeCategory,
        lengthOfInvestment: this.initialData.investmentLength,
        acceptedTerms: this.initialData.acceptedTerms === 'YES'
      });
    } else {
      // Do not trigger validators by calling updateValueAndValidity here; keep controls pristine/untouched
      this.form.reset({
        investmentPurpose: '',
        riskTolerance: '',
        incomeCategory: '',
        lengthOfInvestment: '',
        acceptedTerms: false
      }, { emitEvent: false });
    }

    // Clear touched/dirty/errors on each control so validation messages do not appear
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsPristine();
      control?.markAsUntouched();
      control?.setErrors(null);
    });

    this.form.markAsPristine();
    this.form.markAsUntouched();

    // Note: do NOT call updateValueAndValidity() here because that will re-run validators
    // and (for empty values) will re-populate errors which causes mat-error to appear.
  }

}

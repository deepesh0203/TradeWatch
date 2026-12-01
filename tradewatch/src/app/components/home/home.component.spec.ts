import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PreferenceComponent } from '../preference/preference.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProfilePopupComponent } from '../profile-popup/profile-popup.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockClientService: any;
  let mockDataService: any;
  let mockDialog: any;
  let mockRouter: any;

  beforeEach(async () => {
    mockClientService = {
      getLoginStatus: jasmine.createSpy().and.returnValue(of({ email: 'test@example.com', isLoggedIn: true })),
      logout: jasmine.createSpy()
    };

    mockDataService = {
      getUserDataByEmail: jasmine.createSpy().and.callFake((email: string) => {
        if (email === 'test@example.com') {
          return of([
            { clientId: 'CL1', email: 'test@example.com' }, // for clientData
            { id: 'U1', email: 'test@example.com', name: 'Test User' } // for userData
          ]);
        }
        return of([]);
      }),
      getPreferencesByClientId: jasmine.createSpy().and.returnValue(of(null)), // no prefs scenario
    };

    mockDialog = {
      open: jasmine.createSpy().and.returnValue({
        afterClosed: () => of({ saved: true })
      }),
      openDialogs: []
    };

    mockRouter = {
      navigate: jasmine.createSpy(),
      url: ''
    };

    await TestBed.configureTestingModule({
      imports: [
        MatToolbarModule,
        MatIconModule,
        MatTabsModule,
        CommonModule,
        BrowserAnimationsModule,
        HttpClientTestingModule
      ],
      declarations: [HomeComponent],
      providers: [
        { provide: ClientService, useValue: mockClientService },
        { provide: DataService, useValue: mockDataService },
        { provide: MatDialog, useValue: mockDialog },
        { provide: Router, useValue: mockRouter }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not fetch client data if not logged in', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: '', isLoggedIn: false }));
    spyOn(component, 'fetchClientData');
    component.ngOnInit();
    tick();
    expect(component.fetchClientData).not.toHaveBeenCalled();
  }));

  it('should set clientData and clientId and call checkPreferences in fetchClientData', fakeAsync(() => {
    spyOn(component, 'checkPreferences').and.callThrough();
    component.fetchClientData('test@example.com');
    tick();
    expect(component.clientData).toEqual(jasmine.objectContaining({ clientId: 'CL1' }));
    expect(component.clientId).toBe('CL1');
    expect(component.checkPreferences).toHaveBeenCalled();
  }));

  it('should handle error in fetchClientData', fakeAsync(() => {
    mockDataService.getUserDataByEmail.and.returnValue(throwError(() => new Error('error')));
    spyOn(console, 'error');
    component.fetchClientData('test@example.com');
    tick();
    expect(console.error).toHaveBeenCalledWith(
      'Error fetching client data:',
      jasmine.any(Error)
    );
  }));

  it('should fetch user data successfully', fakeAsync(() => {
  // Override mock for this test
  mockDataService.getUserDataByEmail.and.returnValue(
    of([{ id: 'U1', email: 'test@example.com', name: 'Test User' }])
  );

  component.fetchUserData('test@example.com');
  tick();

  expect(component.userData).toEqual(jasmine.objectContaining({ id: 'U1', email: 'test@example.com' }));
}));


  it('should handle error in fetchUserData', fakeAsync(() => {
    mockDataService.getUserDataByEmail.and.returnValue(throwError(() => new Error('user error')));
    spyOn(console, 'error');
    component.fetchUserData('test@example.com');
    tick();
    expect(console.error).toHaveBeenCalledWith(
      'Error fetching user data:',
      jasmine.any(Error)
    );
  }));

  it('should open preferences dialog if no preferences found', fakeAsync(() => {
    mockDataService.getPreferencesByClientId.and.returnValue(of(null));
    spyOn(component, 'openPreferencesDialog').and.callThrough();
    component.clientId = 'CL1';
    component.checkPreferences();
    tick();
    expect(component.openPreferencesDialog).toHaveBeenCalled();
    expect(mockDialog.open).toHaveBeenCalledWith(
      PreferenceComponent,
      jasmine.objectContaining({ data: { clientId: 'CL1' } })
    );
  }));

  it('should log result after preferences dialog is closed', fakeAsync(() => {
    spyOn(console, 'log');
    component.clientId = 'CL1';
    component.openPreferencesDialog();
    tick();
    expect(mockDialog.open).toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith('Preferences saved:', { saved: true });
  }));

  it('should open profile dialog with user data', fakeAsync(() => {
    component.userData = { id: 'U1', name: 'Test User' };
    component.openProfileDialog();
    tick();
    expect(mockDialog.open).toHaveBeenCalledWith(
      ProfilePopupComponent,
      jasmine.objectContaining({ data: { userData: { id: 'U1', name: 'Test User' } } })
    );
  }));

  it('should call logout and navigate to login', () => {
    component.clientId = 'CL1';
    component.logout();
    expect(mockClientService.logout).toHaveBeenCalledWith('CL1');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should not call logout if clientId is not set', () => {
    component.clientId = '';
    spyOn(console, 'error');
    component.logout();
    expect(mockClientService.logout).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith('Client ID not found. Cannot logout.');
  });

  it('should not open a new preferences dialog if one is already open', () => {
    mockDialog.open.calls.reset(); // Reset spy
    const fakeDialog = {
      componentInstance: Object.create(PreferenceComponent.prototype)
    };
    mockDialog.openDialogs = [fakeDialog];
    component.openPreferencesDialog();
    expect(mockDialog.open).not.toHaveBeenCalled();
  });

  it('should not log result after preferences dialog is closed if there is no result', fakeAsync(() => {
    mockDialog.open.and.returnValue({ afterClosed: () => of(null) });
    spyOn(console, 'log');
    component.clientId = 'CL1';
    component.openPreferencesDialog();
    tick();
    expect(mockDialog.open).toHaveBeenCalled();
    expect(console.log).not.toHaveBeenCalledWith('Preferences saved:', jasmine.any(Object));
  }));

  it('should not open preferences dialog if preferences are found', fakeAsync(() => {
    mockDataService.getPreferencesByClientId.and.returnValue(of({ clientId: 'CL1', preferences: {} }));
    spyOn(component, 'openPreferencesDialog');
    component.clientId = 'CL1';
    component.checkPreferences();
    tick();
    expect(component.openPreferencesDialog).not.toHaveBeenCalled();
  }));

  it('should not set clientData if no data is returned', fakeAsync(() => {
    component.clientData = undefined; // Reset
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    component.fetchClientData('test@example.com');
    tick();
    expect(component.clientData).toBeUndefined();
  }));

  it('should not set userData if no data is returned', fakeAsync(() => {
    component.userData = undefined; // Reset
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    component.fetchUserData('test@example.com');
    tick();
    expect(component.userData).toBeUndefined();
  }));
});

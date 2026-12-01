import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BuyComponent } from './buy.component';

import { FormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';

import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { of, throwError } from 'rxjs';
import { DataService } from '../../services/data.service';
import { ClientService } from '../../services/client-service.service';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

describe('BuyComponent', () => {
  let component: BuyComponent;
  let fixture: ComponentFixture<BuyComponent>;
  let mockDataService: jasmine.SpyObj<DataService>;
  let mockClientService: jasmine.SpyObj<ClientService>;
  let mockSnackBar: jasmine.SpyObj<MatSnackBar>;
  let mockDialog: jasmine.SpyObj<MatDialog>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockCd: jasmine.SpyObj<ChangeDetectorRef>;

  beforeEach(async () => {
    mockDataService = jasmine.createSpyObj('DataService', [
      'getUserDataByEmail',
      'getInstrumentsData',
      'getHoldings',
      'addOrder',
      'getWatchlist', // Added getWatchlist method
      'addToWatchlist', // Added addToWatchlist method
      'notifyTradeOccurred'
    ]);
    mockClientService = jasmine.createSpyObj('ClientService', ['getLoginStatus', 'logout']);
    mockSnackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    mockDialog = jasmine.createSpyObj('MatDialog', ['open', 'closeAll']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockCd = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);

    await TestBed.configureTestingModule({
      declarations: [BuyComponent],
      imports: [
        // Required for [(ngModel)]
        FormsModule,

        // Angular Material used in the template
        MatTableModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatDialogModule,
        MatSnackBarModule,
        MatButtonModule,

        // Material animations (use BrowserAnimationsModule or NoopAnimationsModule)
        BrowserAnimationsModule,
      ],
      providers: [
        { provide: DataService, useValue: mockDataService },
        { provide: ClientService, useValue: mockClientService },
        { provide: MatSnackBar, useValue: mockSnackBar },
        { provide: MatDialog, useValue: mockDialog },
        { provide: Router, useValue: mockRouter },
        { provide: ChangeDetectorRef, useValue: mockCd },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BuyComponent);
    component = fixture.componentInstance;
  // Ensure the component uses our mocked ChangeDetectorRef instance
  (component as any).cd = mockCd;

  // Provide safe default return values so tests that don't explicitly stub these
  // methods won't cause `undefined.subscribe` errors.
  mockDataService.getUserDataByEmail.and.returnValue(of([]));
  mockDataService.getInstrumentsData.and.returnValue(of([]));
  mockDataService.getHoldings.and.returnValue(of([]));
  mockDataService.addOrder.and.returnValue(of({}));
  mockDataService.getWatchlist.and.returnValue(of([])); // Provide a default observable return value for getWatchlist
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should fetch instruments and set categories', () => {
      const mockInstruments = [
        { instrument: { instrumentId: 'ABC', categoryId: 'EQUITY', askPrice: 100, bidPrice: 99, maxQuantity: 10, minQuantity: 1, instrumentDescription: 'A' } }
      ];
      mockDataService.getInstrumentsData.and.returnValue(of(mockInstruments));
      mockClientService.getLoginStatus.and.returnValue(of({ isLoggedIn: true, email: 'test@example.com' }));
      mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123', balance: 500 }]));

      component.ngOnInit();

      expect(mockDataService.getInstrumentsData).toHaveBeenCalled();
      expect(component.uniqueCategories).toContain('EQUITY');
      expect(component.dataSource.data.length).toBe(1);
    });

it('should fetch client data when logged in', fakeAsync(() => {
  mockClientService.getLoginStatus.and.returnValue(of({ isLoggedIn: true, email: 'user@test.com' }));
  mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123', balance: 1000 }]));
  mockDataService.getInstrumentsData.and.returnValue(of([]));

  component.ngOnInit();
  tick();

  expect(mockDataService.getUserDataByEmail).toHaveBeenCalledWith('user@test.com');
  expect(component.balance).toBe(1000);
}));
  });

  describe('fetchClientData', () => {
    it('should set clientData and call loadHoldings when data exists', () => {
      spyOn<any>(component, 'loadHoldings');
      mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123' }]));

      component.fetchClientData('test@example.com');

      expect(component.clientId).toBe('123');
      expect(component['loadHoldings']).toHaveBeenCalled();
    });

    it('should log when no client data found', () => {
      spyOn(console, 'log');
      mockDataService.getUserDataByEmail.and.returnValue(of([]));

      component.fetchClientData('notfound@test.com');

      expect(console.log).toHaveBeenCalledWith('No client data found for the given email');
    });

    it('should handle error', () => {
      spyOn(console, 'error');
      mockDataService.getUserDataByEmail.and.returnValue(throwError(() => new Error('Failed')));

      component.fetchClientData('bad@test.com');

      expect(console.error).toHaveBeenCalled();
    });
  });

it('should populate holdings and mark loaded', fakeAsync(() => {
  mockDataService.getHoldings.and.returnValue(of([{ instrumentId: 'XYZ', quantity: 5 }]));
  (component as any).clientId = '123';

  (component as any).loadHoldings();
  tick(); // flush microtask queue so .subscribe runs

  expect(component.holdings['XYZ']).toBe(5);
  expect(component.holdingsLoaded).toBeTrue();
  expect(mockCd.detectChanges).toHaveBeenCalled();
}));


  describe('filterData', () => {
    it('should filter by category when selected', () => {
      component.instrumentsData = [
        { instrumentId: 'A', categoryId: 'EQUITY' },
        { instrumentId: 'B', categoryId: 'BONDS' }
      ];
      component.selectedCategory = 'EQUITY';

      component.filterData();

      expect(component.filteredData.length).toBe(1);
      expect(component.filteredData[0].instrumentId).toBe('A');
    });

    it('should reset filter when no category selected', () => {
      component.instrumentsData = [{ instrumentId: 'A', categoryId: 'EQUITY' }];
      component.selectedCategory = '';

      component.filterData();

      expect(component.filteredData.length).toBe(1);
    });
  });

  describe('opentradeDialog', () => {
    it('should reset flags and open dialog', () => {
      component.tradeOption = 'B';
      component.tradeFormData = { quantity: 5, targetPrice: 100 };

      component.opentradeDialog({ instrumentId: 'ABC' }, 'S');

      expect(component.tradeOption).toBe('S');
      expect(component.tradeFormData.quantity).toBe(0);
      expect(component.tradeFormData.targetPrice).toBe(0);
      expect(mockDialog.open).toHaveBeenCalled();
    });
  });

  describe('confirmtrade', () => {
    it('should place order successfully and refresh data', fakeAsync(() => {
      component.clientId = '123';
      component.loginStatus = { email: 'test@example.com', isLoggedIn: true };
      component.tradeOption = 'B';
      component.tradeFormData = { quantity: 2, targetPrice: 100 };
      const element = { instrumentId: 'ABC' };

      mockDataService.addOrder.and.returnValue(of({}));
      // reload holdings call inside success path
      mockDataService.getHoldings.and.returnValue(of([]));

      component.confirmtrade(element);
      tick();

      expect(mockDataService.addOrder).toHaveBeenCalled();
      expect(mockSnackBar.open).toHaveBeenCalled();
      expect(mockDialog.closeAll).toHaveBeenCalled();
    }));

    it('should no-op when element is null/undefined', () => {
      // Should not throw
      expect(() => component.confirmtrade(null as any)).not.toThrow();
    });

    it('should handle quantity error', () => {
      component.clientId = '123';
      component.tradeOption = 'B';
      component.tradeFormData = { quantity: 1, targetPrice: 10 };

      mockDataService.addOrder.and.returnValue(throwError(() => ({ error: 'Quantity not within min/max range' })));

      component.confirmtrade({ instrumentId: 'ABC' });

      expect(component.quantityCheckError).toBeTrue();
      expect(component.balaceCheckError).toBeFalse();
      expect(component.sellQuantityError).toBeFalse();
      expect(component.priceDifferenceOK).toBeNull(); // remains null unless price error
    });

    it('should handle insufficient balance', () => {
      mockDataService.addOrder.and.returnValue(throwError(() => ({ error: 'Insufficient balance' })));
      component.confirmtrade({ instrumentId: 'ABC' });

      expect(component.balaceCheckError).toBeTrue();
    });

    it('should handle insufficient holdings', () => {
      mockDataService.addOrder.and.returnValue(throwError(() => ({ error: 'Insufficient holdings to sell' })));
      component.confirmtrade({ instrumentId: 'ABC' });

      expect(component.sellQuantityError).toBeTrue();
    });

    it('should handle price difference error', () => {
      mockDataService.addOrder.and.returnValue(throwError(() => ({ error: 'Price difference too high' })));
      component.confirmtrade({ instrumentId: 'ABC' });

      expect(component.priceDifferenceOK).toBeFalse();
    });

    it('should handle session expired', () => {
      mockDataService.addOrder.and.returnValue(throwError(() => ({ error: 'Session expired' })));
      component.clientId = '123';
      component.loginStatus.email = 'test@example.com';

      component.confirmtrade({ instrumentId: 'ABC' });

      expect(mockSnackBar.open).toHaveBeenCalledWith('Session expired. Please login again.', 'Close', jasmine.any(Object));
      expect(mockClientService.logout).toHaveBeenCalledWith('123');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should handle unknown errors', () => {
      mockDataService.addOrder.and.returnValue(throwError(() => ({ error: 'Other failure' })));

      component.confirmtrade({ instrumentId: 'ABC' });

      expect(mockSnackBar.open).toHaveBeenCalledWith('❌ Failed to place order', 'Close', jasmine.any(Object));
    });
  });

  describe('addToWatchlist', () => {
    it('should add instrument to watchlist successfully', () => {
      const mockElement = { instrumentId: 'ABC' };
      mockDataService.addToWatchlist.and.returnValue(of({ message: 'Added successfully' }));
      spyOn(component, 'loadWatchlist');

      component.clientId = '123';
      component.addToWatchlist(mockElement);

      expect(mockDataService.addToWatchlist).toHaveBeenCalledWith('123', 'ABC');
      expect(mockSnackBar.open).toHaveBeenCalledWith('Added successfully', 'Close', { duration: 2000 });
      expect(component.loadWatchlist).toHaveBeenCalled();
    });

    it('should handle error when adding to watchlist', () => {
      const mockElement = { instrumentId: 'ABC' };
      const errorResponse = { error: { message: 'Failed to add' } };
      mockDataService.addToWatchlist.and.returnValue(throwError(() => errorResponse));

      component.clientId = '123';
      component.addToWatchlist(mockElement);

      expect(mockDataService.addToWatchlist).toHaveBeenCalledWith('123', 'ABC');
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to add', 'Close', { duration: 2000 });
    });
  });

  describe('applySearch', () => {
    it('should call filterData and update filteredData', () => {
      spyOn(component, 'filterData').and.callThrough();
      component.searchTerm = 'test';
      component.instrumentsData = [
        { instrumentId: 'test1', categoryId: 'EQUITY' },
        { instrumentId: 'test2', categoryId: 'BONDS' }
      ];

      component.applySearch();

      expect(component.filterData).toHaveBeenCalled();
      expect(component.filteredData.length).toBe(2);
    });
  });

  describe('isInstrumentInWatchlist', () => {
    it('should return true if instrument is in watchlist', () => {
      component.watchlist = ['ABC', 'XYZ'];
      const result = component.isInstrumentInWatchlist('ABC');
      expect(result).toBeTrue();
    });

    it('should return false if instrument is not in watchlist', () => {
      component.watchlist = ['ABC', 'XYZ'];
      const result = component.isInstrumentInWatchlist('DEF');
      expect(result).toBeFalse();
    });
  });
  it('should not call getWatchlist if clientId is not set', () => {
    component.clientId = null;
    component.loadWatchlist();
    expect(mockDataService.getWatchlist).not.toHaveBeenCalled();
  });
  
  it('should handle addToWatchlist with error.error', () => {
    const errorResponse = { error: { error: 'Another error format' } };
    mockDataService.addToWatchlist.and.returnValue(throwError(() => errorResponse));
    component.clientId = '123';
    component.addToWatchlist({ instrumentId: 'XYZ' });
    expect(mockSnackBar.open).toHaveBeenCalledWith('Another error format', 'Close', { duration: 2000 });
  });
  
  it('should handle addToWatchlist with default error message', () => {
    const errorResponse = { error: {} };
    mockDataService.addToWatchlist.and.returnValue(throwError(() => errorResponse));
    component.clientId = '123';
    component.addToWatchlist({ instrumentId: 'XYZ' });
    expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to add to watchlist.', 'Close', { duration: 2000 });
  });
  
  it('should handle null holdingsList in loadHoldings', () => {
    mockDataService.getHoldings.and.returnValue(of(null as any));
    component.clientId = '123';
    (component as any).loadHoldings();
    expect(component.holdings).toEqual({});
  });
  
  it('should filter by instrumentDescription', () => {
    component.instrumentsData = [
      { instrumentId: 'ABC', instrumentDescription: 'Apple Inc.' },
      { instrumentId: 'XYZ', instrumentDescription: 'Alphabet Inc.' }
    ];
    component.searchTerm = 'apple';
    component.filterData();
    expect(component.filteredData.length).toBe(1);
    expect(component.filteredData[0].instrumentId).toBe('ABC');
  });
  
  it('should place sell order successfully', fakeAsync(() => {
    component.clientId = '123';
    component.tradeOption = 'S';
    component.tradeFormData = { quantity: 1, targetPrice: 200 };
    mockDataService.addOrder.and.returnValue(of({}));
    mockDataService.getHoldings.and.returnValue(of([]));
  
    component.confirmtrade({ instrumentId: 'ABC' });
    tick();
  
    expect(mockSnackBar.open).toHaveBeenCalledWith(
      '✅ Sell order placed successfully!',
      'Close',
      jasmine.any(Object)
    );
  }));
  
  it('should handle string error message from backend', () => {
    const errorResponse = { error: 'A plain string error' };
    mockDataService.addOrder.and.returnValue(throwError(() => errorResponse));
    component.confirmtrade({ instrumentId: 'ABC' });
    // Check for a generic snackbar message if no specific error is matched
    expect(mockSnackBar.open).toHaveBeenCalledWith('❌ Failed to place order', 'Close', { duration: 3000 });
  });
  
});

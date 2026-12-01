import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ReportComponent } from './report.component';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';
import { PreferenceService } from '../../services/preference.service';
import { of, throwError, Subject } from 'rxjs';

describe('ReportComponent', () => {
  let component: ReportComponent;
  let fixture: ComponentFixture<ReportComponent>;
  let mockClientService: any;
  let mockDataService: any;
  let mockPreferenceService: any;
  let mockSnackBar: MatSnackBar;
  let tradeOccurred$: Subject<void>;
  let preferenceUpdated$: Subject<void>;

  const mockClient = [{ clientId: 'CL001', email: 'test@example.com' }];
  const mockOrders = [
    { orderId: 'O2', instrumentId: 'ABC' },
    { orderId: 'O1', instrumentId: 'XYZ' }
  ];
  const mockActivities = [
    { activityDate: '2025-09-01T10:00:00Z', activityType: 'login' },
    { activityDate: '2025-09-01T09:00:00Z', activityType: 'logout' }
  ];
  const mockHoldings = [{ instrumentId: 'ABC', quantity: 2 }];
  const mockSummary = { balance: 10000 };

  beforeEach(async () => {
    tradeOccurred$ = new Subject<void>();
    preferenceUpdated$ = new Subject<void>();
    mockClientService = {
      getLoginStatus: jasmine.createSpy('getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }))
    };

    mockDataService = {
      getUserDataByEmail: jasmine.createSpy('getUserDataByEmail').and.returnValue(of(mockClient)),
      getOrdersByClientId: jasmine.createSpy('getOrdersByClientId').and.returnValue(of(mockOrders)),
      getClientActivities: jasmine.createSpy('getClientActivities').and.returnValue(of(mockActivities)),
      getHoldings: jasmine.createSpy('getHoldings').and.returnValue(of(mockHoldings)),
      getPortfolioSummary: jasmine.createSpy('getPortfolioSummary').and.returnValue(of(mockSummary)),
      tradeOccurred$: tradeOccurred$.asObservable()
    };

    mockPreferenceService = {
      preferenceUpdated$: preferenceUpdated$.asObservable()
    };

    await TestBed.configureTestingModule({
      imports: [
        MatSnackBarModule,
        MatCardModule,
        MatButtonModule,
        MatTableModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatSelectModule
      ],
      declarations: [ReportComponent],
      providers: [
        { provide: ClientService, useValue: mockClientService },
        { provide: DataService, useValue: mockDataService },
        { provide: PreferenceService, useValue: mockPreferenceService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportComponent);
    component = fixture.componentInstance;
    mockSnackBar = TestBed.inject(MatSnackBar);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set login status and fetch data on init', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    flush(); // ensures nested Observables complete

    expect(mockClientService.getLoginStatus).toHaveBeenCalled();
    expect(mockDataService.getUserDataByEmail).toHaveBeenCalledWith('test@example.com');
    expect(mockDataService.getOrdersByClientId).toHaveBeenCalledWith('CL001');
    expect(mockDataService.getClientActivities).toHaveBeenCalledWith('CL001');
    expect(component.tradeHistory.length).toBe(mockOrders.length);
    expect(component.holdings.length).toBe(1);
    expect(component.clientActivities.length).toBe(mockActivities.length);
  }));

  it('should re-fetch data when a trade occurs', fakeAsync(() => {
    spyOn(component, 'fetchTradeHistory').and.callThrough();
    spyOn(component, 'fetchHoldings').and.callThrough();
    spyOn(component, 'fetchClientActivities').and.callThrough();

    fixture.detectChanges();
    tick();
    flush();

    expect(component.fetchTradeHistory).toHaveBeenCalledTimes(1);
    expect(component.fetchHoldings).toHaveBeenCalledTimes(1);
    expect(component.fetchClientActivities).toHaveBeenCalledTimes(1);

    tradeOccurred$.next();
    tick();

    expect(component.fetchTradeHistory).toHaveBeenCalledTimes(2);
    expect(component.fetchHoldings).toHaveBeenCalledTimes(2);
    expect(component.fetchClientActivities).toHaveBeenCalledTimes(2);
  }));


  it('should correctly sort tradeHistory by orderId descending', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    flush();

    expect(component.tradeHistory[0].orderId).toBe('O2');
    expect(component.tradeHistory[1].orderId).toBe('O1');
  }));

  it('should correctly calculate holdings', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    flush();

    const holding = component.holdings.find(h => h.instrumentId === 'ABC');
    expect(holding?.overallQuantity).toBe(2);
  }));

  it('should correctly sort clientActivities by date descending', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    flush();

    expect(component.clientActivities[0].activityType).toBe('login');
    expect(component.clientActivities[1].activityType).toBe('logout');
  }));

  it('should not fetch data on init if not logged in', fakeAsync(() => {
    (mockDataService.getUserDataByEmail as jasmine.Spy).calls.reset();
    mockClientService.getLoginStatus.and.returnValue(of({ email: '', isLoggedIn: false }));
    // Re-run ngOnInit for this test case
    fixture.detectChanges();
    tick();
    flush();

    expect(mockDataService.getUserDataByEmail).not.toHaveBeenCalled();
  }));


  it('should return correct report description', () => {
    component.selectedReport = 'trade-summary';
    expect(component.reportDescription).toContain('overview of all executed trades');

    component.selectedReport = 'holdings-report';
    expect(component.reportDescription).toContain('portfolio positions');

    component.selectedReport = 'client-activity';
    expect(component.reportDescription).toContain('detailed log of all client activities');

    component.selectedReport = 'invalid-report';
    expect(component.reportDescription).toBe('');
  });

  it('should call snackBar when generating report', () => {
    spyOn(mockSnackBar, 'open');
    component.selectedReport = 'trade-summary';
    component.generateReport();

    expect(mockSnackBar.open).toHaveBeenCalledWith(
      'Generating trade summary report...',
      'Close',
      { duration: 3000 }
    );
  });

  it('should open a popup window when exporting report', () => {
    const tableId = 'testTable';
    const title = 'Test Report';
    const div = document.createElement('div');
    div.id = tableId;
    div.innerHTML = '<table><tr><td>Data</td></tr></table>';
    document.body.appendChild(div);

    spyOn(window, 'open').and.callFake(() => {
      return {
        document: {
          open: jasmine.createSpy(),
          write: jasmine.createSpy(),
          close: jasmine.createSpy()
        }
      } as any;
    });

    component.exportReport(tableId, title);
    expect(window.open).toHaveBeenCalled();
    document.body.removeChild(div);
  });

  it('should not write to popup if window.open fails', () => {
    const tableId = 'testTable';
    const div = document.createElement('div');
    div.id = tableId;
    document.body.appendChild(div);

    spyOn(window, 'open').and.returnValue(null);
    component.exportReport(tableId, 'Test Report');
    expect(window.open).toHaveBeenCalled();
    // No error should be thrown, and no further document methods called.
    document.body.removeChild(div);
  });

  it('should not write to popup if element to export is not found', () => {
    const mockPopup = {
      document: {
        open: jasmine.createSpy('open'),
        write: jasmine.createSpy('write'),
        close: jasmine.createSpy('close')
      }
    } as any;
    spyOn(window, 'open').and.returnValue(mockPopup);

    component.exportReport('nonexistent-table', 'Test Report');

    expect(window.open).toHaveBeenCalled();
    expect(mockPopup.document.write).not.toHaveBeenCalled();
  });

  it('should handle error when fetching client data for trade history', fakeAsync(() => {
    const error = new Error('Failed to fetch client data');
    mockDataService.getUserDataByEmail.and.returnValue(throwError(() => error));
    spyOn(console, 'error');

    component.fetchTradeHistory('test@example.com');
    tick();

    expect(console.error).toHaveBeenCalledWith('Error fetching client data:', error);
  }));

  it('should handle error when fetching orders', fakeAsync(() => {
    const error = new Error('Failed to fetch orders');
    mockDataService.getOrdersByClientId.and.returnValue(throwError(() => error));
    spyOn(console, 'error');

    component.fetchTradeHistory('test@example.com');
    tick();
    flush();

    expect(console.error).toHaveBeenCalledWith('Error fetching orders:', error);
  }));

  it('should handle no client data found for trade history', fakeAsync(() => {
    (mockDataService.getOrdersByClientId as jasmine.Spy).calls.reset();
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    component.fetchTradeHistory('test@example.com');
    tick();
    expect(mockDataService.getOrdersByClientId).not.toHaveBeenCalled();
  }));

  it('should handle error when fetching client data for holdings', fakeAsync(() => {
    const error = new Error('Failed to fetch client data');
    // We need a fresh mock for this test to override the one in beforeEach
    const freshMockDataService = { ...mockDataService, getUserDataByEmail: jasmine.createSpy('getUserDataByEmail').and.returnValue(throwError(() => error)) };
    (component as any).ds = freshMockDataService;
    spyOn(console, 'error');

    component.fetchHoldings('test@example.com');
    tick();

    expect(console.error).toHaveBeenCalledWith('Error fetching client data:', error);
  }));

  it('should handle error when fetching holdings', fakeAsync(() => {
    const error = new Error('Failed to fetch holdings');
    mockDataService.getHoldings.and.returnValue(throwError(() => error));
    spyOn(console, 'error');

    component.fetchHoldings('test@example.com');
    tick();
    flush();

    expect(console.error).toHaveBeenCalledWith('Error fetching holdings:', error);
  }));

  it('should handle error when fetching portfolio summary', fakeAsync(() => {
    const error = new Error('Failed to fetch portfolio summary');
    mockDataService.getPortfolioSummary.and.returnValue(throwError(() => error));
    spyOn(console, 'error');

    component.fetchHoldings('test@example.com');
    tick();
    flush();

    expect(console.error).toHaveBeenCalledWith('Error fetching portfolio summary:', error);
  }));

  it('should handle no client data found for holdings', fakeAsync(() => {
    (mockDataService.getHoldings as jasmine.Spy).calls.reset();
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    component.fetchHoldings('test@example.com');
    tick();
    expect(mockDataService.getHoldings).not.toHaveBeenCalled();
  }));

  it('should handle error when fetching client activities', fakeAsync(() => {
    const error = new Error('Failed to fetch activities');
    mockDataService.getClientActivities.and.returnValue(throwError(() => error));
    spyOn(console, 'error');

    component.fetchClientActivities('test@example.com');
    tick();
    flush();

    expect(console.error).toHaveBeenCalledWith('Error fetching client activities:', error);
  }));

  it('should handle no client data found for client activities', fakeAsync(() => {
    (mockDataService.getClientActivities as jasmine.Spy).calls.reset();
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    component.fetchClientActivities('test@example.com');
    tick();
    expect(mockDataService.getClientActivities).not.toHaveBeenCalled();
  }));

  it('should re-fetch client activities when preferences are updated', fakeAsync(() => {
    spyOn(component, 'fetchClientActivities').and.callThrough();
    fixture.detectChanges();
    tick();
    flush();
    expect(component.fetchClientActivities).toHaveBeenCalledTimes(1);

    preferenceUpdated$.next();
    tick();

    expect(component.fetchClientActivities).toHaveBeenCalledTimes(2);
  }));

  it('should handle holdings with null or undefined quantity', fakeAsync(() => {
    const mockHoldingsWithNull = [{ instrumentId: 'ABC', quantity: null }];
    mockDataService.getHoldings.and.returnValue(of(mockHoldingsWithNull));
    fixture.detectChanges();
    tick();
    flush();
    const holding = component.holdings.find(h => h.instrumentId === 'ABC');
    expect(holding?.overallQuantity).toBe(0);
  }));

  it('should handle portfolio summary with null or undefined balance', fakeAsync(() => {
    const mockSummaryWithNull = { balance: null };
    mockDataService.getPortfolioSummary.and.returnValue(of(mockSummaryWithNull));
    fixture.detectChanges();
    tick();
    flush();
    // No direct assertion on component property, but we ensure no crash occurs.
    expect(component).toBeTruthy();
  }));

  it('should sort trades with null or undefined orderId', fakeAsync(() => {
    const mockOrdersWithNull = [{ orderId: 'O2' }, { orderId: null }, { orderId: 'O1' }];
    mockDataService.getOrdersByClientId.and.returnValue(of(mockOrdersWithNull));
    fixture.detectChanges();
    tick();
    flush();
    expect(component.tradeHistory.length).toBe(3);
    // Assuming null/undefined are sorted first or last depending on implementation
    expect(component.tradeHistory[0].orderId).toBe('O2');
    expect(component.tradeHistory[1].orderId).toBe('O1');
    expect(component.tradeHistory[2].orderId).toBe(null);
  }));
});

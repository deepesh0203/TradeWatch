import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HistoryComponent } from './history.component';
import { DataService } from '../../services/data.service';
import { ClientService } from '../../services/client-service.service';
import { of, throwError, Subject } from 'rxjs';
import { PLATFORM_ID } from '@angular/core';
import { OrderWithStatus } from '../../models/order-with-status';
import { AgGridModule } from 'ag-grid-angular';

describe('HistoryComponent', () => {
  let component: HistoryComponent;
  let fixture: ComponentFixture<HistoryComponent>;
  let mockDataService: jasmine.SpyObj<DataService>;
  let mockClientService: jasmine.SpyObj<ClientService>;
  let tradeOccurred$: Subject<void>;

  const mockOrders: OrderWithStatus[] = [
    { orderId: '001', clientId: '123', instrumentId: 'AAPL', quantity: 10, direction: 'B', targetPrice: 150, status: 'SUCCESS' },
    { orderId: '002', clientId: '123', instrumentId: 'GOOG', quantity: 5, direction: 'S', targetPrice: 1200, status: 'FAILED' }
  ];

  beforeEach(async () => {
    tradeOccurred$ = new Subject<void>();
    mockDataService = jasmine.createSpyObj('DataService', ['getUserDataByEmail', 'getOrdersByClientId'], { tradeOccurred$: tradeOccurred$.asObservable() });
    mockClientService = jasmine.createSpyObj('ClientService', ['getLoginStatus']);

    await TestBed.configureTestingModule({
      declarations: [HistoryComponent],
      imports: [AgGridModule],
      providers: [
        { provide: DataService, useValue: mockDataService },
        { provide: ClientService, useValue: mockClientService },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch and assign rowData on successful login and data fetch', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123' }]));
    mockDataService.getOrdersByClientId.and.returnValue(of(mockOrders));

    component.ngOnInit();
    tick();

    expect(component.rowData.length).toBe(2);
    expect(component.rowData[0].orderId).toBe('001');
    expect(component.rowData[1].status).toBe('FAILED');
  }));

  it('should re-fetch data when a trade occurs', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123' }]));
    mockDataService.getOrdersByClientId.and.returnValue(of(mockOrders));
    spyOn(component, 'fetchClientData').and.callThrough();

    component.ngOnInit();
    tick();

    expect(component.fetchClientData).toHaveBeenCalledTimes(1);

    // Simulate a trade occurring
    tradeOccurred$.next();
    tick();

    expect(component.fetchClientData).toHaveBeenCalledTimes(2);
  }));

  it('should log and handle empty client data', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    mockDataService.getUserDataByEmail.and.returnValue(of([]));
    const consoleSpy = spyOn(console, 'log');

    component.ngOnInit();
    tick();

    expect(consoleSpy).toHaveBeenCalledWith('No client data found for the given email Id');
    expect(component.rowData.length).toBe(0);
  }));

  it('should log error when fetching client data fails', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    mockDataService.getUserDataByEmail.and.returnValue(throwError(() => new Error('Client fetch error')));
    const consoleSpy = spyOn(console, 'error');

    component.ngOnInit();
    tick();

    expect(consoleSpy).toHaveBeenCalledWith('Error fetching client data:', jasmine.any(Error));
  }));

  it('should log error when fetching orders fails', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    mockDataService.getUserDataByEmail.and.returnValue(of([{ clientId: '123' }]));
    mockDataService.getOrdersByClientId.and.returnValue(throwError(() => new Error('Orders fetch error')));
    const consoleSpy = spyOn(console, 'error');

    component.ngOnInit();
    tick();

    expect(consoleSpy).toHaveBeenCalledWith('Error fetching orders:', jasmine.any(Error));
  }));

  it('should not fetch data if not logged in', fakeAsync(() => {
    mockClientService.getLoginStatus.and.returnValue(of({ email: '', isLoggedIn: false }));
    const fetchSpy = spyOn(component, 'fetchClientData');

    component.ngOnInit();
    tick();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(component.rowData.length).toBe(0);
  }));

  it('should call sizeColumnsToFit on grid ready', () => {
    const params = { api: { sizeColumnsToFit: jasmine.createSpy('sizeColumnsToFit') } };
    component.onGridReady(params);
    expect(params.api.sizeColumnsToFit).toHaveBeenCalled();
  });
});

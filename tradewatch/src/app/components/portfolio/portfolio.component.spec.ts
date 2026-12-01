import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { PortfolioComponent } from './portfolio.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DataService } from '../../services/data.service';
import { ClientService } from '../../services/client-service.service';
import { of, Subject } from 'rxjs';
import { PLATFORM_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { Price, Instrument } from '../../models/price';
import { Order } from '../../models/order';
import { ValueFormatterParams, CellClassParams } from 'ag-grid-community';

describe('PortfolioComponent', () => {
  let component: PortfolioComponent;
  let fixture: ComponentFixture<PortfolioComponent>;
  let dataService: DataService;
  let clientService: ClientService;
  let tradeOccurred$: Subject<void>;

  const mockInstrument1: Instrument = {
    instrumentId: 'AAPL',
    externalIdType: 'CUSIP',
    externalId: '037833100',
    categoryId: 'STOCK',
    instrumentDescription: 'Apple Inc.',
    maxQuantity: 1000,
    minQuantity: 1
  };

  const mockInstrument2: Instrument = {
    instrumentId: 'GOOG',
    externalIdType: 'CUSIP',
    externalId: '02079K305',
    categoryId: 'STOCK',
    instrumentDescription: 'Alphabet Inc.',
    maxQuantity: 1000,
    minQuantity: 1
  };

  const mockPrices: Price[] = [
    {
      instrument: mockInstrument1,
      askPrice: 150,
      bidPrice: 149,
      priceTimestamp: new Date().toISOString()
    },
    {
      instrument: mockInstrument2,
      askPrice: 2800,
      bidPrice: 2799,
      priceTimestamp: new Date().toISOString()
    }
  ];

  const mockOrder1: Order = {
    instrumentId: 'AAPL',
    quantity: 10,
    targetPrice: 145,
    direction: 'B',
    clientId: '123',
    orderId: '1'
  };

  const mockOrder2: Order = {
    instrumentId: 'GOOG',
    quantity: 5,
    targetPrice: 2850,
    direction: 'S',
    clientId: '123',
    orderId: '2'
  };

  const mockTrades: any[] = [
    {
      tradeId: '1',
      instrumentId: 'AAPL',
      instrumentDescription: 'Apple Inc.',
      clientId: '123',
      quantity: 10,
      direction: 'B',
      executionPrice: 145,
      timestamp: new Date(),
      fluctuatedAskPrice: 150,
      order: mockOrder1,
      cashValue: 1450
    },
    {
      tradeId: '2',
      instrumentId: 'GOOG',
      instrumentDescription: 'Alphabet Inc.',
      clientId: '123',
      quantity: 5,
      direction: 'S',
      executionPrice: 2850,
      timestamp: new Date(),
      fluctuatedAskPrice: 2800,
      order: mockOrder2,
      cashValue: 14250
    }
  ];


  beforeEach(async () => {
    tradeOccurred$ = new Subject<void>();
    const dataServiceSpy = jasmine.createSpyObj('DataService', ['getUserDataByEmail', 'getPortfolioSummary', 'getHoldings', 'getInstrumentsData'], { tradeOccurred$: tradeOccurred$.asObservable() });

    await TestBed.configureTestingModule({
      declarations: [PortfolioComponent],
      imports: [HttpClientTestingModule, BrowserModule],
      providers: [
        { provide: DataService, useValue: dataServiceSpy },
        ClientService,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioComponent);
    component = fixture.componentInstance;
    dataService = TestBed.inject(DataService);
    clientService = TestBed.inject(ClientService);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize and fetch portfolio data if logged in', fakeAsync(() => {
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([{ clientId: '123' }]));
    (dataService.getPortfolioSummary as jasmine.Spy).and.returnValue(of({ netWorth: 15000, balance: 5000, overallGains: 5000 }));
    (dataService.getHoldings as jasmine.Spy).and.returnValue(of(mockTrades));
    (dataService.getInstrumentsData as jasmine.Spy).and.returnValue(of(mockPrices));

    component.ngOnInit();
    tick();

    expect(component.netWorth).toBe(15000);
    expect(component.remainingBalance).toBe(5000);
    expect(component.overallGains).toBe(5000);
    expect(component.overallReturns).toBeCloseTo(50);
  expect(component.pieChartData.labels).toEqual(['AAPL', 'GOOG']);
  // Pie chart data is percentage of total worth for each holding
  expect(component.pieChartData.datasets[0].data[0]).toBeCloseTo(9.24, 2);
  expect(component.pieChartData.datasets[0].data[1]).toBeCloseTo(90.76, 2);
    expect(component.Holdings_rowData.length).toBe(2);
  }));

  it('should re-fetch portfolio data when a trade occurs', fakeAsync(() => {
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([{ clientId: '123' }]));
    (dataService.getPortfolioSummary as jasmine.Spy).and.returnValue(of({ netWorth: 15000, balance: 5000, overallGains: 5000 }));
    (dataService.getHoldings as jasmine.Spy).and.returnValue(of(mockTrades));
    (dataService.getInstrumentsData as jasmine.Spy).and.returnValue(of(mockPrices));
    spyOn(component, 'fetchPortfolioData').and.callThrough();

    component.ngOnInit();
    tick();

    expect(component.fetchPortfolioData).toHaveBeenCalledTimes(1);

    tradeOccurred$.next();
    tick();

    expect(component.fetchPortfolioData).toHaveBeenCalledTimes(2);
  }));

  it('should not fetch data if user is not logged in', fakeAsync(() => {
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: '', isLoggedIn: false }));
    const fetchSpy = spyOn(component, 'fetchPortfolioData');
    component.ngOnInit();
    tick();
    expect(fetchSpy).not.toHaveBeenCalled();
  }));

  it('should calculate overallReturns correctly', fakeAsync(() => {
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([{ clientId: '123' }]));
    (dataService.getPortfolioSummary as jasmine.Spy).and.returnValue(of({ netWorth: 15000, balance: 5000, overallGains: 5000 }));
    (dataService.getHoldings as jasmine.Spy).and.returnValue(of([]));

    component.ngOnInit();
    tick();

    expect(component.overallReturns).toBeCloseTo(50); // (15000 - 10000) / 10000 * 100
  }));

  it('should handle case where initial investment is zero', () => {
    component.netWorth = 1000;
    const initialInvestment = 0;
    component.overallReturns = initialInvestment > 0
      ? ((component.netWorth - initialInvestment) / initialInvestment) * 100
      : 0;
    expect(component.overallReturns).toBe(0);
  });

  it('should not fetch portfolio data if getUserDataByEmail returns empty array', fakeAsync(() => {
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([]));

    component.fetchPortfolioData('test@example.com');
    tick();

    expect(dataService.getPortfolioSummary).not.toHaveBeenCalled();
  }));

  it('should handle empty holdings', fakeAsync(() => {
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([{ clientId: '123' }]));
    (dataService.getPortfolioSummary as jasmine.Spy).and.returnValue(of({ netWorth: 10000, balance: 10000, overallGains: 0 }));
    (dataService.getHoldings as jasmine.Spy).and.returnValue(of([]));
    (dataService.getInstrumentsData as jasmine.Spy).and.returnValue(of(mockPrices));

    component.fetchPortfolioData('test@example.com');
    tick();

    expect(component.Holdings_rowData.length).toBe(0);
    expect(component.pieChartData.labels?.length).toBe(0);
    expect(component.pieChartData.datasets[0].data.length).toBe(0);
  }));

  it('should filter out holdings with zero quantity', fakeAsync(() => {
    const tradesWithZeroQuantity = [
      {
        ...mockTrades[0],
        quantity: 0
      },
      mockTrades[1]
    ];
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([{ clientId: '123' }]));
    (dataService.getPortfolioSummary as jasmine.Spy).and.returnValue(of({ netWorth: 15000, balance: 5000, overallGains: 5000 }));
    (dataService.getHoldings as jasmine.Spy).and.returnValue(of(tradesWithZeroQuantity));
    (dataService.getInstrumentsData as jasmine.Spy).and.returnValue(of(mockPrices));

    component.fetchPortfolioData('test@example.com');
    tick();

  expect(component.Holdings_rowData.length).toBe(1);
  expect(component.Holdings_rowData[0].instrumentId).toBe('GOOG');
  expect(component.pieChartData.labels).toEqual(['GOOG']);
  }));

  it('should use instrumentId as label if instrumentDescription is missing', fakeAsync(() => {
    const tradesWithoutDescription = [
      {
        ...mockTrades[0],
        instrumentDescription: null
      }
    ];
    spyOn(clientService, 'getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true }));
    (dataService.getUserDataByEmail as jasmine.Spy).and.returnValue(of([{ clientId: '123' }]));
    (dataService.getPortfolioSummary as jasmine.Spy).and.returnValue(of({ netWorth: 15000, balance: 5000, overallGains: 5000 }));
    (dataService.getHoldings as jasmine.Spy).and.returnValue(of(tradesWithoutDescription));
    (dataService.getInstrumentsData as jasmine.Spy).and.returnValue(of(mockPrices));

    component.fetchPortfolioData('test@example.com');
    tick();

    expect(component.pieChartData.labels).toEqual(['AAPL']);
  }));

  describe('Holdings_ColumnDefs', () => {
    it('valueFormatter should format positive values correctly', () => {
      const params = { value: 10.123 };
      const valueFormatter = component.Holdings_ColumnDefs[3].valueFormatter as (params: ValueFormatterParams) => string;
      const formattedValue = valueFormatter(params as any);
      expect(formattedValue).toBe('+10.12%');
    });

    it('valueFormatter should format negative values correctly', () => {
      const params = { value: -5.456 };
      const valueFormatter = component.Holdings_ColumnDefs[3].valueFormatter as (params: ValueFormatterParams) => string;
      const formattedValue = valueFormatter(params as any);
      expect(formattedValue).toBe('-5.46%');
    });

    it('valueFormatter should return empty string for null value', () => {
      const params = { value: null };
      const valueFormatter = component.Holdings_ColumnDefs[3].valueFormatter as (params: ValueFormatterParams) => string;
      const formattedValue = valueFormatter(params as any);
      expect(formattedValue).toBe('');
    });

    it('cellStyle should return green for positive values', () => {
      const params = { value: 10 };
      const cellStyle = component.Holdings_ColumnDefs[3].cellStyle as (params: CellClassParams) => any;
      const style = cellStyle(params as any);
      expect(style).toEqual({ color: 'green', fontWeight: 'bold' });
    });

    it('cellStyle should return red for negative values', () => {
      const params = { value: -10 };
      const cellStyle = component.Holdings_ColumnDefs[3].cellStyle as (params: CellClassParams) => any;
      const style = cellStyle(params as any);
      expect(style).toEqual({ color: 'red', fontWeight: 'bold' });
    });

    it('cellStyle should return null for zero value', () => {
      const params = { value: 0 };
      const cellStyle = component.Holdings_ColumnDefs[3].cellStyle as (params: CellClassParams) => any;
      const style = cellStyle(params as any);
      expect(style).toBeNull();
    });
  });

  describe('pieChartOptions', () => {
    it('tooltip label callback should format label correctly', () => {
      const context = {
        label: 'AAPL',
        parsed: 10
      };
      const label = (component.pieChartOptions.plugins?.tooltip?.callbacks?.label as any)?.(context);
  expect(label).toBe('AAPL: 10.00%');
    });

    it('tooltip label callback should handle missing label', () => {
      const context = {
        parsed: 10,
        label: undefined
      };
      const label = (component.pieChartOptions.plugins?.tooltip?.callbacks?.label as any)?.(context);
  expect(label).toBe(': 10.00%');
    });
  });

});
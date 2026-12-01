import { TestBed } from '@angular/core/testing';
import { DataService } from './data.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Price } from '../models/price';
import { Instruments } from '../models/instruments';
import { Order } from '../models/order';
import { Trade } from '../models/trade';
import { Client, Identification } from '../models/client';
import { OrderWithStatus } from '../models/order-with-status';

describe('DataService', () => {
  let service: DataService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:3031/spring';
  const springUrl = 'http://localhost:3031/spring';
  const flaskUrl = 'http://localhost:3031/flask/recommend';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataService]
    });
    service = TestBed.inject(DataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get instruments data', () => {
    const mockData = [
      new Price(
        100, 98, '2024-01-01T00:00:00Z',
        new Instruments('INS1', 'ISIN', 'EX123', 'CAT1', 'Instrument 1', 1000, 10)
      )
    ];
    service.getInstrumentsData().subscribe(data => {
      expect(data).toEqual(mockData);
    });
    const req = httpMock.expectOne(`${baseUrl}/trades/prices`);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get orders', () => {
    const mockOrders: Order[] = [
      {
        orderId: 'ORD-1',
        instrumentId: 'T1',
        quantity: 10,
        targetPrice: 100,
        direction: 'B',
        clientId: 'C1',
      }
    ];
    service.getOrders().subscribe(data => {
      expect(data).toEqual(mockOrders);
    });
    const req = httpMock.expectOne(`${baseUrl}/orders`);
    expect(req.request.method).toBe('GET');
    req.flush(mockOrders);
  });

  it('should get client data by email', () => {
    const email = 'test@example.com';
    const mockClients: Client[] = [
      new Client(
        'CL1',
        email,
        '1990-01-01',
        'India',
        '123456',
        new Identification('Aadhar', '1234-5678-9012')
      )
    ];
    service.getClientDataByEmail(email).subscribe(data => {
      expect(data).toEqual(mockClients);
    });
    const req = httpMock.expectOne(`${baseUrl}/clients?email=${email}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockClients);
  });

  it('should get orders by clientId', () => {
    const clientId = 'CL1';
    const mockOrders: OrderWithStatus[] = [
      {
        orderId: 'ORD1',
        instrumentId: 'INS1',
        quantity: 10,
        targetPrice: 100,
        direction: 'B',
        clientId: clientId,
        status: 'SUCCESS'
      }
    ];
    service.getOrdersByClientId(clientId).subscribe(data => {
      expect(data).toEqual(mockOrders);
    });
  const req = httpMock.expectOne(`${baseUrl}/orders/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockOrders);
  });

  it('should get trades by clientId', () => {
    const clientId = 'CL1';
    const mockTrades = [
      new Trade(
        'INS1', 10, 100, 'B', clientId,
        new Order('INS1', 10, 100, 'B', clientId, 'ORD1'),
        'TRD1', 1000
      )
    ];
    service.getTradesByClientId(clientId).subscribe(data => {
      expect(data).toEqual(mockTrades);
    });
  const req = httpMock.expectOne(`${baseUrl}/portfolio/holdings?clientId=${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTrades);
  });

  it('should add order', () => {
    const order = new Order('INS1', 10, 100, 'B', 'CL1', 'ORD1');
    service.addOrder(order).subscribe(data => {
      expect(data).toEqual(order);
    });
    const req = httpMock.expectOne(`${baseUrl}/trades/trade`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(order);
    req.flush(order);
  });

  it('should get trades', () => {
    const mockTrades: Trade[] = [
      new Trade(
        'INS1', 10, 100, 'B', 'CL1',
        new Order('INS1', 10, 100, 'B', 'CL1', 'ORD1'),
        'TRD1', 1000
      )
    ];
    service.getTrades().subscribe(data => {
      expect(data).toEqual(mockTrades);
    });
    const req = httpMock.expectOne(`${baseUrl}/trades`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTrades);
  });

  it('should add trade', () => {
    const trade = new Trade(
      'INS1', 10, 100, 'B', 'CL1',
      new Order('INS1', 10, 100, 'B', 'CL1', 'ORD1'),
      'TRD1', 1000
    );
    service.addTrade(trade).subscribe(data => {
      expect(data).toEqual(trade);
    });
  const req = httpMock.expectOne(`${baseUrl}/trades/add`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(trade);
    req.flush(trade);
  });

  it('should get preferences by clientId', () => {
    const clientId = 'CL1';
    const mockPrefs: any = {
      clientId: 'CL1',
      investmentPurpose: 'Retirement',
      riskTolerance: 'AVERAGE',
      incomeCategory: '40,001 - 60,000',
      investmentLength: '5-7 years',
      acceptedTerms: 'YES'
    };
    service.getPreferencesByClientId(clientId).subscribe(data => {
      expect(data).toEqual(mockPrefs);
    });
    const req = httpMock.expectOne(`${springUrl}/preferences/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPrefs);
  });

  it('should return null when no preferences are found for a client', () => {
    const clientId = 'unknown-client';
    service.getPreferencesByClientId(clientId).subscribe(data => {
      expect(data).toBeNull();
    });
    const req = httpMock.expectOne(`${springUrl}/preferences/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(null);
  });

  it('should save preference', () => {
    const pref: any = {
      clientId: 'CL1',
      investmentPurpose: 'Retirement',
      riskTolerance: 'AVERAGE',
      incomeCategory: '40,001 - 60,000',
      investmentLength: '5-7 years',
      acceptedTerms: 'YES'
    };
    service.savePreference(pref).subscribe(data => {
      expect(data).toEqual(pref);
    });
    const req = httpMock.expectOne(`${springUrl}/preferences`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(pref);
    req.flush(pref);
  });

  it('should get recommendations', () => {
    const requestData = { key: 'value' };
    const mockResponse = { recommendation: 'buy' };
    service.getRecommendations(requestData).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(flaskUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(requestData);
    req.flush(mockResponse);
  });

  it('should get user data by email', () => {
    const email = 'test@example.com';
    const mockResponse = [{ id: 1, email: 'test@example.com' }];
    service.getUserDataByEmail(email).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${springUrl}/users?email=${encodeURIComponent(email)}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle null email in getUserDataByEmail', () => {
    const email:any = null;
    const mockResponse:any = [];
    service.getUserDataByEmail(email).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${springUrl}/users?email=`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should register a client', () => {
    const registrationData = { email: 'new@example.com', password: 'password' };
    const mockResponse = { id: 'new-client-id' };
    service.registerClient(registrationData).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${springUrl}/register`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(registrationData);
    req.flush(mockResponse);
  });

  it('should sign in a user', () => {
    const email = 'test@example.com';
    const password = 'password';
    const mockResponse = { token: 'xyz' };
    service.signIn(email, password).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${springUrl}/signin`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: email, password: password });
    req.flush(mockResponse);
  });

  it('should handle null email in signIn', () => {
    const email:any = null;
    const password = 'password';
    const mockResponse = { token: 'xyz' };
    service.signIn(email, password).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${springUrl}/signin`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: '', password: password });
    req.flush(mockResponse);
  });

  it('should get instrument description by id', () => {
    const instrumentId = 'INS1';
    const mockInstruments = [{ instrumentId: 'INS1', instrumentDescription: 'Instrument 1' }];
    service.getInstrumentDescriptionById(instrumentId).subscribe(description => {
      expect(description).toBe('Instrument 1');
    });
    const req = httpMock.expectOne('./assets/instruments.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockInstruments);
  });

  it('should return empty string for non-existent instrument id', () => {
    const instrumentId = 'INS-NON-EXISTENT';
    const mockInstruments = [{ instrumentId: 'INS1', instrumentDescription: 'Instrument 1' }];
    service.getInstrumentDescriptionById(instrumentId).subscribe(description => {
      expect(description).toBe('');
    });
    const req = httpMock.expectOne('./assets/instruments.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockInstruments);
  });

  it('should get portfolio summary', () => {
    const clientId = 'CL1';
    const mockSummary = { totalValue: 10000 };
    service.getPortfolioSummary(clientId).subscribe(summary => {
      expect(summary).toEqual(mockSummary);
    });
  const req = httpMock.expectOne(`${baseUrl}/portfolio/summary/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockSummary);
  });

  it('should get holdings', () => {
    const clientId = 'CL1';
    const mockHoldings = [{ instrumentId: 'INS1', quantity: 100 }];
    service.getHoldings(clientId).subscribe(holdings => {
      expect(holdings).toEqual(mockHoldings);
    });
  const req = httpMock.expectOne(`${baseUrl}/portfolio/holdings?clientId=${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockHoldings);
  });

  it('should get profile stats', () => {
    const clientId = 'CL1';
    const mockStats = { trades: 5, pnl: 500 };
    service.getProfileStats(clientId).subscribe(stats => {
      expect(stats).toEqual(mockStats);
    });
  const req = httpMock.expectOne(`${baseUrl}/profile/stats/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockStats);
  });

  it('should get client activities', () => {
    const clientId = 'CL1';
    const mockActivities = [{ activity: 'login', timestamp: new Date() }];
    service.getClientActivities(clientId).subscribe(activities => {
      expect(activities).toEqual(mockActivities);
    });
    const req = httpMock.expectOne(`${baseUrl}/activity/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockActivities);
  });

  it('should get watchlist', () => {
    const clientId = 'CL1';
    const mockWatchlist = [{ instrumentId: 'INS1' }];
    service.getWatchlist(clientId).subscribe(watchlist => {
      expect(watchlist).toEqual(mockWatchlist);
    });
    const req = httpMock.expectOne(`${baseUrl}/trades/watchlist/${clientId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockWatchlist);
  });

  it('should add to watchlist', () => {
    const clientId = 'CL1';
    const instrumentId = 'INS1';
    const mockResponse = { message: 'Added to watchlist' };
    service.addToWatchlist(clientId, instrumentId).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${baseUrl}/trades/watchlist`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ clientId, instrumentId });
    req.flush(mockResponse);
  });

  it('should remove from watchlist', () => {
    const clientId = 'CL1';
    const instrumentId = 'INS1';
    const mockResponse = { message: 'Removed from watchlist' };
    service.removeFromWatchlist(clientId, instrumentId).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${baseUrl}/trades/watchlist/${clientId}/${instrumentId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });

  it('should handle 404 error when getOrders fails', () => {
    service.getOrders().subscribe({
      next: () => fail('expected an error, not orders'),
      error: (err) => {
        expect(err.status).toBe(404);
        expect(err.statusText).toBe('Not Found');
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/orders`);
    expect(req.request.method).toBe('GET');
    req.flush('Orders not found', { status: 404, statusText: 'Not Found' });
  });

  it('should handle network error when getTrades fails', () => {
    service.getTrades().subscribe({
      next: () => fail('expected an error, not trades'),
      error: (err) => {
        expect(err.error.message).toBe('simulated network error');
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/trades`);
    expect(req.request.method).toBe('GET');

    const mockError = new ErrorEvent('Network error', {
      message: 'simulated network error',
    });
    req.error(mockError);
  });
});
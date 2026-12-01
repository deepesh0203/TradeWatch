import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';

import { LandingPageComponent } from './landing-page.component';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;
  let mockClientService: any;
  let mockDataService: any;
  let httpMock: HttpTestingController;

  const mockUserArray = [{
    clientId: 'CL001',
    name: 'Test User',
    email: 'test@example.com',
  }];

  const mockNewsUrl = 'https://newsapi.org/v2/everything?q=stock%20market%20OR%20finance&language=en&sortBy=publishedAt&apiKey=0ce367a722074465a7b59f4b26b85189';

  beforeEach(async () => {
    mockClientService = {
      getLoginStatus: jasmine.createSpy('getLoginStatus').and.returnValue(of({ email: 'test@example.com', isLoggedIn: true })),
      getUserDataByEmail: jasmine.createSpy('getUserDataByEmail').and.returnValue(of(mockUserArray)),
    };

    mockDataService = {
      getPortfolioSummary: jasmine.createSpy('getPortfolioSummary').and.returnValue(of({ netWorth: '10100', overallGains: '100', balance: '500' })),
      getWatchlist: jasmine.createSpy('getWatchlist').and.returnValue(of(['AAPL'])),
      getInstrumentsData: jasmine.createSpy('getInstrumentsData').and.returnValue(of([{ instrument: { instrumentId: 'AAPL', instrumentDescription: 'Apple Inc.' }, askPrice: 150 }])),
      removeFromWatchlist: jasmine.createSpy('removeFromWatchlist').and.returnValue(of(null)),
      tradeOccurred$: of(null), // Mock observable
      watchlistChanged$: of(null), // Mock observable
    };

    await TestBed.configureTestingModule({
      declarations: [LandingPageComponent],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: ClientService, useValue: mockClientService },
        { provide: DataService, useValue: mockDataService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LandingPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    // Stub fetchNews to prevent HTTP call in this simple test, as ngOnInit will call it.
    spyOn(component as any, 'fetchNews').and.stub();
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Initialization (ngOnInit)', () => {
    it('should fetch user and news on init when logged in', fakeAsync(() => {
      fixture.detectChanges(); // ngOnInit
      tick();

      expect(mockClientService.getLoginStatus).toHaveBeenCalled();
      expect(mockClientService.getUserDataByEmail).toHaveBeenCalledWith('test@example.com');
      expect(component.userName).toBe('Test User');
      expect(mockDataService.getPortfolioSummary).toHaveBeenCalledWith('CL001');
      expect(mockDataService.getWatchlist).toHaveBeenCalledWith('CL001');

      const newsReq = httpMock.expectOne(mockNewsUrl);
      expect(newsReq.request.method).toBe('GET');
      newsReq.flush({ articles: [{ title: 'News 1', url: 'url1', urlToImage: 'img1' }] });
      tick();

      expect(component.newsArticles.length).toBe(1);
      expect(component.newsArticles[0].title).toBe('News 1');
    }));

    it('should not fetch user data if not logged in', fakeAsync(() => {
      mockClientService.getLoginStatus.and.returnValue(of({ email: '', isLoggedIn: false }));
      fixture.detectChanges(); // ngOnInit
      tick();

      expect(mockClientService.getUserDataByEmail).not.toHaveBeenCalled();
      expect(component.userName).toBe('');

      const newsReq = httpMock.expectOne(mockNewsUrl);
      newsReq.flush({ articles: [] });
    }));
  });

  describe('fetchUser', () => {
    beforeEach(() => {
      // Prevent ngOnInit from running fetchNews and leaving an open request
      spyOn(component as any, 'fetchNews').and.stub();
    });

    it('should handle single user object response when fetching user', fakeAsync(() => {
      const userObject = { clientId: 'CL001', name: 'Test User', email: 'test@example.com' };
      mockClientService.getUserDataByEmail.and.returnValue(of(userObject));

      component.fetchUser();
      tick();

      expect(component.currentUser).toEqual(userObject);
      expect(component.userName).toBe('Test User');
      expect(mockDataService.getPortfolioSummary).toHaveBeenCalledWith('CL001');
      expect(mockDataService.getWatchlist).toHaveBeenCalledWith('CL001');
    }));

    it('should handle single user object with no name', fakeAsync(() => {
      const userObject = { clientId: 'CL001', email: 'test@example.com' }; // No name property
      mockClientService.getUserDataByEmail.and.returnValue(of(userObject));

      component.fetchUser();
      tick();

      expect(component.userName).toBe('');
    }));

    it('should not set current user when getUserDataByEmail returns a single non-matching user object', fakeAsync(() => {
      const userObject = { clientId: 'CL001', name: 'Another User', email: 'another@example.com' };
      mockClientService.getUserDataByEmail.and.returnValue(of(userObject));

      component.fetchUser();
      tick();

      expect(component.currentUser).toBeNull();
      expect(component.userName).toBe('');
      expect(mockDataService.getPortfolioSummary).not.toHaveBeenCalled();
      expect(mockDataService.getWatchlist).not.toHaveBeenCalled();
    }));

    it('should handle error when fetching user data', fakeAsync(() => {
      mockClientService.getUserDataByEmail.and.returnValue(throwError(() => new Error('Fetch failed')));

      component.fetchUser();
      tick();

      expect(component.userName).toBe('');
      expect(component.currentUser).toBeNull();
    }));

    it('should not find user if array is returned but email does not match', fakeAsync(() => {
      mockClientService.getLoginStatus.and.returnValue(of({ email: 'nomatch@example.com', isLoggedIn: true }));
      mockClientService.getUserDataByEmail.and.returnValue(of(mockUserArray));

      component.fetchUser();
      tick();

      expect(component.currentUser).toBeNull();
      expect(component.userName).toBe('');
    }));
  });

  describe('fetchAccountStats', () => {
    it('should not fetch stats if clientId is not provided', () => {
      spyOn(component as any, 'fetchNews').and.stub();
      component.fetchAccountStats();
      expect(mockDataService.getPortfolioSummary).not.toHaveBeenCalled();
    });
  });

  describe('fetchNews', () => {
    it('should handle response with no articles', fakeAsync(() => {
      spyOn(component, 'fetchUser').and.stub();
      fixture.detectChanges();
      const newsReq = httpMock.expectOne(mockNewsUrl);
      newsReq.flush({ articles: null }); // No articles
      tick();
      expect(component.newsArticles.length).toBe(0);
    }));
  });

  describe('loadWatchlist', () => {
    it('should handle instrument not found in prices data', fakeAsync(() => {
      spyOn(component as any, 'fetchNews').and.stub();
      component.currentUser = { clientId: 'CL001' };
      mockDataService.getWatchlist.and.returnValue(of(['DNE'])); // Does Not Exist
      mockDataService.getInstrumentsData.and.returnValue(of([{ instrument: { instrumentId: 'AAPL' } }])); // DNE is not here

      component.loadWatchlist('CL001');
      tick();

      expect(component.watchlist.length).toBe(1);
      expect(component.watchlist[0].instrumentId).toBe('DNE');
      expect(component.watchlist[0].description).toBe('');
      expect(component.watchlist[0].askPrice).toBe('');
    }));
  });

  describe('removeInstrument', () => {
    beforeEach(() => {
        spyOn(component as any, 'fetchNews').and.stub();
    });
    it('should not remove if user is not set', () => {
      component.currentUser = null;
      spyOn(console, 'warn');
      component.removeInstrument('AAPL');
      expect(mockDataService.removeFromWatchlist).not.toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledWith('❌ Cannot remove instrument, no clientId available');
    });

    it('should remove instrument from watchlist', fakeAsync(() => {
      component.currentUser = { clientId: 'CL001' };
      component.watchlist = [{ instrumentId: 'AAPL', description: 'Apple', askPrice: 150 }];

      component.removeInstrument('AAPL');
      tick();

      expect(mockDataService.removeFromWatchlist).toHaveBeenCalledWith('CL001', 'AAPL');
    }));
  });
});
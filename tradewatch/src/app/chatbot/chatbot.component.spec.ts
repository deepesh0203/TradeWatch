import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ChatbotComponent } from './chatbot.component';
import { DataService } from '../services/data.service';
import { ClientService } from '../services/client-service.service';
import { InvestmentPreferences } from '../models/investment-preferences.model';
import { MatIconModule } from '@angular/material/icon';
describe('ChatbotComponent', () => {
  let component: ChatbotComponent;
  let fixture: ComponentFixture<ChatbotComponent>;
  let dsSpy: jasmine.SpyObj<DataService>;
  let csSpy: jasmine.SpyObj<ClientService>;

  beforeEach(async () => {
    const ds = jasmine.createSpyObj('DataService', [
      'getUserDataByEmail',
      'getPreferencesByClientId',
      'getInstrumentsData',
      'getHoldings',
      'getPortfolioSummary',
      'getRecommendations'
    ]);

    const cs = jasmine.createSpyObj('ClientService', ['getLoginStatus']);

    await TestBed.configureTestingModule({
      declarations: [ChatbotComponent],
      imports: [MatIconModule],
      providers: [
        { provide: DataService, useValue: ds },
        { provide: ClientService, useValue: cs }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatbotComponent);
    component = fixture.componentInstance;
    dsSpy = TestBed.inject(DataService) as jasmine.SpyObj<DataService>;
    csSpy = TestBed.inject(ClientService) as jasmine.SpyObj<ClientService>;
  // Safe defaults
  dsSpy.getUserDataByEmail.and.returnValue(of([]));
  dsSpy.getPreferencesByClientId.and.returnValue(of(null));
  dsSpy.getInstrumentsData.and.returnValue(of([]));
  dsSpy.getHoldings.and.returnValue(of([]));
  dsSpy.getPortfolioSummary.and.returnValue(of({ balance: 0 }));
  dsSpy.getRecommendations.and.returnValue(of({}));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggleAdvisor should toggle isOpen', () => {
    expect(component.isOpen).toBe(false);
    component.toggleAdvisor();
    expect(component.isOpen).toBe(true);
    component.toggleAdvisor();
    expect(component.isOpen).toBe(false);
  });

  describe('fetchClientData', () => {
    it('should handle no email in login status', () => {
      csSpy.getLoginStatus.and.returnValue(of({ email: '', isLoggedIn: true }));
      component.fetchClientData();
      expect(component.clientData).toBeUndefined();
    });

    it('should handle no client data returned', () => {
      csSpy.getLoginStatus.and.returnValue(of({ email: 'test@test.com', isLoggedIn: true }));
      dsSpy.getUserDataByEmail.and.returnValue(of([]));
      component.fetchClientData();
      expect(component.clientData).toBeUndefined();
    });

    it('should fetch client data and call fetchRecommendations', () => {
      csSpy.getLoginStatus.and.returnValue(of({ email: 'test@test.com', isLoggedIn: true }));
      const mockClient = [{ clientId: 'C1', name: 'John' }];
      dsSpy.getUserDataByEmail.and.returnValue(of(mockClient));

      spyOn(component, 'fetchRecommendations');

      component.fetchClientData();
      expect(component.clientData).toEqual(mockClient[0]);
      expect(component.clientId).toBe('C1');
      expect(component.fetchRecommendations).toHaveBeenCalledWith('C1');
    });

    it('should handle error in getUserDataByEmail', () => {
      csSpy.getLoginStatus.and.returnValue(of({ email: 'test@test.com', isLoggedIn: true }));
      dsSpy.getUserDataByEmail.and.returnValue(throwError(() => new Error('Error')));
      expect(() => component.fetchClientData()).not.toThrow();
    });
  });

  describe('fetchRecommendations', () => {
    const prefs: InvestmentPreferences = {
      clientId: 'C1',
      riskTolerance: 'High',
      investmentPurpose: 'Growth',
      incomeCategory: '60,001 - 80,000',
      investmentLength: '1-3 years', // mock value
      acceptedTerms: 'YES'            // must be "YES" or "NO"
    };

    it('should handle no preferences', () => {
      dsSpy.getPreferencesByClientId.and.returnValue(of(null));
      component.fetchRecommendations('C1');
      expect(dsSpy.getPreferencesByClientId).toHaveBeenCalledWith('C1');
    });

    it('should build payload and fetch recommendations', fakeAsync(() => {
      dsSpy.getPreferencesByClientId.and.returnValue(of(prefs));
      dsSpy.getInstrumentsData.and.returnValue(of([
        { instrument: { instrumentId: 'I1', categoryId: 'Cat1' }, bidPrice: 100, askPrice: 101 }
      ]));
      dsSpy.getHoldings.and.returnValue(of([{ instrumentId: 'I1', quantity: 2 }]));
      dsSpy.getPortfolioSummary.and.returnValue(of({ balance: 5000 }));
      dsSpy.getRecommendations.and.returnValue(of({ recs: ['Instrument1'] }));

      component.fetchRecommendations('C1');
      tick();

      expect(component.recommendations).toEqual({ recs: ['Instrument1'] });
    }));

    it('should handle error in getRecommendations', fakeAsync(() => {
      dsSpy.getPreferencesByClientId.and.returnValue(of(prefs));
      dsSpy.getInstrumentsData.and.returnValue(of([
        { instrument: { instrumentId: 'I1', categoryId: 'Cat1' }, bidPrice: 100, askPrice: 101 }
      ]));
      dsSpy.getHoldings.and.returnValue(of([{ instrumentId: 'I1', quantity: 2 }]));
      dsSpy.getPortfolioSummary.and.returnValue(of({ balance: 5000 }));
      dsSpy.getRecommendations.and.returnValue(throwError(() => new Error('Failed')));

      expect(() => { component.fetchRecommendations('C1'); }).not.toThrow();
      tick();
    }));
  });
});

import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { HomeComponent } from './components/home/home.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule} from '@angular/material/toolbar';
import { PortfolioComponent } from './components/portfolio/portfolio.component';
import { BuyComponent } from './components/buy/buy.component';
import { HistoryComponent } from './components/history/history.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';  // <-- Import this
import { PreferenceComponent } from './components/preference/preference.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';  // <-- Import here

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatTabsModule,MatToolbarModule,BrowserAnimationsModule,MatSelectModule,MatFormFieldModule,HttpClientTestingModule,
        RouterModule.forRoot([])
      ],
      declarations: [
        AppComponent,HomeComponent,PortfolioComponent,BuyComponent,PreferenceComponent,HistoryComponent
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'tradewatch'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('TradeWatch');
  });


});

import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ClientService } from '../../services/client-service.service';
import { DataService } from '../../services/data.service';

interface StatCard {
  title: string;
  value: string | number;
  tooltip?: string;
}

interface MarketTicker {
  symbol: string;
  price: number;
  changePercent: string;
  changeValue: string;
}

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.css']
})
export class LandingPageComponent implements OnInit {
  profileStats: StatCard[] = [
    { title: 'Net Worth', value: '$0.00' },
    { title: 'Overall Gains', value: '$0.00' },
    { title: 'Overall Returns', value: '0%' },
    { title: 'Cash Remaining', value: '$0.00' }
  ];

  // Market news
  newsArticles: { title: string; link: string; urlToImage?: string }[] = [];

  private readonly newsApiUrl = 'https://newsapi.org/v2/everything';
  private readonly newsApiKey = '0ce367a722074465a7b59f4b26b85189';

  // Market ticker
  marketData: MarketTicker[] = [
    { symbol: 'BTC-USD', price: 117354.86, changePercent: '-0.87%', changeValue: '-1034.93' },
    { symbol: 'ETH-USD', price: 4418.82, changePercent: '-2.90%', changeValue: '-131.77' },
    { symbol: 'EUR/USD', price: 1.1705, changePercent: '0.48%', changeValue: '0.0056' },
    { symbol: 'GBP/USD', price: 1.3552, changePercent: '0.17%', changeValue: '0.0022' },
    { symbol: 'AAPL', price: 231.28, changePercent: '-0.64%', changeValue: '-1.50' },
    { symbol: 'MSFT', price: 520.08, changePercent: '-0.46%', changeValue: '-2.40' },
    { symbol: 'AMZN', price: 230.7, changePercent: '0.12%', changeValue: '+0.28' }
  ];

  userName: string = '';
  watchlist: any[] = [];
  currentUser: any = null;
  clientId: string = '';

  constructor(private readonly http: HttpClient, private readonly clientService: ClientService, private readonly ds: DataService) { }

  ngOnInit(): void {
    this.fetchUser();
    this.fetchNews();
    this.ds.tradeOccurred$.subscribe(() => {
      if (this.currentUser?.clientId) {
        this.fetchAccountStats(this.currentUser.clientId);
      }
    });
    this.ds.watchlistChanged$.subscribe(() => {
      if (this.currentUser?.clientId) {
        this.loadWatchlist(this.currentUser.clientId);
      }
    });
  }

  public fetchUser(): void {
    this.clientService.getLoginStatus().subscribe(loginStatus => {
      if (loginStatus.isLoggedIn && loginStatus.email) {
        this.clientService.getUserDataByEmail(loginStatus.email).subscribe({
          next: (users: any[]) => {
            const normalized = loginStatus.email ? loginStatus.email.trim().toLowerCase() : '';

            if (Array.isArray(users)) {
              this.currentUser = users.find((user: any) => (user.email || '').toLowerCase() === normalized) || null;
            } else if (users && typeof users === 'object' && 'email' in users) {
              this.currentUser = ((users as any).email || '').toLowerCase() === normalized ? users : null;
            }
            if (this.currentUser) {
              this.userName = this.currentUser.name || '';
              this.fetchAccountStats(this.currentUser.clientId);
              this.loadWatchlist(this.currentUser.clientId);
            } else {
              this.userName = '';
            }
          },
          error: (err: any) => {
            this.userName = '';
          }
        });
      } else {
        this.userName = '';
      }
    });
  }

  public fetchAccountStats(clientId?: string) {
    if (!clientId) return;
    this.ds.getPortfolioSummary(clientId).subscribe(summary => {
      const initialInvestment = 10000; // or get from backend if available
      const netWorth = Number(summary.netWorth);
      let overallReturns = 0;
      if (initialInvestment > 0) {
        overallReturns = ((netWorth - initialInvestment) / initialInvestment) * 100;
      }
      // Update profileStats to include Overall Returns and Cash Remaining
      this.profileStats = [
        { title: 'Net Worth', value: `${netWorth.toFixed(2)}` },
        { title: 'Overall Gains', value: `${Number(summary.overallGains).toFixed(2)}` },
        { title: 'Overall Returns', value: `${overallReturns.toFixed(2)}%` },
        { title: 'Cash Remaining', value: `${Number(summary.balance).toFixed(2)}` }
      ];
    });
  }

  // Market news fetching remains the same
  private fetchNews(): void {
    const params = {
      q: 'stock market OR finance',
      language: 'en',
      sortBy: 'publishedAt',
      apiKey: this.newsApiKey
    };

    this.http.get<any>(this.newsApiUrl, { params }).subscribe({
      next: (response) => {
        if (response.articles) {
          this.newsArticles = response.articles.slice(0, 5).map((article: any) => ({
            title: article.title,
            link: article.url,
            urlToImage: article.urlToImage
          }));
        }
      },
      error: (error) => {
        console.error('Error fetching news:', error);
        // Optionally, set a default message or handle the error gracefully
      }
    });
  }

  loadWatchlist(clientId: string): void {
    console.log('Loading watchlist for clientId:', this.currentUser.clientId);

    this.ds.getWatchlist(this.currentUser.clientId).subscribe((ids: string[]) => {
      console.log('Watchlist IDs from backend:', ids);

      this.ds.getInstrumentsData().subscribe((prices: any[]) => {
        console.log('Prices from backend:', prices);

        this.watchlist = ids.map(id => {
          const instrument = prices.find(p => p.instrument.instrumentId === id);
          console.log('Mapping watchlist item:', id, '->', instrument);
          return {
            instrumentId: id,
            description: instrument ? instrument.instrument.instrumentDescription : '',
            askPrice: instrument ? instrument.askPrice : '',
          };
        });

        console.log('Final watchlist for table:', this.watchlist);
      });
    });
  }

  removeInstrument(id: string): void {
    if (!this.currentUser?.clientId) {
      console.warn('❌ Cannot remove instrument, no clientId available');
      return;
    }

    this.ds.removeFromWatchlist(this.currentUser.clientId, id).subscribe();
  }
}

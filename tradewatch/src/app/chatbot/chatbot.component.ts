import { Component, OnInit } from '@angular/core';
import { DataService } from '../services/data.service';
import { ClientService } from '../services/client-service.service';
import { InvestmentPreferences } from '../models/investment-preferences.model';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit {
  isOpen = false;
  recommendations: any;
  clientId: any;
  clientData: any;
  loginStatus: { email: string; isLoggedIn: boolean } = { email: '', isLoggedIn: false };

  constructor(private readonly ds: DataService, private readonly cs: ClientService) { }

  ngOnInit(): void {
    this.fetchClientData();
  }

  fetchClientData(): void {
    this.cs.getLoginStatus().subscribe((status: { email: string; isLoggedIn: boolean }) => {
      this.loginStatus = status;
      console.log('Login Status: ', this.loginStatus);

      const email = this.loginStatus?.email;
      if (!email) {
        console.error('No email found in login status');
        return;
      }

      this.ds.getUserDataByEmail(email).subscribe(
        (data: any[]) => {
          if (data.length > 0) {
            this.clientData = data[0];
            console.log('Client Data:', this.clientData);
            this.clientId = this.clientData.clientId;
            console.log('ClientID from ClientData', this.clientId);

            this.fetchRecommendations(this.clientId);
          } else {
            console.log('No client data found for the given email');
          }
        },
        (error: any) => {
          console.error('Error fetching client data:', error);
        }
      );
    });
  }

  toggleAdvisor() {
    this.isOpen = !this.isOpen;
  }

  fetchRecommendations(clientId: string) {
    // Step 1: get preferences
    this.ds.getPreferencesByClientId(clientId).subscribe((prefs: InvestmentPreferences | null) => {
      if (!prefs) {
        console.error('No preferences found for client', clientId);
        return;
      }

      // Step 2: get instruments
      this.ds.getInstrumentsData().subscribe((instruments: any[]) => {
        console.log('Instruments data:', instruments);

        // Step 3: get holdings
        this.ds.getHoldings(clientId).subscribe((holdingsArray: any[]) => {
          const holdings: Record<string, number> = {};
          holdingsArray.forEach((h: any) => { holdings[h.instrumentId] = h.quantity; });

          // Step 4: get balance
          this.ds.getPortfolioSummary(clientId).subscribe((summary: any) => {
            const balance = summary.balance ?? 0;

            // Step 5: build payload
            const payload = {
              client_prefs: prefs,
              holdings: holdings,
              instruments_price_list: instruments.map((inst: any) => ({
                instrument: {
                  instrumentId: inst.instrument.instrumentId,
                  categoryId: inst.instrument.categoryId,
                  minQuantity: inst.instrument.minQuantity ?? 1,
                  maxQuantity: inst.instrument.maxQuantity ?? 100
                },
                bidPrice: inst.bidPrice,
                askPrice: inst.askPrice
              })),


              balance: balance
            };
            console.log('Recommender payload:', payload);

            // Step 6: call Flask recommender
            this.ds.getRecommendations(payload).subscribe({
              next: (res: any) => this.recommendations = res,
              error: (err: any) => console.error('Error fetching recommendations', err)
            });

          });

        });

      });

    });
  }
}

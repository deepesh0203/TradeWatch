import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DataService } from '../../services/data.service';
import { ClientService } from '../../services/client-service.service';
import { PreferenceService } from '../../services/preference.service';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})
export class ReportComponent implements OnInit {
  selectedReport: string = 'trade-summary';
  tradeHistory: any[] = [];
  holdings: any[] = [];
  clientActivities: any[] = [];
  loginStatus: { email: string, isLoggedIn: boolean } = { email: '', isLoggedIn: false };



  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly ds: DataService,
    private readonly cs: ClientService,
    private readonly preferenceService: PreferenceService
  ) {}

  reports: { [key: string]: string } = {
    'trade-summary': 'This report shows an overview of all executed trades including buy/sell volumes and average prices.',
    'holdings-report': 'Holdings report displays current portfolio positions, market value, and asset allocation.',
    'client-activity': 'Displays a detailed log of all client activities including login, logout, and other actions.'
  };

  get reportDescription(): string {
    return this.reports[this.selectedReport] || '';
  }

  ngOnInit(): void {
    this.cs.getLoginStatus().subscribe(status => {
      this.loginStatus = status;
      if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
        this.fetchTradeHistory(this.loginStatus.email);
        this.fetchHoldings(this.loginStatus.email);
        this.fetchClientActivities(this.loginStatus.email);
      }
    });

    this.ds.tradeOccurred$.subscribe(() => {
      if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
        this.fetchTradeHistory(this.loginStatus.email);
        this.fetchHoldings(this.loginStatus.email);
        this.fetchClientActivities(this.loginStatus.email);
      }
    });

    this.preferenceService.preferenceUpdated$.subscribe(() => {
      if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
        this.fetchClientActivities(this.loginStatus.email);
      }
    });
  }

  fetchTradeHistory(email: string): void {
    this.ds.getUserDataByEmail(email).subscribe({
      next: (data) => {
        if (data.length > 0) {
          const clientId = data[0].clientId;
          this.ds.getOrdersByClientId(clientId).subscribe({
            next: (orders) => {
              this.tradeHistory = orders.sort((a, b) =>
                String(b.orderId ?? '').localeCompare(String(a.orderId))
              );
            },
            error: (err) => console.error('Error fetching orders:', err)
          });
        }
      },
      error: (error) => {
        console.error('Error fetching client data:', error);
      }
    });
  }

  fetchHoldings(email: string): void {
  this.ds.getUserDataByEmail(email).subscribe({
    next: (clients) => {
      if (clients.length > 0) {
        const clientId = clients[0].clientId;

        // Fetch holdings
        this.ds.getHoldings(clientId).subscribe({
          next: (holdingsArray: any[]) => {
            // Map holdings to match simplified table
            this.holdings = holdingsArray.map(h => ({
              instrumentId: h.instrumentId,
              overallQuantity: h.quantity ?? 0
            }));

            // Fetch portfolio summary (optional)
            this.ds.getPortfolioSummary(clientId).subscribe({
              next: (summary: any) => {
              },
              error: (err) => console.error('Error fetching portfolio summary:', err)
            });
          },
          error: (err) => console.error('Error fetching holdings:', err)
        });
      }
    },
    error: (err) => console.error('Error fetching client data:', err)
  });
}




  fetchClientActivities(email: string): void {
    this.ds.getUserDataByEmail(email).subscribe(clients => {
      if (clients.length > 0) {
        const clientId = clients[0].clientId;
        this.ds.getClientActivities(clientId).subscribe({
          next: (activities) => {
            this.clientActivities = activities.sort(
              (a, b) =>
                new Date(b.activityDate).getTime() -
                new Date(a.activityDate).getTime()
            );
          },
          error: (err) => console.error('Error fetching client activities:', err)
        });
      }
    });
  }

  //  Generic export method
  exportReport(tableId: string, title: string): void {
    const printContents = document.getElementById(tableId)?.innerHTML;
    const popupWin = window.open('', '_blank', 'width=900,height=700');
    if (popupWin && printContents) {
      popupWin.document.open();
      popupWin.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <style>
              table { width: 100%; border-collapse: collapse; font-size: 14px; }
              th, td { border: 1px solid #333; padding: 8px; text-align: left; }
              h3 { margin-top: 0; }
            </style>
          </head>
          <body onload="window.print();window.close()">
            <h3>${title}</h3>
            ${printContents}
          </body>
        </html>
      `);
      popupWin.document.close();
    }
  }

  generateReport() {
    this.snackBar.open(
      `Generating ${this.selectedReport.replace('-', ' ')} report...`,
      'Close',
      { duration: 3000 }
    );
  }
  
}
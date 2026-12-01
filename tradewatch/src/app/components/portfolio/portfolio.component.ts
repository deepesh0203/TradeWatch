import { Component, OnInit, Inject, PLATFORM_ID, ViewEncapsulation } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Chart, ChartData, ChartOptions, ChartType } from 'chart.js';
import { ValueFormatterParams, CellClassParams ,ColDef} from 'ag-grid-community';

import { DataService } from '../../services/data.service';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ClientService } from '../../services/client-service.service';

Chart.register(ChartDataLabels);

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.component.html',
  styleUrls: ['./portfolio.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class PortfolioComponent implements OnInit {
  isBrowser: boolean;
  pieChartType: ChartType = 'doughnut';
  today = new Date();
  loginStatus: { email: string, isLoggedIn: boolean } = { email: '', isLoggedIn: false };

  Holdings_rowData: any[] = [];
  public pieChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    cutout: '60%',
    plugins: {
      legend: {
        labels: {
          font: {
            size: 18,
            weight: 'bold'
          },
          color: '#1565c0'
        },
        position: 'right'
      },
      tooltip: {
        bodyFont: {
          size: 18,
          weight: 'bold'
        },
        titleFont: {
          size: 22,
          weight: 'bold'
        },
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.parsed;
            return `${label}: ${value.toFixed(2)}%`;
          }
        }
      },
      datalabels: {
        display: false,
        formatter: function(value: number) {
          return value != null ? value.toFixed(2) + '%' : '';
        }
      }
    }
  };

  pieChartData: ChartData<'doughnut', number[], string> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
          '#9966FF', '#FF9F40', '#C9CBCF', '#8BC34A'
        ]
      }
    ]
  };

  netWorth: number = 0;
  overallGains: number = 0;
  overallReturns: number = 0;
  remainingBalance: number = 0;
  initialInvestment: number = 0;

    constructor(
    private readonly http: HttpClient,
    @Inject(PLATFORM_ID) private readonly platformId: Object,
    private readonly ds: DataService,
    private readonly cs: ClientService
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cs.getLoginStatus().subscribe(status => {
        console.log('PortfolioComponent detected loginStatus change:', status);
        this.loginStatus = status;
        if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
          this.fetchPortfolioData(this.loginStatus.email);
        }
      });

      this.ds.tradeOccurred$.subscribe(() => {
        if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
          this.fetchPortfolioData(this.loginStatus.email);
        }
      });
    }
  }

  fetchPortfolioData(email: string) {
    this.ds.getUserDataByEmail(email).subscribe(clients => {
      if (clients.length > 0) {
        const clientId = clients[0].clientId;

        this.ds.getPortfolioSummary(clientId).subscribe(summary => {
          this.netWorth = summary.netWorth;
          this.remainingBalance = summary.balance;
          this.overallGains = summary.overallGains;
          const initialInvestment = 10000;
          this.overallReturns = initialInvestment > 0
            ? ((this.netWorth - initialInvestment) / initialInvestment) * 100
            : 0;
        });

        this.ds.getHoldings(clientId).subscribe((holdings: any[]) => {
          // Use backend holdings directly for table
          this.Holdings_rowData = holdings.filter(h => h.quantity > 0);

          // Pie chart: use instrumentId as label, and percentage of total worth as value
          const filtered = holdings.filter(h => h.quantity > 0);
          const worths = filtered.map(h => Number(h.quantity) * Number(h.executionPrice));
          const totalWorth = worths.reduce((sum, val) => sum + val, 0);
          const pieLabels = filtered.map(h => h.instrumentId);
          const pieData = worths.map(w => totalWorth > 0 ? (w / totalWorth) * 100 : 0);

          this.pieChartData.labels = pieLabels;
          this.pieChartData.datasets[0].data = pieData;
        });
      }
    });
  }

  Holdings_ColumnDefs: ColDef[] = [
    { headerName: 'Instrument', field: 'instrumentId', sortable: true, filter: true },
    { headerName: 'Description', field: 'instrumentDescription', sortable: true, filter: true },
    { headerName: 'Quantity', field: 'quantity', sortable: true, filter: true },
    {
      headerName: 'Gain/Loss %',
      field: 'gainLossPercent',
      sortable: true,
      filter: true,
      valueFormatter: (params: ValueFormatterParams) => {
        if (params.value == null) return '';
        const val = Number(params.value).toFixed(2);
        return (params.value > 0 ? '+' : '') + val + '%';
      },
      cellStyle: (params: CellClassParams) => {
        if (params.value > 0) {
          return { color: 'green', fontWeight: 'bold' };
        } else if (params.value < 0) {
          return { color: 'red', fontWeight: 'bold' };
        }
        return null; // ✅ valid
      }
    }
  ]
  defaultColDef = {
    resizable: true,
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 100
  };
}

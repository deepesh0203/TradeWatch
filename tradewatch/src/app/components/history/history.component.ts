import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import { DataService } from '../../services/data.service';
import { isPlatformBrowser } from '@angular/common';
import { ClientService } from '../../services/client-service.service';
import { OrderWithStatus } from '../../models/order-with-status';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrl: './history.component.css'
})
export class HistoryComponent implements OnInit {
  loginStatus: { email: string, isLoggedIn: boolean } = { email: '', isLoggedIn: false };
  isBrowser = false;
  rowData: OrderWithStatus[] = [];
  clientData: any;
  columnDefs: ColDef<OrderWithStatus>[] = [
    { headerName: 'Order ID', field: 'orderId', flex: 1 },
    { headerName: 'Instrument', field: 'instrumentId', flex: 1 },
    { headerName: 'Quantity', field: 'quantity', flex: 1 },
    { headerName: 'Target Price', field: 'targetPrice', flex: 1 },
    { headerName: 'Direction', field: 'direction', flex: 1 },
    
    {
      headerName: 'Status',
      field: 'status',
      cellClass: params => {
        if (params.value === 'SUCCESS') return 'status-success';
        if (params.value === 'FAILED') return 'status-failed';
        return '';
      }
    }
  ];

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: Object,
    private readonly ds: DataService,
    private readonly cs: ClientService
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  onGridReady(params: any) {
    params.api.sizeColumnsToFit();
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.cs.getLoginStatus().subscribe(status => {
        console.log('Login status:', status);
        this.loginStatus = status;
        if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
          this.fetchClientData(this.loginStatus.email);
        }
      });

      this.ds.tradeOccurred$.subscribe(() => {
        if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
          this.fetchClientData(this.loginStatus.email);
        }
      });
    }
  }

  fetchClientData(email: string): void {
    console.log('Fetching client data for email:', email);
    this.ds.getUserDataByEmail(email).subscribe({
      next: (data) => {
        console.log('User data by email:', data);
        if (data.length > 0) {
          this.clientData = data[0];
          const clientId = this.clientData.clientId;
          console.log('Fetched clientId:', clientId);
          this.ds.getOrdersByClientId(clientId).subscribe({
            next: (orders) => {
              console.log('Orders with status:', orders);
              this.rowData = orders
            },
            error: (err) => console.error('Error fetching orders:', err)
          });
        } else {
          console.log('No client data found for the given email Id');
        }
      },
      error: (error) => {
        console.error('Error fetching client data:', error);
      }
    });
  }
}

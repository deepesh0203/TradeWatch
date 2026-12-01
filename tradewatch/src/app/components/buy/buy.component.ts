import { Component, TemplateRef, ViewChild ,OnInit, ChangeDetectorRef} from '@angular/core';
import { MatTable,MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Order } from '../../models/order';
import { ClientService } from '../../services/client-service.service';

@Component({
  selector: 'app-buy',
  templateUrl: './buy.component.html',
  styleUrls: ['./buy.component.css']
})

export class BuyComponent implements OnInit {
  instrumentsData: any[] = [];
  uniqueCategories: string[] = [];
  selectedCategory = '';
  filteredData: any[] = [];
  searchTerm: string = '';
  tradeOption = '';
  priceDifferenceOK: boolean | null = null;
  sellQuantityError = false;
  clientData: any;
  loginStatus: { email: string, isLoggedIn: boolean } = { email: '', isLoggedIn: false };
  holdingsLoaded: boolean = false;
  quantityCheckError = false;
  balaceCheckError = false;
  userData: any[] = [];
  balance: number = 0;
  watchlist: string[] = [];
  displayedColumns: string[] = [
    'instrumentId',
    'instrumentDescription',
    'maxQuantity',
    'minQuantity',
    'actions'

  ];

  dataSource = new MatTableDataSource<any>([]);
  tradeFormData = { quantity: 0, targetPrice: 0 };

  holdings: Record<string, number> = {};
  clientId: any;

  @ViewChild('tradeDialog') tradeDialog!: TemplateRef<any>;
  @ViewChild(MatTable) table!: MatTable<any>;

  constructor(
    private readonly ds: DataService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
    private readonly cs: ClientService,
    private readonly cd: ChangeDetectorRef,
    private readonly router: Router
  ) { }

  ngOnInit(): void {
    this.cs.getLoginStatus().subscribe(status => {
      this.loginStatus = status;
      console.log('Login Status: ', this.loginStatus);
      if (this.loginStatus.isLoggedIn && this.loginStatus.email) {
        console.log('ENTERED IFFFF:', this.loginStatus.email);
        this.fetchClientData(this.loginStatus.email);
        this.loadWatchlist();
        this.ds.getUserDataByEmail(this.loginStatus.email).subscribe(data => {
          this.userData = data;
          this.balance = this.userData.length > 0 ? this.userData[0].balance : 0;;
          console.log('BUYYYY User Data:', this.userData);
          console.log(' BUYYY Balance:', this.balance);
        })
      }
    });
    this.ds.getInstrumentsData().subscribe((data: any[]) =>
       {
      console.log('BUYYYY Instruments Data:', data);
      this.instrumentsData = (data || []).map((item: any) => {
        const base = item && item.instrument ? item.instrument : item || {};
        return {
          ...base,
          askPrice: item?.askPrice ?? base.askPrice,
          bidPrice: item?.bidPrice ?? base.bidPrice,
          maxQuantity: item?.maxQuantity ?? base.maxQuantity,
          minQuantity: item?.minQuantity ?? base.minQuantity,
          instrumentDescription:
            base.instrumentDescription ?? item?.instrumentDescription,
          categoryId: base.categoryId ?? item?.categoryId,
        };
      });

      this.uniqueCategories = Array.from(
        new Set(this.instrumentsData.map(x => x?.categoryId).filter(Boolean))
      );

      this.filteredData = [...this.instrumentsData];
      this.dataSource.data = this.filteredData;
    });
  }

  loadWatchlist(): void {
    if (!this.clientId) return;
    this.ds.getWatchlist(this.clientId).subscribe((list: any[]) => {
      this.watchlist = list.map(item => item.instrumentId);
    });
  }
  addToWatchlist(element: any): void {
    console.log('Attempting to add to watchlist:', { clientId: this.clientId, instrumentId: element.instrumentId });

    this.ds.addToWatchlist(this.clientId, element.instrumentId).subscribe({
      next: (res) => {
        console.log('Add to watchlist success:', res);
        this.snackBar.open(res.message || 'Instrument added to watchlist!', 'Close', { duration: 2000 });
        this.loadWatchlist();
      },
      error: (err) => {
        console.error('Add to watchlist error:', err);
        const msg = err.error?.error || err.error?.message || 'Failed to add to watchlist.';
        this.snackBar.open(msg, 'Close', { duration: 2000 });
      }
    });
  }

  isInstrumentInWatchlist(instrumentId: string): boolean {
    return this.watchlist.includes(instrumentId);
  }

  fetchClientData(email: string): void {
    this.ds.getUserDataByEmail(email).subscribe(
      (data) => {
        if (data.length > 0) {
          this.clientData = data[0];
          console.log('Client  FROM BUYY:', this.clientData);
          this.clientId = this.clientData.clientId;
          console.log('ClientID from ClientData', this.clientId)
          this.loadHoldings();
        } else {
          console.log('No client data found for the given email');
        }
      },
      (error) => {
        console.error('Error fetching client data:', error);
      }
    );
  }

  private loadHoldings(): void {
    this.ds.getHoldings(this.clientId).subscribe((holdingsList: any[]) => {
      this.holdings = {};
      (holdingsList || []).forEach(h => {
        this.holdings[h.instrumentId] = h.quantity;
      });
      this.cd.detectChanges();
      this.holdingsLoaded = true;
    });
  }


  filterData(): void {
    let data = this.instrumentsData;
    if (this.selectedCategory) {
      data = data.filter(i => i.categoryId === this.selectedCategory);
    }
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const term = this.searchTerm.trim().toLowerCase();
      data = data.filter(i =>
        (i.instrumentId && i.instrumentId.toLowerCase().includes(term)) ||
        (i.instrumentDescription && i.instrumentDescription.toLowerCase().includes(term))
      );
    }
    this.filteredData = data;
    this.dataSource.data = this.filteredData;
  }

  applySearch(): void {
    this.filterData();
  }

  opentradeDialog(element: any, option: string): void {
    this.priceDifferenceOK = null;
    this.sellQuantityError = false;
    this.balaceCheckError = false;
    this.quantityCheckError = false;
    this.tradeOption = option;
    this.tradeFormData = { quantity: 0, targetPrice: 0 };
    this.dialog.open(this.tradeDialog, {
      width: '400px',
      data: element
    });
  }

  confirmtrade(element: any): void {
    if (!element) return;

    const order: Order = {
      instrumentId: element.instrumentId,
      quantity: this.tradeFormData.quantity,
      targetPrice: this.tradeFormData.targetPrice,
      direction: this.tradeOption,
      clientId: this.clientId,
      orderId: 'ORD-' + Date.now()
    };

    // Directly call backend
    this.ds.addOrder(order).subscribe({
      next: (savedOrder) => {
        this.snackBar.open(
          `✅ ${this.tradeOption === 'B' ? 'Buy' : 'Sell'} order placed successfully!`,
          'Close',
          { duration: 3000, horizontalPosition: 'right', verticalPosition: 'top', panelClass: ['success-snackbar'] }
        );

        this.ds.notifyTradeOccurred();
        this.loadHoldings();
        this.dialog.closeAll();
      },
      error: (err) => {
        // Reset all flags
        this.quantityCheckError = false;
        this.balaceCheckError = false;
        this.sellQuantityError = false;
        this.priceDifferenceOK = null;

        const backendMsg = err.error || {};
        const msgText = typeof backendMsg === 'string' ? backendMsg : backendMsg.error || '';

        console.error("RAW backend error:", err);
        console.error("Backend error message:", backendMsg);

        if (msgText.includes('Quantity not within min/max range')) {
          this.quantityCheckError = true;
        } else if (msgText.includes('Insufficient balance')) {
          this.balaceCheckError = true;
        } else if (msgText.includes('Insufficient holdings to sell')) {
          this.sellQuantityError = true;
        } else if (msgText.includes('Price difference too high')) {
          this.priceDifferenceOK = false;
        } else if (msgText.includes('Session expired')) {
          this.snackBar.open('Session expired. Please login again.', 'Close', { duration: 3000 });
          this.cs.logout(this.clientId);
          this.router.navigate(['/login']);
        } else {
          this.snackBar.open('❌ Failed to place order', 'Close', { duration: 3000 });
        }

        this.ds.notifyTradeOccurred();
      }

    });
  }

}
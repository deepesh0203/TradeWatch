import { Component, OnInit } from '@angular/core';
import { ClientService } from './services/client-service.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'TradeWatch';

  constructor(
    private cs: ClientService
  ) {}

  ngOnInit(): void {
  }
}
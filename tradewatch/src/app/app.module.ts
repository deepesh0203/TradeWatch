import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ClientRegistrationComponent } from './components/client-registration/client-registration.component';
import { ClientLoginComponent } from './components/client-login/client-login.component';
import { LandingPageComponent } from './components/landing-page/landing-page.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HomeComponent } from './components/home/home.component';
import { PortfolioComponent } from './components/portfolio/portfolio.component';
import { HistoryComponent } from './components/history/history.component';
import { BuyComponent } from './components/buy/buy.component';
import { PreferenceComponent } from './components/preference/preference.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { NgChartsModule } from 'ng2-charts';
import { AgGridModule } from 'ag-grid-angular';
import {  HttpClientModule } from '@angular/common/http';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { ProfilePopupComponent } from './components/profile-popup/profile-popup.component';
import { FirstPageComponent } from './components/first-page/first-page.component';
import { ReportComponent } from './components/report/report.component';
ModuleRegistry.registerModules([AllCommunityModule])


@NgModule({
  declarations: [
    AppComponent,
    ClientRegistrationComponent,
    ClientLoginComponent,
    LandingPageComponent,
    HomeComponent,
    PortfolioComponent,
    HistoryComponent,
    BuyComponent,
    PreferenceComponent,
    ChatbotComponent,
    ProfilePopupComponent,
    FirstPageComponent,
    ReportComponent  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    FormsModule,
    MatIconModule,
    MatNativeDateModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatCardModule,
    MatSelectModule,
    MatTabsModule,
    MatCheckboxModule,
    MatToolbarModule,
    MatTableModule,
    MatDialogModule,
    HttpClientModule,
    NgChartsModule,
    AgGridModule,
    MatSnackBarModule
    
  ],
  providers: [
    provideClientHydration(),
    provideAnimationsAsync()
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

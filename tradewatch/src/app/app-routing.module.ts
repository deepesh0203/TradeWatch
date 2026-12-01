import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientLoginComponent } from './components/client-login/client-login.component';
import { ClientRegistrationComponent } from './components/client-registration/client-registration.component';
import{ HomeComponent } from './components/home/home.component';
import { FirstPageComponent } from './components/first-page/first-page.component';
import { AgGridModule } from 'ag-grid-angular';

import { authGuard } from './guards/auth.guard';
import { LandingPageComponent } from './components/landing-page/landing-page.component';
const routes: Routes = [
  { path: '', component: FirstPageComponent },
  { path: 'login', component: ClientLoginComponent },
  { path: 'register', component: ClientRegistrationComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard]  },
  { path: 'payment', component: HomeComponent },
  { path: '**', redirectTo: '', pathMatch: 'full' }


];

@NgModule({
  imports: [
    RouterModule.forRoot(routes),
    AgGridModule
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}

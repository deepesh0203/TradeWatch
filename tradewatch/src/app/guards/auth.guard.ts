import { CanActivateFn, Router} from '@angular/router';
import { inject } from '@angular/core';
import { ClientService } from '../services/client-service.service';
export const authGuard: CanActivateFn = (route, state) => {
  const clientService = inject(ClientService);
  const router = inject(Router);
  const loginStatus = clientService.getLoginStatusValue();
  if (!loginStatus.isLoggedIn) {
    router.navigate(['/']);
    return false;
  }
  return true;
};

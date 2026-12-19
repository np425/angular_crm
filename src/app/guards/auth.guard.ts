import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Only logged-in users may open the page; others are sent to /login. */
export const authGuard: CanActivateFn = () => {
  const loggedIn = inject(AuthService).isLoggedIn();
  return loggedIn || inject(Router).createUrlTree(['/login']);
};

/** Logged-in users don't need the login page; they are sent to /companies. */
export const guestGuard: CanActivateFn = () => {
  const loggedIn = inject(AuthService).isLoggedIn();
  return !loggedIn || inject(Router).createUrlTree(['/companies']);
};

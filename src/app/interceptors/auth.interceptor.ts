import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { FIREBASE_DB_URL } from '../firebase.config';
import { AuthService } from '../services/auth.service';

/** Adds the logged-in user's token to every Realtime Database request (?auth=<token>). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).user()?.token;

  if (!token || !req.url.startsWith(FIREBASE_DB_URL)) {
    return next(req);
  }
  return next(req.clone({ setParams: { auth: token } }));
};

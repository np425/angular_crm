import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { FIREBASE_API_KEY } from '../firebase.config';
import { AuthUser } from '../models/auth-user';
import { CompanyService } from './company.service';

interface FirebaseAuthResponse {
  idToken: string;
  email: string;
  localId: string;
  /** Seconds until the token expires, as a string (normally "3600"). */
  expiresIn: string;
}

const AUTH_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';
const STORAGE_KEY = 'mini-crm-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private companyService = inject(CompanyService);

  private readonly _user = signal<AuthUser | null>(null);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  private logoutTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.restoreUser();
  }

  signup(email: string, password: string): Observable<AuthUser> {
    return this.authenticate('signUp', email, password);
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.authenticate('signInWithPassword', email, password);
  }

  logout(): void {
    clearTimeout(this.logoutTimer);
    this._user.set(null);
    localStorage.removeItem(STORAGE_KEY);
    // Don't leave the previous user's data in memory.
    this.companyService.clear();
    this.router.navigate(['/login']);
  }

  private authenticate(action: 'signUp' | 'signInWithPassword', email: string, password: string) {
    return this.http
      .post<FirebaseAuthResponse>(`${AUTH_URL}:${action}?key=${FIREBASE_API_KEY}`, {
        email,
        password,
        returnSecureToken: true,
      })
      .pipe(
        map((res) => ({
          email: res.email,
          userId: res.localId,
          token: res.idToken,
          expiresAt: Date.now() + Number(res.expiresIn) * 1000,
        })),
        tap((user) => this.setUser(user)),
      );
  }

  private setUser(user: AuthUser): void {
    this._user.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

    // Firebase tokens are valid for 1 hour; log out when it runs out.
    clearTimeout(this.logoutTimer);
    this.logoutTimer = setTimeout(() => this.logout(), user.expiresAt - Date.now());
  }

  /** Keeps the user logged in across page reloads while the token is still valid. */
  private restoreUser(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return;
    }
    try {
      const user = JSON.parse(stored) as AuthUser;
      if (user.expiresAt > Date.now()) {
        this.setUser(user);
        return;
      }
    } catch {
      // Corrupted entry: fall through and remove it.
    }
    localStorage.removeItem(STORAGE_KEY);
  }
}

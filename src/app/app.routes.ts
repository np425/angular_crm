import { Routes } from '@angular/router';
import { AuthForm } from './components/auth-form/auth-form';
import { CompanyList } from './components/company-list/company-list';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: AuthForm, canActivate: [guestGuard] },
  { path: 'companies', component: CompanyList, canActivate: [authGuard] },
  { path: '', redirectTo: 'companies', pathMatch: 'full' },
  { path: '**', redirectTo: 'companies' },
];

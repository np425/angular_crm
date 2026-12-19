import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { authErrorMessage } from '../../utils/error-messages';

@Component({
  selector: 'app-auth-form',
  imports: [ReactiveFormsModule],
  templateUrl: './auth-form.html',
})
export class AuthForm {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly mode = signal<'login' | 'signup'>('login');
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    // Firebase requires at least 6 characters.
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  invalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  toggleMode(): void {
    this.mode.update((m) => (m === 'login' ? 'signup' : 'login'));
    this.errorMessage.set(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const { email, password } = this.form.getRawValue();
    const request =
      this.mode() === 'login'
        ? this.authService.login(email, password)
        : this.authService.signup(email, password);

    request.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/companies']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(authErrorMessage(err));
      },
    });
  }
}

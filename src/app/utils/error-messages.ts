import { HttpErrorResponse } from '@angular/common/http';

/** Maps Firebase Authentication REST errors to user-facing messages. */
export function authErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse && err.status === 0) {
    return 'Nepavyko prisijungti prie serverio. Patikrinkite interneto ryšį.';
  }

  // Firebase sends e.g. { error: { message: "WEAK_PASSWORD : Password should be at least 6 characters" } }
  const raw: string = (err instanceof HttpErrorResponse && err.error?.error?.message) || '';
  const code = raw.split(' ')[0];

  switch (code) {
    case 'EMAIL_EXISTS':
      return 'Vartotojas su šiuo el. pašto adresu jau egzistuoja.';
    case 'INVALID_LOGIN_CREDENTIALS':
    case 'EMAIL_NOT_FOUND':
    case 'INVALID_PASSWORD':
      return 'Neteisingas el. pašto adresas arba slaptažodis.';
    case 'INVALID_EMAIL':
      return 'Neteisingas el. pašto adresas.';
    case 'WEAK_PASSWORD':
      return 'Slaptažodis per silpnas: mažiausiai 6 simboliai.';
    case 'USER_DISABLED':
      return 'Vartotojo paskyra užblokuota.';
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
      return 'Per daug bandymų. Pabandykite vėliau.';
    case 'OPERATION_NOT_ALLOWED':
      return 'Prisijungimas el. paštu neįjungtas Firebase nustatymuose.';
    default:
      return 'Nepavyko prisijungti. Bandykite dar kartą.';
  }
}

/** Maps Realtime Database errors to user-facing messages; `fallback` is used for anything unrecognised. */
export function dbErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.';
    }
    if (err.status === 401 || err.status === 403) {
      return 'Trūksta teisių. Prisijunkite iš naujo.';
    }
  }
  return fallback;
}

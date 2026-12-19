import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { FIREBASE_DB_URL } from '../firebase.config';
import { Company } from '../models/company';
import { dbErrorMessage } from '../utils/error-messages';

// TODO: Hide in the future
// Protected path: the database rules require a logged-in user here.
const COMPANIES_URL = `${FIREBASE_DB_URL}/secure/companies`;

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private http = inject(HttpClient);

  private readonly _companies = signal<Company[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly companies = this._companies.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    // Firebase returns null for an empty node, otherwise an object keyed by generated IDs.
    this.http.get<Record<string, Company> | null>(`${COMPANIES_URL}.json`).subscribe({
      next: (data) => {
        this._companies.set(Object.entries(data ?? {}).map(([id, company]) => ({ ...company, id })));
        this._loading.set(false);
      },
      error: (err) => {
        this._error.set(dbErrorMessage(err, 'Nepavyko užkrauti duomenų.'));
        this._loading.set(false);
      },
    });
  }

  /** Forgets loaded data, e.g. after logout. */
  clear(): void {
    this._companies.set([]);
    this._error.set(null);
  }

  add(company: Company): Observable<Company> {
    // Firebase responds with { name: <generated id> }.
    return this.http.post<{ name: string }>(`${COMPANIES_URL}.json`, company).pipe(
      map((res) => ({ ...company, id: res.name })),
      tap((saved) => this._companies.update((list) => [...list, saved])),
    );
  }

  update(id: string, company: Company): Observable<Company> {
    // PUT replaces the whole record at companies/{id}. The id is the key, so it is not sent in the body.
    const { id: _, ...body } = company;
    return this.http.put<Company>(`${COMPANIES_URL}/${id}.json`, body).pipe(
      map(() => ({ ...body, id })),
      tap((saved) => this._companies.update((list) => list.map((c) => (c.id === id ? saved : c)))),
    );
  }
}

import { Component, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Company } from '../../models/company';
import { CompanyService } from '../../services/company.service';
import { dbErrorMessage } from '../../utils/error-messages';

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule],
  templateUrl: './company-form.html',
})
export class CompanyForm {
  private fb = inject(NonNullableFormBuilder);
  private companyService = inject(CompanyService);

  readonly saved = output<{ company: Company; created: boolean }>();
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
    code: ['', Validators.pattern(/^\d+$/)],
    vatCode: ['', Validators.pattern(/^(LT)?\d+$/)],
    address: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.pattern(/^\+\d{9,11}$/)],
  });

  invalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  /** Prepares the form: empty to add a new company, or filled with an existing one to edit it. */
  open(company?: Company): void {
    this.form.reset(company);
    this.editingId.set(company?.id ?? null);
    this.errorMessage.set(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const id = this.editingId();
    const values = this.form.getRawValue();
    const request = id ? this.companyService.update(id, values) : this.companyService.add(values);

    request.subscribe({
      next: (company) => {
        this.saving.set(false);
        this.saved.emit({ company, created: !id });
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(dbErrorMessage(err, 'Nepavyko išsaugoti įmonės. Bandykite dar kartą.'));
      },
    });
  }
}

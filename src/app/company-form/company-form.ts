import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule],
  templateUrl: './company-form.html',
})
export class CompanyForm {
  private fb = inject(FormBuilder);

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

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    console.log(this.form.value);
  }
}

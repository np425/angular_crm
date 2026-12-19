import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { Company } from '../../models/company';
import { CompanyForm } from '../company-form/company-form';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-company-list',
  imports: [CompanyForm],
  templateUrl: './company-list.html',
  styleUrl: './company-list.css',
  host: { '(document:keydown.escape)': 'closePanel()' },
})
export class CompanyList implements OnInit {
  private companyService = inject(CompanyService);
  private companyForm = viewChild.required(CompanyForm);

  readonly companies = this.companyService.companies;
  readonly loading = this.companyService.loading;
  readonly error = this.companyService.error;

  readonly panelOpen = signal(false);
  readonly editing = signal(false);
  readonly successMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.companyService.load();
  }

  reload(): void {
    this.companyService.load();
  }

  openPanel(company?: Company): void {
    this.companyForm().open(company);
    this.editing.set(!!company);
    this.panelOpen.set(true);
  }

  closePanel(): void {
    // Don't close mid-request, otherwise the result would land on a hidden form.
    if (this.companyForm().saving()) {
      return;
    }
    this.panelOpen.set(false);
  }

  onSaved({ company, created }: { company: Company; created: boolean }): void {
    this.panelOpen.set(false);
    this.successMessage.set(
      `Įmonė „${company.name}“ sėkmingai ${created ? 'išsaugota' : 'atnaujinta'}.`,
    );
  }
}

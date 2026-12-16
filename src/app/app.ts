import { Component } from '@angular/core';
import { CompanyForm } from './company-form/company-form';

@Component({
  imports: [CompanyForm],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}

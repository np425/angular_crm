import { Component } from '@angular/core';
import { CompanyList } from './components/company-list/company-list';

@Component({
  imports: [CompanyList],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}

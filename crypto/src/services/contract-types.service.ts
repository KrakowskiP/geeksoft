import { Injectable, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContractTypesService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/contract-types.json';
  private contractTypesSignal: WritableSignal<any[]> = signal([]);

  constructor(private http: HttpClient) {
    this.loadContractTypes();
  }

  private loadContractTypes(): void {
    this.http.get<any>(this.apiUrl).subscribe((data) => {
      this.contractTypesSignal.set(
        Array.isArray(data) ? data : data.data || [],
      );
    });
  }

  getContractTypes(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getContractTypesSignal(): WritableSignal<any[]> {
    return this.contractTypesSignal;
  }
}

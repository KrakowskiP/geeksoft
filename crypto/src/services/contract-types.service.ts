import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { ContractType } from '../interfaces/contractType.interface';

@Injectable({
  providedIn: 'root',
})
export class ContractTypesService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/contract-types.json';
  private contractTypes: WritableSignal<ContractType[]> = signal([]);
  private http = inject(HttpClient);

  constructor() {
    this.loadContractTypes();
  }

  private loadContractTypes(): void {
    this.http.get<ContractType[]>(this.apiUrl).subscribe((response) => {
      this.contractTypes.set(response);
    });
  }

  public getContractTypes(): WritableSignal<ContractType[]> {
    return this.contractTypes;
  }
}

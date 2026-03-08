import { Injectable, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContractType } from '../interfaces/contractType.interface';

@Injectable({
  providedIn: 'root',
})
export class ContractTypesService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/contract-types.json';
  private contractTypes: WritableSignal<ContractType[]> = signal([]);

  constructor(private http: HttpClient) {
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

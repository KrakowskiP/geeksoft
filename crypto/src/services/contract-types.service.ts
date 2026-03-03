import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContractTypesService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/contract-types.json';

  constructor(private http: HttpClient) {}

  getContractTypes(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}

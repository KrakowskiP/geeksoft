import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrderDataService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/order-data.json';

  constructor(private http: HttpClient) {}

  getOrderData(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}

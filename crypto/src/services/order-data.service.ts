import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderData } from '../interfaces/orderData.interface';

@Injectable({
  providedIn: 'root',
})
export class OrderDataService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/order-data.json';

  constructor(private http: HttpClient) {}

  getOrderData(): Observable<OrderData[]> {
    return this.http.get<OrderData[]>(this.apiUrl);
  }
}

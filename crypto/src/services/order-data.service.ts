import { Injectable, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderData } from '../interfaces/orderData.interface';

@Injectable({
  providedIn: 'root',
})
export class OrderDataService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/order-data.json';
  private orderDataSignal: WritableSignal<OrderData[]> = signal([]);

  constructor(private http: HttpClient) {
    this.loadOrderData();
  }

  private loadOrderData(): void {
    this.http.get<{ data: OrderData[] }>(this.apiUrl).subscribe((response) => {
      this.orderDataSignal.set(response.data);
    });
  }

  getOrderData(): Observable<{ data: OrderData[] }> {
    return this.http.get<{ data: OrderData[] }>(this.apiUrl);
  }

  getOrderDataSignal(): WritableSignal<OrderData[]> {
    return this.orderDataSignal;
  }
}

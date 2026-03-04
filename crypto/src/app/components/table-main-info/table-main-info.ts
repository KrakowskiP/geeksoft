import {
  Component,
  inject,
  input,
  OnInit,
  signal,
  WritableSignal,
} from '@angular/core';
import { OrderData } from '../../../interfaces/orderData.interface';
import { OrderDataService } from '../../../services/order-data.service';

export interface GroupedOrderData {
  symbol: string;
  orderCount: number;
  averageOpenPrice: number;
  totalSwap: number;
  totalProfit: number;
  totalSize: number;
}

@Component({
  selector: 'app-table-main-info',
  imports: [],
  templateUrl: './table-main-info.html',
  styleUrl: './table-main-info.scss',
})
export class TableMainInfo implements OnInit {
  symbol = input.required<string>();
  public orderData: WritableSignal<OrderData[]> = signal([]);

  private orderDataService: OrderDataService = inject(OrderDataService);

  ngOnInit(): void {
    this.getOrderData();
  }

  private getOrderData(): void {
    this.orderDataService
      .getOrderData()
      .subscribe((item) => this.orderData.set(item.data));
  }

  public getSumOfSizesBySymbol() {
    const orders = this.orderData().filter(
      (order) => order.symbol === this.symbol(),
    );
    return orders.reduce((sum, order) => sum + order.size, 0);
  }
}

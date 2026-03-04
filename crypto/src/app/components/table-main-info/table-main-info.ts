import {
  Component,
  computed,
  inject,
  input,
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
export class TableMainInfo {
  symbol = input.required<string>();
  private orderDataService: OrderDataService = inject(OrderDataService);

  orderData = this.orderDataService.getOrderDataSignal();

  filteredOrders = computed(() =>
    this.orderData().filter((order) => order.symbol === this.symbol()),
  );

  public getSumOfSizesBySymbol(): number {
    return this.filteredOrders().reduce((sum, order) => sum + order.size, 0);
  }

  public getAverageOpenPrice(): number {
    const orders = this.filteredOrders();
    if (orders.length === 0) return 0;
    return (
      orders.reduce((sum, order) => sum + order.openPrice, 0) / orders.length
    );
  }

  public getTotalSwap(): number {
    return this.filteredOrders().reduce((sum, order) => sum + order.swap, 0);
  }

  public getTotalProfit(): number {
    return this.filteredOrders().reduce((sum, order) => sum, 0);
  }
}

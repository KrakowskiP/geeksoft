import { Component, input } from '@angular/core';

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
}

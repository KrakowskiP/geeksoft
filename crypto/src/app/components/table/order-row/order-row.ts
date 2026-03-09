import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Instrument } from '../../../../interfaces/instrument.interface';
import { OrderData } from '../../../../interfaces/orderData.interface';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[app-order-row]',
  imports: [MatIconModule, CommonModule, DecimalPipe],
  standalone: true,
  templateUrl: './order-row.html',
  styleUrl: './order-row.scss',
})
export class OrderRow {
  order = input.required<OrderData>();
  instrument = input.required<Instrument>();
  profit = input.required<number>();
  remove = output<void>();
}

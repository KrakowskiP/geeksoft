import {
  Component,
  inject,
  OnInit,
  signal,
  WritableSignal,
} from '@angular/core';
import { Instrument } from '../../../interfaces/instrument.interface';
import { OrderData } from '../../../interfaces/orderData.interface';
import { InstrumentsService } from '../../../services/instruments.service';
import { OrderDataService } from '../../../services/order-data.service';
import { TableMainInfo } from '../table-main-info/table-main-info';

@Component({
  selector: 'app-table',
  imports: [TableMainInfo],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table implements OnInit {
  private instrumentsService: InstrumentsService = inject(InstrumentsService);
  private orderDataService: OrderDataService = inject(OrderDataService);

  public instruments: WritableSignal<Instrument[]> = signal([]);
  public orderData: WritableSignal<OrderData[]> = signal([]);

  ngOnInit(): void {
    this.getInstruments();
    this.getOrderData();
  }

  private getInstruments(): void {
    this.instrumentsService
      .getInstruments()
      .subscribe((data) => this.instruments.set(data));
  }

  private getOrderData(): void {
    this.orderDataService
      .getOrderData()
      .subscribe((data) => this.orderData.set(data));
  }
}

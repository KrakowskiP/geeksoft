import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  EventEmitter,
  inject,
  input,
  Output,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Instrument } from '../../../../interfaces/instrument.interface';
import { OrderData } from '../../../../interfaces/orderData.interface';
import { ProfitService } from '../../../../services/calculation-service';
import { ContractTypesService } from '../../../../services/contract-types.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[app-instrument-row]',
  imports: [MatIconModule, CommonModule],
  templateUrl: './instrument-row.html',
  standalone: true,
  styleUrl: './instrument-row.scss',
})
export class InstrumentRow {
  orders = input<OrderData[]>([]);
  instrument = input<Instrument>({} as Instrument);
  expanded = input<boolean>();

  @Output() handleExpand = new EventEmitter<void>();
  @Output() removeInstrument = new EventEmitter<string>();

  private contractTypesService: ContractTypesService =
    inject(ContractTypesService);
  private profitService: ProfitService = inject(ProfitService);

  contractSize = this.contractTypesService.getContractTypes();

  sumOfSizes = computed(() => {
    return this.orders().reduce((sum, order) => sum + order.size, 0);
  });

  averageOpenPrice = computed(() => {
    return (
      this.orders().reduce((sum, order) => sum + order.openPrice, 0) /
      this.orders().length
    );
  });

  totalSwap = computed(() => {
    return this.orders().reduce((sum, order) => sum + order.swap, 0);
  });

  instrumentProfit = computed(() => {
    return this.profitService.getInstrumentProfit(
      this.orders(),
      this.instrument(),
    );
  });
}

import { Component, inject } from '@angular/core';
import { InstrumentsService } from '../../../services/instruments.service';
import { TableMainInfo } from '../table-main-info/table-main-info';

@Component({
  selector: 'app-table',
  imports: [TableMainInfo],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table {
  private instrumentsService: InstrumentsService = inject(InstrumentsService);

  instruments = this.instrumentsService.getInstrumentsSignal();
}

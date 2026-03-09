import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter } from 'rxjs/internal/operators/filter';
import { Instrument } from '../../../interfaces/instrument.interface';
import { OrderData } from '../../../interfaces/orderData.interface';
import { ProfitService } from '../../../services/calculation-service';
import { ContractTypesService } from '../../../services/contract-types.service';
import { InstrumentsService } from '../../../services/instruments.service';
import { OrderDataService } from '../../../services/order-data.service';
import { WebsocketService } from '../../../services/websocket.service';
import { ConfirmationDialog } from '../confimation-dialog/confirmation-dialog.component';
import { InstrumentRow } from './instrument-row/instrument-row';
import { OrderRow } from './order-row/order-row';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [InstrumentRow, CommonModule, MatDialogModule, OrderRow],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table implements OnInit {
  private instrumentsService: InstrumentsService = inject(InstrumentsService);
  private orderDataService: OrderDataService = inject(OrderDataService);
  private dialog: MatDialog = inject(MatDialog);
  private snackBar: MatSnackBar = inject(MatSnackBar);
  private websocketService: WebsocketService = inject(WebsocketService);
  private contractTypesService: ContractTypesService =
    inject(ContractTypesService);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);
  private profitService: ProfitService = inject(ProfitService);
  private destroyRef: DestroyRef = inject(DestroyRef);

  instruments = this.instrumentsService.getInstruments();
  orderData = this.orderDataService.getOrderData();
  contractSize = this.contractTypesService.getContractTypes();

  expandedSymbols = new Set<string>();

  ngOnInit(): void {
    this.websocketService.connect(
      'wss://webquotes.geeksoft.pl/websocket/quotes',
    );

    this.websocketService.quotes$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.cd.detectChanges();
      });
  }

  public filteredOrders(symbol: string): OrderData[] {
    return this.orderData().filter((order) => order.symbol === symbol);
  }

  public handleExpand(symbol: string): void {
    if (this.expandedSymbols.has(symbol)) {
      this.expandedSymbols.delete(symbol);
    } else {
      this.expandedSymbols.add(symbol);
    }
  }

  public isExpanded(symbol: string): boolean {
    return this.expandedSymbols.has(symbol);
  }

  public openRemoveInstrumentDialog(symbol: string): void {
    const filteredOrders = this.filteredOrders(symbol);

    const dialogRef = this.dialog.open(ConfirmationDialog, {
      width: '400px',
      data: {
        title: 'Potwierdź usunięcie',
        message: `Czy na pewno chcesz usunąć to zlecenie?`,
      },
    });

    dialogRef
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this._removeInstrument(symbol);
        this.orderData.set(
          this.orderData().filter((order) => order.symbol !== symbol),
        );

        this.snackBar.open(
          `Zamknięto zlecenie nr ${filteredOrders
            .map((order) => order.id)
            .join(', ')}`,
          '',

          {
            duration: 3000,
          },
        );
      });
  }

  private _removeInstrument(symbol: string): void {
    this.instruments.set(
      this.instruments().filter((instrument) => instrument.symbol !== symbol),
    );

    this.websocketService.unsubscribe([symbol]);
  }

  public openRemoveOrderDataDialog(id: number, symbol: string): void {
    const orderData = this.orderData();

    const dialogRef = this.dialog.open(ConfirmationDialog, {
      width: '400px',
      data: {
        title: 'Potwierdź usunięcie',
        message: `Czy na pewno chcesz usunąć to zlecenie?`,
      },
    });

    dialogRef
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.orderData.set(this.orderData().filter((order) => order.id !== id));

        if (orderData.find((order) => order.symbol === symbol)) {
          this._removeInstrument(symbol);
        }
        this.snackBar.open(`Zamknięto zlecenie nr ${id}`, '', {
          duration: 3000,
        });
      });
  }

  public getProfit(order: OrderData, instrument: Instrument): number {
    return this.profitService.getProfit(order, instrument);
  }
}

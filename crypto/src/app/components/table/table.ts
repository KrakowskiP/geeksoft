import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter } from 'rxjs/internal/operators/filter';
import { Instrument } from '../../../interfaces/instrument.interface';
import { OrderData } from '../../../interfaces/orderData.interface';
import { ContractTypesService } from '../../../services/contract-types.service';
import { InstrumentsService } from '../../../services/instruments.service';
import { OrderDataService } from '../../../services/order-data.service';
import { WebsocketService } from '../../../services/websocket.service';
import { ConfirmationDialog } from '../confimation-dialog/confirmation-dialog.component';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatBadgeModule],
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

  instruments = this.instrumentsService.getInstruments();
  orderData = this.orderDataService.getOrderData();
  contractSize = this.contractTypesService.getContractTypes();

  expandedSymbols = new Set<string>();

  ngOnInit(): void {
    this.websocketService.connect(
      'wss://webquotes.geeksoft.pl/websocket/quotes',
    );

    this.websocketService.quotes$.subscribe(() => {
      this.cd.detectChanges();
    });
  }

  public filteredOrders(symbol: string): OrderData[] {
    return this.orderData().filter((order) => order.symbol === symbol);
  }

  public getSymbolsLength(symbol: string): number {
    return this.filteredOrders(symbol).length;
  }

  public getSumOfSizesBySymbol(symbol: string): number {
    return this.filteredOrders(symbol).reduce(
      (sum, order) => sum + order.size,
      0,
    );
  }

  public getAverageOpenPrice(symbol: string): number {
    const orders = this.filteredOrders(symbol);
    if (orders.length === 0) return 0;
    return (
      orders.reduce((sum, order) => sum + order.openPrice, 0) / orders.length
    );
  }

  public getTotalSwap(symbol: string): number {
    return this.filteredOrders(symbol).reduce(
      (sum, order) => sum + order.swap,
      0,
    );
  }

  public toggle(symbol: string): void {
    this.expandedSymbols.has(symbol)
      ? this.expandedSymbols.delete(symbol)
      : this.expandedSymbols.add(symbol);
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
    const quote = this.websocketService.getQuote(order.symbol);
    if (!quote) return 0;

    const priceBid = quote.b;
    const openPrice = order.openPrice;
    const size = order.size;

    const contractSize =
      this.contractSize().find(
        (c) => c.contractType === instrument.contractType,
      )?.contractSize || 0;

    const sideMultiplier = order.side === 'BUY' ? 1 : -1;

    return (priceBid - openPrice) * size * contractSize * sideMultiplier;
  }

  public getInstrumentProfit(symbol: string, instrument: Instrument): number {
    return this.filteredOrders(symbol).reduce(
      (sum, order) => sum + this.getProfit(order, instrument),
      0,
    );
  }
}

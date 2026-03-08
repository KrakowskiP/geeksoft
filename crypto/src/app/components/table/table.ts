import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, effect, ChangeDetectorRef } from '@angular/core';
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

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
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
  private cd = inject(ChangeDetectorRef);

  instruments = this.instrumentsService.getInstruments();
  orderData = this.orderDataService.getOrderData();
  contractSize = this.contractTypesService.getContractTypes();

  ngOnInit(): void {
    this.websocketService.connect(
      'wss://webquotes.geeksoft.pl/websocket/quotes',
    );

    this.websocketService.quotes$.subscribe(() => {
      this.cd.detectChanges();
    });
  }

  expandedSymbols = new Set<string>();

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

  public getTotalProfit(): number {
    return 0;
  }

  public toggle(symbol: string): void {
    if (this.expandedSymbols.has(symbol)) {
      this.expandedSymbols.delete(symbol);
    } else {
      this.expandedSymbols.add(symbol);
    }
  }

  public isExpanded(symbol: string): boolean {
    return this.expandedSymbols.has(symbol);
  }

  public removeInstrument(symbol: string): void {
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
        this.instruments.set(
          this.instruments().filter(
            (instrument) => instrument.symbol !== symbol,
          ),
        );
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

  public removeOrderData(id: number): void {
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

        this.snackBar.open(`Zamknięto zlecenie nr ${id}`, '', {
          duration: 3000,
        });
      });
  }

  public getProfit(
    symbol: string,
    orderData: OrderData,
    instrument: Instrument,
  ): number {
    // (priceBid - openPrice) * size * contractSize * sideMultiplier

    let priceBid = this.websocketService.getQuote(symbol)?.b || 0;
    let openPrice = orderData.openPrice;
    let size = orderData.size;
    let contractSize = this.contractSize().find(
      (contract) => contract.contractType === instrument.contractType,
    )?.contractSize;
    let sideMultiplier = orderData.side === 'BUY' ? 1 : -1;
    return (priceBid - openPrice) * size * (contractSize || 0) * sideMultiplier;
  }
}

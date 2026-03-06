import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { filter } from 'rxjs/internal/operators/filter';
import { MatSnackBar } from '@angular/material/snack-bar';
import { OrderData } from '../../../interfaces/orderData.interface';
import { InstrumentsService } from '../../../services/instruments.service';
import { OrderDataService } from '../../../services/order-data.service';
import { ConfirmationDialog } from '../confimation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table {
  private instrumentsService: InstrumentsService = inject(InstrumentsService);
  private orderDataService: OrderDataService = inject(OrderDataService);
  private dialog: MatDialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  instruments = this.instrumentsService.getInstrumentsSignal();
  orderData = this.orderDataService.getOrderDataSignal();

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
}

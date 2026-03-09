import { inject, Injectable } from '@angular/core';
import { Instrument } from '../interfaces/instrument.interface';
import { OrderData } from '../interfaces/orderData.interface';
import { ContractTypesService } from './contract-types.service';
import { WebsocketService } from './websocket.service';

@Injectable({
  providedIn: 'root',
})
export class ProfitService {
  private contractTypesService: ContractTypesService =
    inject(ContractTypesService);
  private websocketService: WebsocketService = inject(WebsocketService);

  contractSize = this.contractTypesService.getContractTypes();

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

  public getInstrumentProfit(
    orders: OrderData[],
    instrument: Instrument,
  ): number {
    return orders.reduce(
      (sum, order) => sum + this.getProfit(order, instrument),
      0,
    );
  }
}

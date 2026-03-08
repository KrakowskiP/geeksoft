export interface OrderData {
  openTime: number;
  openPrice: number;
  swap: number;
  id: number;
  symbol: string;
  side: 'BUY' | 'SELL';
  size: number;
  profit?: number;
}

import { Quote } from './quotes.interface';

export interface WebsocketResponse {
  p: string;
  d: Quote[];
}

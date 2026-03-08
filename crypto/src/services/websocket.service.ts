import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Quote } from '../interfaces/quotes.interface';
import { WebsocketResponse } from '../interfaces/websocket.interface';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private socket$: WebSocketSubject<any> | null = null;

  private _quotes$ = new BehaviorSubject<Record<string, Quote>>({});

  public readonly quotes$: Observable<Record<string, Quote>> =
    this._quotes$.asObservable();
  public getQuote(symbol: string): Quote {
    return this._quotes$.getValue()[symbol];
  }

  connect(url: string): void {
    if (this.socket$) {
      return;
    }

    this.socket$ = webSocket({ url });

    this.socket$.subscribe({
      next: (message: WebsocketResponse) => this.handleMessage(message),
      error: (err) => console.error('WebSocket error', err),
      complete: () => {
        console.warn('WebSocket closed by server');
        this.socket$ = null;
      },
    });
  }

  subscribe(symbols: string[]): void {
    if (!this.socket$) {
      throw new Error('WebSocket not connected');
    }

    const event = { p: '/subscribe/addlist', d: symbols };
    this.socket$.next(event);
  }

  unsubscribe(symbols: string[]): void {
    if (!this.socket$) {
      throw new Error('WebSocket not connected');
    }

    const event = { p: '/subscribe/removelist', d: symbols };
    this.socket$.next(event);
  }

  private handleMessage(msg: WebsocketResponse): void {
    if (msg.p === '/quotes/subscribed' && Array.isArray(msg.d)) {
      const current = this._quotes$.getValue();
      const updated: Record<string, Quote> = { ...current };
      for (const q of msg.d) {
        updated[q.s] = q;
      }
      this._quotes$.next(updated);
    }
  }
}

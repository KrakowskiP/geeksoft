import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { Instrument } from '../interfaces/instrument.interface';
import { WebsocketService } from './websocket.service';

@Injectable({
  providedIn: 'root',
})
export class InstrumentsService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/instruments.json';
  private instrumentsSignal: WritableSignal<Instrument[]> = signal([]);

  constructor(
    private http: HttpClient,
    private websocketService: WebsocketService,
  ) {
    this.loadInstruments();
  }

  private loadInstruments(): void {
    this.http.get<Instrument[]>(this.apiUrl).subscribe((response) => {
      this.instrumentsSignal.set(response);
      this.websocketService.subscribe(response.map((i) => i.symbol));
    });
  }

  getInstruments(): WritableSignal<Instrument[]> {
    return this.instrumentsSignal;
  }
}

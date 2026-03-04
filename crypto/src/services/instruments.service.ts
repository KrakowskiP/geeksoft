import { Injectable, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Instrument } from '../interfaces/instrument.interface';

@Injectable({
  providedIn: 'root',
})
export class InstrumentsService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/instruments.json';
  private instrumentsSignal: WritableSignal<Instrument[]> = signal([]);

  constructor(private http: HttpClient) {
    this.loadInstruments();
  }

  private loadInstruments(): void {
    this.http.get<Instrument[]>(this.apiUrl).subscribe((data) => {
      this.instrumentsSignal.set(data);
    });
  }

  getInstruments(): Observable<Instrument[]> {
    return this.http.get<Instrument[]>(this.apiUrl);
  }

  getInstrumentsSignal(): WritableSignal<Instrument[]> {
    return this.instrumentsSignal;
  }
}

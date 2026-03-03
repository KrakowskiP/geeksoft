import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Instrument } from '../interfaces/instrument.interface';

@Injectable({
  providedIn: 'root',
})
export class InstrumentsService {
  private apiUrl = 'https://geeksoft.pl/assets/2026-task/instruments.json';

  constructor(private http: HttpClient) {}

  getInstruments(): Observable<Instrument[]> {
    return this.http.get<Instrument[]>(this.apiUrl);
  }
}

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { Rezervacija } from '../models/rezervacija';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
private uri = 'http://localhost:4000/reservations';
  private http = inject(HttpClient);

  constructor() { }

  // Kreiranje nove rezervacije
  createReservation(data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.uri}/create`, data);
  }

  // Dohvatanje rezervacija za jednog turistu
  getTuristaReservations(turistaId: string): Observable<Rezervacija[]> {
    return this.http.get<Rezervacija[]>(`${this.uri}/turista/${turistaId}`);
  }

  // Dohvatanje rezervacija za vlasnika
  getOwnerReservations(ownerId: string): Observable<Rezervacija[]> {
    return this.http.get<Rezervacija[]>(`${this.uri}/owner/${ownerId}`);
  }

  // Obrada rezervacije
  processReservation(reservationId: string, akcija: 'potvrdi' | 'odbij', komentar: string,ownerId: string): Observable<{ message: string }> {
    const data = {
      reservationId: reservationId,
      akcija: akcija,
      komentar_odbijanja: komentar,
      ownerId: ownerId // Za proveru vlasnistva na backendu
    };
    return this.http.put<{ message: string }>(`${this.uri}/process`, data);
  }
}

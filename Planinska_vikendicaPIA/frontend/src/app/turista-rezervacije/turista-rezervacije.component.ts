import { Component, inject, OnInit } from '@angular/core';
import { Rezervacija } from '../models/rezervacija';
import { Korisnik } from '../models/korisnik';
import { Router } from '@angular/router';
import { ReservationService } from '../services/reservation.service';
import { CommonModule } from '@angular/common';
import { Vikendica } from '../models/vikendica';

@Component({
  selector: 'app-turista-rezervacije',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './turista-rezervacije.component.html',
  styleUrl: './turista-rezervacije.component.css'
})
export class TuristaRezervacijeComponent implements OnInit {

  private reservationServis = inject(ReservationService);
  private router = inject(Router);

  ulogovanTurista: Korisnik | null = null;
  poruka: string = "";

  // Prikazujemo samo trenutne, kako je trazeno minimalnim zahtevima
  trenutneRezervacije: Rezervacija[] = [];

  backendUrl = 'http://localhost:4000/uploads/';

  ngOnInit(): void {
    // 1. Proveri ko je ulogovan
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip !== 'turista') {
        this.router.navigate(['']);
        return;
      }
      this.ulogovanTurista = korisnik;
      // 2. Dohvati rezervacije
      this.dohvatiRezervacije();
    } else {
      this.router.navigate(['']);
    }
  }

  dohvatiRezervacije() {
    if (!this.ulogovanTurista) return;

    this.reservationServis.getTuristaReservations(this.ulogovanTurista._id).subscribe({
      next: (sveRezervacije) => {

        const danas = new Date();
        // Postavljamo vreme na pocetak dana da bismo ukljucili i danasnji dan
        danas.setHours(0, 0, 0, 0);

        // 3. Filtriraj samo "trenutne"
        // Trenutne su one koje su 'neobradjene' ili 'potvrdjene'
        // I ciji je datum kraja *nakon* pocetka danasnjeg dana
        this.trenutneRezervacije = sveRezervacije.filter(rez =>
          (rez.status === 'neobradjena' || rez.status === 'potvrdjena') &&
          (new Date(rez.datum_do) >= danas)
        );

        // Sortiraj ih da najskoriji datumi budu prvi
        this.trenutneRezervacije.sort((a, b) =>
          new Date(a.datum_od).getTime() - new Date(b.datum_od).getTime()
        );

      },
      error: (err) => {
        this.poruka = "Greška pri dohvatanju rezervacija.";
      }
    });
  }

  // Pomocna funkcija da znamo kako da obojimo status
  getStatusClass(status: string) {
    if (status === 'potvrdjena') return 'status-potvrdjena';
    if (status === 'neobradjena') return 'status-neobradjena';
    return '';
  }

  // Proverava da li je vikendica ucitana kao objekat
  isVikendicaObj(v: Vikendica | string): v is Vikendica {
    return typeof v === 'object' && v !== null;
  }

  // Vraca URL slike
  getVikendicaSliku(v: Vikendica | string): string {
    if (this.isVikendicaObj(v) && v.slike && v.slike.length > 0) {
      return this.backendUrl + v.slike[0];
    }
    // Vrati neku podrazumevanu sliku ako nema slike
    return 'https://placehold.co/100x100?text=Nema+Slike';
  }

  // Vraca Naziv
  getVikendicaNaziv(v: Vikendica | string): string {
    if (this.isVikendicaObj(v)) {
      return v.naziv;
    }
    return 'N/A (obrisana)';
  }

  // Vraca Mesto
  getVikendicaMesto(v: Vikendica | string): string {
    if (this.isVikendicaObj(v)) {
      return v.mesto;
    }
    return 'N/A';
  }

}

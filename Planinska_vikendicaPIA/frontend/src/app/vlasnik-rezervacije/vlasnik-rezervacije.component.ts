import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReservationService } from '../services/reservation.service';
import { Router } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { Rezervacija } from '../models/rezervacija';

@Component({
  selector: 'app-vlasnik-rezervacije',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vlasnik-rezervacije.component.html',
  styleUrl: './vlasnik-rezervacije.component.css'
})
export class VlasnikRezervacijeComponent implements OnInit {

  private reservationServis = inject(ReservationService);
  private router = inject(Router);

  ulogovanVlasnik: Korisnik | null = null;
  poruka: string = "";
  porukaBoja: string = 'red';

  // Specifikacija trazi da vlasnik vidi *sve* neobradjene
  neobradjeneRezervacije: Rezervacija[] = [];

  // Za cuvanje komentara za odbijanje [key = reservation._id]
  komentariOdbijanja: { [key: string]: string } = {};

  ngOnInit(): void {
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip !== 'vlasnik') {
        this.router.navigate(['']);
        return;
      }
      this.ulogovanVlasnik = korisnik;
      this.dohvatiRezervacije();
    } else {
      this.router.navigate(['']);
    }
  }

  dohvatiRezervacije() {
    if (!this.ulogovanVlasnik) return;

    this.reservationServis.getOwnerReservations(this.ulogovanVlasnik._id).subscribe({
      next: (sveRezervacije) => {
        // Filtriramo samo one koje cekaju obradu
        this.neobradjeneRezervacije = sveRezervacije.filter(
          rez => rez.status === 'neobradjena'
        );

        // Inicijalizujemo polja za komentare
        this.komentariOdbijanja = {};
        this.neobradjeneRezervacije.forEach(rez => {
          this.komentariOdbijanja[rez._id] = ""; // Prazan string
        });
      },
      error: (err) => {
        this.poruka = "Greška pri dohvatanju rezervacija.";
        this.porukaBoja = 'red';
      }
    });
  }

  potvrdi(rezervacijaId: string) {
    if (!this.ulogovanVlasnik) return;
    this.poruka = ""; // Ocisti poruku

    this.reservationServis.processReservation(
      rezervacijaId,
      'potvrdi',
      '', // Komentar nije potreban
      this.ulogovanVlasnik._id
    ).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';
        this.dohvatiRezervacije(); // Ponovo ucitaj listu
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri obradi.";
        this.porukaBoja = 'red';
      }
    });
  }

  odbij(rezervacijaId: string) {
    if (!this.ulogovanVlasnik) return;
    this.poruka = ""; // Ocisti poruku

    const komentar = this.komentariOdbijanja[rezervacijaId];

    // Provera da li je komentar unet
    if (!komentar || komentar.trim() === '') {
      this.poruka = "Morate uneti razlog (komentar) odbijanja.";
      this.porukaBoja = 'red';
      return;
    }

    this.reservationServis.processReservation(
      rezervacijaId,
      'odbij',
      komentar,
      this.ulogovanVlasnik._id
    ).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';
        this.dohvatiRezervacije(); // Ponovo ucitaj listu
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri obradi.";
        this.porukaBoja = 'red';
      }
    });
  }

  // Pomocne funkcije (iste kao kod turiste)
  isTuristaObj(t: any): t is { ime: string, prezime: string } {
    return typeof t === 'object' && t !== null && t.ime;
  }

  isVikendicaObj(v: any): v is { naziv: string } {
    return typeof v === 'object' && v !== null && v.naziv;
  }

}

import { Component, inject, OnInit } from '@angular/core';
import { Korisnik } from '../models/korisnik';
import { Vikendica } from '../models/vikendica';
import { ReservationService } from '../services/reservation.service';
import { CottageService } from '../services/cottage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-turista-detalji-vikendice',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './turista-detalji-vikendice.component.html',
  styleUrl: './turista-detalji-vikendice.component.css'
})
export class TuristaDetaljiVikendiceComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cottageServis = inject(CottageService);
  private reservationServis = inject(ReservationService); // Novi servis

  vikendica: Vikendica | null = null;
  ulogovanTurista: Korisnik | null = null;
  backendUrl = 'http://localhost:4000/uploads/';
  poruka: string = ""; // Za greske ili uspeh
  porukaBoja: string = 'red'; // 'red' ili 'green'

  // Forma za rezervaciju
  trenutniKorak = 1;

  // Podaci forme
  datum_od: string = "";
  datum_do: string = "";
  broj_odraslih: number = 1;
  broj_dece: number = 0;
  broj_kreditne_kartice: string = "";
  dodatni_zahtevi: string = "";

  // Za pregled u Koraku 2
  proproracunata_cena: number = 0;
  broj_nocenja: number = 0;

  ngOnInit(): void {
    // 1. Proveri ko je ulogovan
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip !== 'turista') {
        this.router.navigate(['']); // Nije turista
        return;
      }
      this.ulogovanTurista = korisnik;
      // Popuni broj kartice iz profila
      this.broj_kreditne_kartice = korisnik.broj_kreditne_kartice || "";
    } else {
      this.router.navigate(['']); // Niko nije ulogovan
      return;
    }

    // 2. Dohvati ID vikendice iz URL-a
    const vikendicaId = this.route.snapshot.paramMap.get('id');

    // 3. Ucitaj podatke za tu vikendicu
    if (vikendicaId) {
      this.cottageServis.getCottageById(vikendicaId).subscribe({
        next: (data) => {
          this.vikendica = data;
        },
        error: (err) => {
          this.poruka = "Greska pri ucitavanju vikendice.";
          this.porukaBoja = 'red';
        }
      });
    } else {
      this.poruka = "Greska: Nedostaje ID vikendice.";
      this.porukaBoja = 'red';
    }
  }


  // Poziva se kada se klikne 'Dalje' na Koraku 1
  idiNaKorak2() {
    this.poruka = ""; // Resetuj poruku
    this.porukaBoja = 'red';

    // Osnovna validacija
    if (!this.datum_od || !this.datum_do) {
      this.poruka = "Morate izabrati oba datuma.";
      return;
    }
    if (this.broj_odraslih < 1) {
      this.poruka = "Obavezno bar jedna odrasla osoba.";
      return;
    }

    const dPocetak = new Date(this.datum_od);
    const dKraj = new Date(this.datum_do);

    if (dKraj <= dPocetak) {
      this.poruka = "Datum kraja mora biti nakon datuma početka.";
      return;
    }

    // Proveri da li je datum u proslosti
    if (dPocetak < new Date()) {
       this.poruka = "Ne možete rezervisati termin u proslosti.";
       return;
    }

    // Izracunaj cenu
    this.izracunajCenu(dPocetak, dKraj);

    if (this.proproracunata_cena <= 0 || this.broj_nocenja <= 0) {
      this.poruka = "Doslo je do greske pri izracunavanju cene.";
      return;
    }

    // Ako je sve u redu, predji na korak 2
    this.trenutniKorak = 2;
  }

  // Poziva se kada se klikne 'Nazad' na Koraku 2
  idiNaKorak1() {
    this.trenutniKorak = 1;
    this.poruka = ""; // Resetuj poruku
  }

  // Poziva se kada se klikne 'Potvrdi Rezervaciju' na Koraku 2
  potvrdiRezervaciju() {
    this.poruka = "";
    this.porukaBoja = 'red';

    if (!this.vikendica || !this.ulogovanTurista) {
      this.poruka = "Greska: Sesija istekla. Molimo prijavite se ponovo.";
      return;
    }

    // Dodatna validacija (npr. provera kartice, iako nije obavezno po PDF-u)
    if (!this.broj_kreditne_kartice) {
        this.poruka = "Morate uneti broj kreditne kartice.";
        return;
    }

    // Pripremi podatke za slanje na backend
    const data = {
      vikendica: this.vikendica._id,
      turista: this.ulogovanTurista._id,
      datum_od: this.datum_od,
      datum_do: this.datum_do,
      broj_odraslih: this.broj_odraslih,
      broj_dece: this.broj_dece,
      ukupna_cena: this.proproracunata_cena,
      dodatni_zahtevi: this.dodatni_zahtevi,
    };

    // Pozovi servis
    this.reservationServis.createReservation(data).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';

        // Vrati ga na listu vikendica nakon uspešne rezervacije
        setTimeout(() => {
          this.router.navigate(['/turista/vikendice']);
        }, 3000);
      },
      error: (err) => {
        // Prikazi poruku sa backenda (npr. "Termin nije dostupan")
        this.poruka = err.error?.message || "Doslo je do greske na serveru.";
        this.porukaBoja = 'red';
      }
    });

  }

  // Funkcija za racunanje cene na osnovu broja nocenja
  // i sezone (letnja/zimska)
  izracunajCenu(pocetak: Date, kraj: Date) {
    if (!this.vikendica) return;

    let ukupnaCena = 0;
    let brojNocenja = 0;

    // Krecemo se dan po dan od pocetka do kraja
    // Racunamo cenu za svako *nocenje*
    let trenutniDatum = new Date(pocetak.getTime());

    while (trenutniDatum < kraj) {
      brojNocenja++;
      const mesec = trenutniDatum.getMonth(); // 0=Jan, 1=Feb, ..., 4=Maj, 7=Avg

      // Provera da li je letnji period (Maj, Jun, Jul, Avgust)
      // Meseci su 4, 5, 6, 7
      if (mesec >= 4 && mesec <= 7) {
        ukupnaCena += this.vikendica.cene.leto;
      } else {
        // Zimski period
        ukupnaCena += this.vikendica.cene.zima;
      }

      // Predji na sledeci dan
      trenutniDatum.setDate(trenutniDatum.getDate() + 1);
    }

    this.proproracunata_cena = ukupnaCena;
    this.broj_nocenja = brojNocenja;
  }



}

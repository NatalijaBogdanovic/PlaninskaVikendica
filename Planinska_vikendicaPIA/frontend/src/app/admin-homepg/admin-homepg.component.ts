import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Korisnik } from '../models/korisnik';
import { UserService } from '../services/user.service';
import { Router, RouterLink } from '@angular/router';
import { Zahtev } from '../models/zahtev';

@Component({
  selector: 'app-admin-homepg',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './admin-homepg.component.html',
  styleUrl: './admin-homepg.component.css'
})
export class AdminHomepgComponent implements OnInit {

  private servis = inject(UserService);
  private ruter = inject(Router);

  // Niz u koji cemo smestiti sve zahteve
  zahtevi: Zahtev[] = [];
  poruka: string = ""; // Za prikaz poruka o uspehu/gresci

  // Adresa naseg backenda za slike
  backendUrl = 'http://localhost:4000/uploads/';

  ngOnInit(): void {
    // Provera da li je korisnik admin (osnovna zastita)
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip !== 'admin') {
        // Ako nije admin, vrati ga na pocetnu
        this.ruter.navigate(['']);
      } else {
        // Ako jeste admin, dohvati zahteve
        this.dohvatiSveZahteve();
      }
    } else {
      // Ako niko nije ulogovan, vrati ga na pocetnu
      this.ruter.navigate(['']);
    }
  }

  dohvatiSveZahteve() {
    this.servis.getRegistrationRequests().subscribe({
      next: (data) => {
        this.zahtevi = data;
      },
      error: (err) => {
        this.poruka = "Greska pri dohvatanju zahteva.";
        console.error(err);
      }
    });
  }

  // Poziva se kada admin klikne 'Odobri'
  odobriZahtev(id: string) {
    this.servis.processRegistrationRequest(id, 'odobri').subscribe({
      next: (res) => {
        this.poruka = res.message;
        // Ukloni zahtev iz lokalnog niza da nestane sa stranice
        this.zahtevi = this.zahtevi.filter(z => z._id !== id);
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri odobravanju.";
      }
    });
  }

  // Poziva se kada admin klikne 'Odbij'
  odbijZahtev(id: string) {
    this.servis.processRegistrationRequest(id, 'odbij').subscribe({
      next: (res) => {
        this.poruka = res.message;
        // Ukloni zahtev iz lokalnog niza da nestane sa stranice
        this.zahtevi = this.zahtevi.filter(z => z._id !== id);
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri odbijanju.";
      }
    });
  }

  logout() {
    localStorage.removeItem('ulogovanKorisnik');
    this.ruter.navigate(['']); // Vrati ga na login za turiste/vlasnike
  }

}

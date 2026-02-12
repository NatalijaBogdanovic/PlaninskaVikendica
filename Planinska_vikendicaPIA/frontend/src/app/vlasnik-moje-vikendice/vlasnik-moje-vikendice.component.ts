import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CottageService } from '../services/cottage.service';
import { Korisnik } from '../models/korisnik';
import { Vikendica } from '../models/vikendica';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vlasnik-moje-vikendice',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './vlasnik-moje-vikendice.component.html',
  styleUrl: './vlasnik-moje-vikendice.component.css'
})
export class VlasnikMojeVikendiceComponent implements OnInit {

  private cottageServis = inject(CottageService);
  private ruter = inject(Router);

  ulogovanVlasnik: Korisnik | null = null;
  vikendice: Vikendica[] = []; // Niz za cuvanje vikendica
  poruka: string = ""; // Za poruke (npr. "Uspesno obrisano")
  backendUrl = 'http://localhost:4000/uploads/'; // Za prikaz slika

  ngOnInit(): void {
    // Provera da li je vlasnik ulogovan
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip === 'vlasnik') {
        this.ulogovanVlasnik = korisnik;
        this.dohvatiVikendiceVlasnika(); // Ucitaj vikendice
      } else {
        this.ruter.navigate(['']); // Nije vlasnik
      }
    } else {
      this.ruter.navigate(['']); // Niko nije ulogovan
    }
  }

  dohvatiVikendiceVlasnika() {
    if (this.ulogovanVlasnik) {
      this.cottageServis.getOwnerCottages(this.ulogovanVlasnik._id).subscribe({
        next: (data) => {
          this.vikendice = data;
        },
        error: (err) => {
          this.poruka = "Greska pri dohvatanju vikendica.";
        }
      });
    }
  }

  obrisiVikendicu(id: string) {
    if (!this.ulogovanVlasnik) return;

    // Pitaj za potvrdu
    if (confirm("Da li ste sigurni da zelite da obrisete ovu vikendicu?")) {
      this.cottageServis.deleteCottage(id, this.ulogovanVlasnik._id).subscribe({
        next: (res) => {
          this.poruka = res.message;
          this.dohvatiVikendiceVlasnika(); // Ponovo ucitaj listu da nestane obrisana
        },
        error: (err) => {
          this.poruka = err.error?.message || "Greska pri brisanju.";
        }
      });
    }
  }

}

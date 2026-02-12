import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { UserService } from '../services/user.service';
import { CottageService } from '../services/cottage.service';
import { Vikendica } from '../models/vikendica';
import { Statistika } from '../models/statistika';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {


  private servis = inject(UserService);
  private ruter = inject(Router);
  private cottageServis = inject(CottageService);

  ngOnInit(): void {
    // Dohvati statistiku i vikendice pri ucitavanju strane
    this.dohvatiStatistiku();
    this.dohvatiVikendice();
  }


  korisnicko_ime = ""
  lozinka = ""
  poruka = ""

  statistika: Statistika | null = null;

  vikendice: Vikendica[] = [];

  pretragaNaziv: string = "";
  pretragaMesto: string = "";

  sortColumn: string = 'naziv';
  sortOrder: 'asc' | 'desc' = 'asc';

  dohvatiStatistiku() {
    this.cottageServis.getHomepageStats().subscribe({
      next: (data) => {
        this.statistika = data;
      },
      error: (err) => {
        console.error("Greska pri dohvatanju statistike:", err);
      }
    });
  }

  dohvatiVikendice() {
    this.cottageServis.getAllCottages(
      this.pretragaNaziv,
      this.pretragaMesto,
      this.sortColumn,
      this.sortOrder
    ).subscribe({
      next: (data) => {
        this.vikendice = data;
        // Ovde cemo kasnije dodati logiku za prosecnu ocenu ako treba
      },
      error: (err) => {
        console.error("Greska pri dohvatanju vikendica:", err);
      }
    });
  }

  // Poziva se kada korisnik klikne na 'Pretrazi'
  primeniPretragu() {
    // Resetuj sortiranje na podrazumevano
    this.sortColumn = 'naziv';
    this.sortOrder = 'asc';
    this.dohvatiVikendice();
  }

  // Poziva se kada korisnik klikne na header tabele
  promeniSortiranje(kolona: string) {
    if (this.sortColumn === kolona) {
      // Ako je ista kolona, obrni smer
      this.sortOrder = (this.sortOrder === 'asc') ? 'desc' : 'asc';
    } else {
      // Ako je nova kolona, postavi je i resetuj smer na 'asc'
      this.sortColumn = kolona;
      this.sortOrder = 'asc';
    }
    this.dohvatiVikendice();
  }

  login(){
    this.poruka = "";

    if (!this.korisnicko_ime || !this.lozinka) {
      this.poruka = "Morate uneti oba polja.";
      return;
    }


    this.servis.login(this.korisnicko_ime, this.lozinka).subscribe({
      next: (user: Korisnik) => {

        localStorage.setItem('ulogovanKorisnik', JSON.stringify(user));

        if (user.tip === 'turista') {
          this.ruter.navigate(['/turista']);
        } else if (user.tip === 'vlasnik') {
          this.ruter.navigate(['/vlasnik']);
        } else {
          // Ovo ne bi trebalo da se desi zbog provere na backendu, ali za svaki slucaj
          this.poruka = "Tip korisnika nije podrzan za prijavu.";
          localStorage.removeItem('ulogovanKorisnik'); // Obrisi ako nesto nije u redu
        }
      },
      error: (err) => {
        // Prikazi poruku o gresci sa servera
        this.poruka = err.error?.message || 'Doslo je do greske prilikom prijave.';
      }
    });
  }


}

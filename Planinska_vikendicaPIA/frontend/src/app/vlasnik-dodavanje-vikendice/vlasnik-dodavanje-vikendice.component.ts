import { Component, inject, OnInit } from '@angular/core';
import { Korisnik } from '../models/korisnik';
import { CottageService } from '../services/cottage.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vlasnik-dodavanje-vikendice',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './vlasnik-dodavanje-vikendice.component.html',
  styleUrl: './vlasnik-dodavanje-vikendice.component.css'
})
export class VlasnikDodavanjeVikendiceComponent implements OnInit {

  private cottageServis = inject(CottageService);
  private ruter = inject(Router);

  // Podaci forme
  naziv: string = "";
  mesto: string = "";
  usluge: string = "";
  cenaLeto: number = 0;
  cenaZima: number = 0;
  telefon: string = "";
  lat: number = 0;
  lng: number = 0;

  // Za slike
  selectedFiles: File[] = [];
  slikePoruka: string = "";
  slikeValidne: boolean = false;

  poruka: string = ""; // Za opste poruke
  ulogovanVlasnik: Korisnik | null = null;
  porukaBoja: string = 'green';

  ngOnInit(): void {
    // Provera da li je vlasnik ulogovan
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip === 'vlasnik') {
        this.ulogovanVlasnik = korisnik;
      } else {
        this.ruter.navigate(['']); // Nije vlasnik, vrati ga
      }
    } else {
      this.ruter.navigate(['']); // Niko nije ulogovan
    }
  }

  onFileSelected(event: Event) {
    const element = event.currentTarget as HTMLInputElement;
    if (element.files) {
      // Pretvori FileList u pravi niz (Array)
      this.selectedFiles = Array.from(element.files);

      if (this.selectedFiles.length === 0) {
        this.slikePoruka = "Morate izabrati bar jednu sliku.";
        this.slikeValidne = false;
      } else {
        this.slikePoruka = `Izabrano ${this.selectedFiles.length} slika.`;
        this.slikeValidne = true;
      }
    }
  }

  dodajVikendicu() {
    if (!this.ulogovanVlasnik) {
      this.poruka = "Greska: Niste prijavljeni.";
      this.porukaBoja = 'red';
      return;
    }
    if (!this.slikeValidne || this.selectedFiles.length === 0) {
      this.poruka = "Morate dodati bar jednu sliku.";
      this.porukaBoja = 'red';
      return;
    }

    const formData = new FormData();

    // Dodaj tekstualne podatke
    formData.append('naziv', this.naziv);
    formData.append('mesto', this.mesto);
    formData.append('usluge', this.usluge);
    formData.append('cenaLeto', this.cenaLeto.toString());
    formData.append('cenaZima', this.cenaZima.toString());
    formData.append('telefon', this.telefon);
    formData.append('lat', this.lat.toString());
    formData.append('lng', this.lng.toString());
    formData.append('vlasnikId', this.ulogovanVlasnik._id); // ID Vlasnika

    // Dodaj slike (sve slike moraju imati isti 'key' -> 'slike')
    for (let i = 0; i < this.selectedFiles.length; i++) {
      formData.append('slike', this.selectedFiles[i]);
    }

    // Posalji na servis
    this.cottageServis.addCottage(formData).subscribe({
      next: (res) => {
        this.poruka = res.message;
        // Uspesno dodato, vrati ga na listu vikendica (koju cemo tek napraviti)
        setTimeout(() => {
          this.ruter.navigate(['/vlasnik/moje-vikendice']);
        }, 2000);
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri dodavanju.";
        this.porukaBoja = 'red';
      }
    });
  }

}

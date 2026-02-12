import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Vikendica } from '../models/vikendica';
import { CottageService } from '../services/cottage.service';

@Component({
  selector: 'app-turista-vikendice',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './turista-vikendice.component.html',
  styleUrl: './turista-vikendice.component.css'
})
export class TuristaVikendiceComponent implements OnInit {

  private cottageServis = inject(CottageService);

  vikendice: Vikendica[] = [];
  backendUrl = 'http://localhost:4000/uploads/'; // Za slike

  // Za pretragu
  pretragaNaziv: string = "";
  pretragaMesto: string = "";

  // Za sortiranje
  sortColumn: string = 'naziv';
  sortOrder: 'asc' | 'desc' = 'asc';

  ngOnInit(): void {
    this.dohvatiVikendice();
  }

  dohvatiVikendice() {
    this.cottageServis.getAllCottages(
      this.pretragaNaziv,
      this.pretragaMesto,
      this.sortColumn,
      this.sortOrder
    ).subscribe({
      next: (data) => {
        // Podaci sa backenda sada sadrze 'prosecnaOcena'
        this.vikendice = data;
      },
      error: (err) => {
        console.error("Greska pri dohvatanju vikendica:", err);
      }
    });
  }

  // Poziva se kada korisnik klikne na 'Pretrazi'
  primeniPretragu() {
    this.dohvatiVikendice();
  }

  // Poziva se kada korisnik klikne na header tabele
  promeniSortiranje(kolona: string) {
    if (this.sortColumn === kolona) {
      this.sortOrder = (this.sortOrder === 'asc') ? 'desc' : 'asc';
    } else {
      this.sortColumn = kolona;
      this.sortOrder = 'asc';
    }
    this.dohvatiVikendice();
  }

  // Pomocna funkcija za generisanje zvezdica
  generisiZvezdice(ocena: number | undefined): string {
    if (ocena === undefined) return 'N/A';

    const punaOcena = Math.round(ocena); // Zaokruzujemo na najblizi ceo broj
    if (punaOcena === 0) return 'Nema ocena';

    return '★'.repeat(punaOcena) + '☆'.repeat(5 - punaOcena);
  }

  // Pomocna funkcija za prikaz numericke ocene
  formatirajOcenu(ocena: number | undefined): string {
    if (ocena === undefined || ocena === 0) {
      return "(0)";
    }
    // Prikazi na jednu decimalu
    return `(${ocena.toFixed(1)})`;
  }

}

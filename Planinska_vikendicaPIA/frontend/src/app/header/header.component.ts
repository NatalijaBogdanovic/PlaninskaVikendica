import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {

  private ruter = inject(Router);
  ulogovanKorisnik: Korisnik | null = null;

  ngOnInit(): void {
    // Posto je Header uvek prisutan, moramo da "slusamo" promene rute
    // da bismo znali kada da ponovo proverimo da li je korisnik ulogovan
    // (npr. nakon sto se uspesno uloguje na /login stranici)
    this.ruter.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.proveriStatusPrijave();
    });

    // Proverimo status i pri prvom ucitavanju komponente
    this.proveriStatusPrijave();
  }

  /**
   * Proverava localStorage i postavlja stanje ulogovanog korisnika.
   */
  proveriStatusPrijave(): void {
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      this.ulogovanKorisnik = JSON.parse(ulogovan);
    } else {
      this.ulogovanKorisnik = null;
    }
  }

  /**
   * Logika za odjavu, preuzeta iz admin-homepg.component.ts
   */
  logout(): void {
    localStorage.removeItem('ulogovanKorisnik');
    this.ulogovanKorisnik = null; // Odmah azuriramo lokalno stanje
    this.ruter.navigate(['']);// Vracamo korisnika na pocetnu/login stranicu 
  }

}

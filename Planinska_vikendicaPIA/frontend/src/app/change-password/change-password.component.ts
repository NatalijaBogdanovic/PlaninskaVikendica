import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css'
})
export class ChangePasswordComponent implements OnInit {

  private servis = inject(UserService);
  private ruter = inject(Router);

  ulogovanKorisnik: Korisnik | null = null;
  stara_lozinka: string = "";
  nova_lozinka: string = "";
  ponovljena_nova_lozinka: string = "";

  poruka: string = "";
  porukaBoja: string = 'red'; // 'red' ili 'green'

  ngOnInit(): void {
    // Proveri ko je ulogovan
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      this.ulogovanKorisnik = JSON.parse(ulogovan);
    } else {
      // Ako niko nije ulogovan, ne bi trebalo ni da bude ovde
      this.poruka = "GRESKA: Niste prijavljeni.";
      this.ruter.navigate(['']);
    }
  }

  changePassword() {
    this.poruka = "";
    this.porukaBoja = 'red';

    if (!this.ulogovanKorisnik) {
      this.poruka = "GRESKA: Sesija istekla, prijavite se ponovo.";
      return;
    }

    if (!this.stara_lozinka || !this.nova_lozinka || !this.ponovljena_nova_lozinka) {
      this.poruka = "Sva polja su obavezna.";
      return;
    }

    if (this.nova_lozinka !== this.ponovljena_nova_lozinka) {
      this.poruka = "Nove lozinke se ne poklapaju.";
      return;
    }

    this.servis.changePassword(
      this.ulogovanKorisnik.korisnicko_ime,
      this.stara_lozinka,
      this.nova_lozinka,
      this.ponovljena_nova_lozinka
    ).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';

        localStorage.removeItem('ulogovanKorisnik');

        // Sacekaj 2 sekunde pa preusmeri
        setTimeout(() => {
          this.ruter.navigate(['']);
        }, 2000);
      },
      error: (err) => {
        this.poruka = err.error?.message || "Doslo je do greske.";
      }
    });
  }

}

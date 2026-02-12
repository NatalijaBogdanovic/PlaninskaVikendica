import { Component, inject } from '@angular/core';
import { Korisnik } from '../models/korisnik';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css'
})
export class AdminLoginComponent {

  private servis = inject(UserService);
  private ruter = inject(Router);

  korisnicko_ime: string = "";
  lozinka: string = "";
  poruka: string = "";

  login() {
    this.poruka = "";

    if (!this.korisnicko_ime || !this.lozinka) {
      this.poruka = "Morate uneti oba polja.";
      return;
    }

    this.servis.adminLogin(this.korisnicko_ime, this.lozinka).subscribe({
      next: (user: Korisnik) => {
        // Uspesno
        localStorage.setItem('ulogovanKorisnik', JSON.stringify(user));

        // Preusmeri na admin dashboard
        this.ruter.navigate(['/admin-homepg']);
      },
      error: (err) => {
        this.poruka = err.error?.message || 'Doslo je do greske prilikom prijave.';
      }
    });
  }

}

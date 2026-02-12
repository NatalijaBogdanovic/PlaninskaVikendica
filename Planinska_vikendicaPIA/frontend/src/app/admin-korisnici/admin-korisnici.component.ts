import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { Router, RouterLink } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-korisnici',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-korisnici.component.html',
  styleUrl: './admin-korisnici.component.css'
})
export class AdminKorisniciComponent implements OnInit {

  private servis = inject(UserService);
  private ruter = inject(Router);

  sviKorisnici: Korisnik[] = [];
  backendUrl = 'http://localhost:4000/uploads/';
  poruka: string = "";
  porukaBoja: string = 'red';

  // Za prikaz formi
  prikaziFormuZaDodavanje: boolean = false;
  prikaziFormuZaIzmenu: boolean = false;

  // Podaci za formu za dodavanje
  novKorisnik: Korisnik = new Korisnik(); // Prazan korisnik
  novaLozinka: string = ""; // Lozinka se mora uneti rucno
  novaProfilnaSlika: File | null = null;

  // Podaci za formu za izmenu
  korisnikZaIzmenu: Korisnik = new Korisnik();

  // Validacija za dodavanje
  lozinkaPoruka: string = '';
  lozinkaValidna: boolean = false;
  passwordRegex = /^(?=.*[A-Z])(?=(?:.*[a-z]){3,})(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~`])^[A-Za-z].{5,9}$/;


  ngOnInit(): void {
    // Provera da li je admin (kao na admin-homepg)
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip !== 'admin') {
        this.ruter.navigate(['']);
      } else {
        this.dohvatiSveKorisnike();
      }
    } else {
      this.ruter.navigate(['']);
    }

    // Inicijalizujemo novog korisnika
    this.resetujFormuZaDodavanje();
  }

  dohvatiSveKorisnike() {
    this.servis.adminGetAllUsers().subscribe({
      next: (data) => {
        this.sviKorisnici = data;
      },
      error: (err) => {
        this.poruka = "Greška pri dohvatanju korisnika.";
      }
    });
  }

  // --- LOGIKA ZA DODAVANJE ---

  resetujFormuZaDodavanje() {
    this.novKorisnik = new Korisnik();
    this.novKorisnik.tip = 'turista'; // default
    this.novKorisnik.pol = 'M'; // default
    this.novKorisnik.status = 'aktivan'; // default
    this.novaLozinka = "";
    this.novaProfilnaSlika = null;
    this.lozinkaValidna = false;
    this.lozinkaPoruka = '';
    const input = document.getElementById('novaSlikaInput') as HTMLInputElement | null;
    if (input) {
      input.value = '';
    }
  }

  otvoriFormuZaDodavanje() {
    this.resetujFormuZaDodavanje();
    this.prikaziFormuZaDodavanje = true;
    this.prikaziFormuZaIzmenu = false;
    this.poruka = "";
  }

  proveriLozinku() {
      if (this.passwordRegex.test(this.novaLozinka)) {
          this.lozinkaPoruka = 'Lozinka OK.';
          this.lozinkaValidna = true;
      } else {
          this.lozinkaPoruka = 'Lozinka (6-10, 1V, 3m, 1b, 1s, pocinje slovom).';
          this.lozinkaValidna = false;
      }
  }

  onFileSelected(event: Event) {
    const element = event.currentTarget as HTMLInputElement;
    let fileList: FileList | null = element.files;
    if (fileList && fileList.length > 0) {
      this.novaProfilnaSlika = fileList[0];
    } else {
      this.novaProfilnaSlika = null;
    }
  }

  dodajKorisnika() {
    if (!this.lozinkaValidna) {
      this.poruka = "Lozinka nije validna.";
      return;
    }

    const formData = new FormData();
    formData.append('korisnicko_ime', this.novKorisnik.korisnicko_ime);
    formData.append('lozinka', this.novaLozinka);
    formData.append('ime', this.novKorisnik.ime);
    formData.append('prezime', this.novKorisnik.prezime);
    formData.append('pol', this.novKorisnik.pol);
    formData.append('adresa', this.novKorisnik.adresa);
    formData.append('kontakt_telefon', this.novKorisnik.kontakt_telefon);
    formData.append('email', this.novKorisnik.email);
    formData.append('broj_kreditne_kartice', this.novKorisnik.broj_kreditne_kartice || "");
    formData.append('tip', this.novKorisnik.tip);

    if (this.novaProfilnaSlika) {
      formData.append('profilna_slika', this.novaProfilnaSlika);
    }

    this.servis.adminAddUser(formData).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';
        this.dohvatiSveKorisnike();
        this.prikaziFormuZaDodavanje = false;
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri dodavanju.";
        this.porukaBoja = 'red';
      }
    });
  }


  // --- LOGIKA ZA IZMENU PODATAKA---

  otvoriFormuZaIzmenu(korisnik: Korisnik) {
    // Pravimo duboku kopiju objekta da ne bismo menjali podatke u tabeli
    this.korisnikZaIzmenu = JSON.parse(JSON.stringify(korisnik));
    // Lozinka se ne menja ovde
    this.korisnikZaIzmenu.lozinka = "";

    this.prikaziFormuZaIzmenu = true;
    this.prikaziFormuZaDodavanje = false;
    this.poruka = "";
  }

  azurirajKorisnika() {
    // Saljemo ceo objekat, backend ne menja sliku ni lozinku
    this.servis.adminUpdateUser(this.korisnikZaIzmenu).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';
        this.dohvatiSveKorisnike();
        this.prikaziFormuZaIzmenu = false;
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri azuriranju.";
        this.porukaBoja = 'red';
      }
    });
  }

  // --- LOGIKA ZA DEAKTIVACIJU I BRISANJE ---

  promeniStatus(korisnik: Korisnik) {
    const noviStatus = (korisnik.status === 'aktivan') ? 'deaktiviran' : 'aktivan';

    this.servis.adminToggleStatus(korisnik._id, noviStatus).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';
        korisnik.status = noviStatus; // Azuriraj lokalno
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri promeni statusa.";
        this.porukaBoja = 'red';
      }
    });
  }

  obrisiKorisnika(korisnik: Korisnik) {
    if (confirm(`Da li ste sigurni da zelite da obrisete korisnika ${korisnik.korisnicko_ime}?`)) {
      this.servis.adminDeleteUser(korisnik._id).subscribe({
        next: (res) => {
          this.poruka = res.message;
          this.porukaBoja = 'green';
          this.dohvatiSveKorisnike(); // Ponovo ucitaj listu
        },
        error: (err) => {
          this.poruka = err.error?.message || "Greska pri brisanju.";
          this.porukaBoja = 'red';
        }
      });
    }
  }

}

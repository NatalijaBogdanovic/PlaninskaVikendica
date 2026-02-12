import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Korisnik } from '../models/korisnik';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-turista-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './turista-profil.component.html',
  styleUrl: './turista-profil.component.css'
})
export class TuristaProfilComponent implements OnInit {

  private servis = inject(UserService);
  private ruter = inject(Router);

  ulogovanKorisnik: Korisnik | null = null;
  backendUrl = 'http://localhost:4000/uploads/';
  poruka: string = "";
  porukaBoja: string = 'green';

  // Podaci forme
  ime: string = "";
  prezime: string = "";
  adresa: string = "";
  kontakt_telefon: string = "";
  email: string = "";
  broj_kreditne_kartice: string = "";
  profilna_slika: File | null = null;

  // Za validaciju slike
  slikaPoruka: string = "";
  slikaValidna: boolean = true; // Smatra se validnim dok se ne upload-uje nova

  dinersRegex = /^(?:3(?:0[0-3]|[68]\d)\d{12})$/;
  mastercardRegex = /^(?:5[1-5]\d{14})$/;
  visaRegex = /^(?:4(?:539|556|916|532|929|485|716)\d{12})$/;

  tipKartice: string = ''; // 'visa', 'mastercard', 'diners' ili ''
  karticaPoruka: string = '';
  karticaValidna: boolean = true;

  ngOnInit(): void {
    this.ucitajKorisnika();
    this.proveriTipKartice();
  }

  proveriTipKartice() {
      this.tipKartice = ''; // Resetuj tip
      this.karticaPoruka = ''; // Resetuj poruku
      this.karticaValidna = true; // Pretpostavi da je validno (prazno ili ispravno)

      if (!this.broj_kreditne_kartice) return; // Prazno je validno

      if (this.dinersRegex.test(this.broj_kreditne_kartice)) {
          this.tipKartice = 'diners';
      } else if (this.mastercardRegex.test(this.broj_kreditne_kartice)) {
          this.tipKartice = 'mastercard';
      } else if (this.visaRegex.test(this.broj_kreditne_kartice)) {
          this.tipKartice = 'visa';
      }else {
        // Ako nije prazno i ne odgovara nijednom tipu
        this.karticaPoruka = 'Broj kartice ne odgovara podrzanim tipovima.';
        this.karticaValidna = false; // Nevalidno je ako je uneto a ne odgovara
    }
  }

  ucitajKorisnika() {
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      // JEDINA RAZLIKA: Proveravamo da li je 'turista'
      if (korisnik.tip === 'turista') {
        this.ulogovanKorisnik = korisnik;
        // Popuni formu podacima ulogovanog korisnika
        this.ime = korisnik.ime;
        this.prezime = korisnik.prezime;
        this.adresa = korisnik.adresa;
        this.kontakt_telefon = korisnik.kontakt_telefon;
        this.email = korisnik.email;
        this.broj_kreditne_kartice = korisnik.broj_kreditne_kartice || "";
      } else {
        this.ruter.navigate(['']); // Nije turista
      }
    } else {
      this.ruter.navigate(['']); // Niko nije ulogovan
    }
  }

  onFileSelected(event: Event) {
    const element = event.currentTarget as HTMLInputElement;
    let fileList: FileList | null = element.files;
    this.profilna_slika = null; // Resetuj

    if (fileList && fileList.length > 0) {
      const file = fileList[0];
      // Validacija (ista kao kod registracije)
      const img = new Image();
      img.onload = () => {
        const width = img.width;
        const height = img.height;
        const validSize = width >= 100 && width <= 300 && height >= 100 && height <= 300;
        const validType = file.type === 'image/jpeg' || file.type === 'image/png';

        if (validSize && validType) {
          this.profilna_slika = file;
          this.slikaPoruka = 'Nova slika je validna.';
          this.slikaValidna = true;
        } else {
          this.slikaPoruka = 'Slika mora biti JPG/PNG, min 100x100, max 300x300px.';
          this.slikaValidna = false;
          element.value = '';
        }
      };
      img.src = URL.createObjectURL(file);
    } else {
      this.slikaPoruka = "";
      this.slikaValidna = true; // U redu je ako ne odabere novu sliku
    }
  }

  azurirajProfil() {
    if (!this.ulogovanKorisnik || !this.slikaValidna || !this.karticaValidna) {
      this.poruka = "Podaci nisu validni.";
      this.porukaBoja = 'red';
      return;
    }

    const formData = new FormData();

    // Obavezno posalji ID korisnika koga azuriramo
    formData.append('userId', this.ulogovanKorisnik._id);

    // Posalji azurirane podatke
    formData.append('ime', this.ime);
    formData.append('prezime', this.prezime);
    formData.append('adresa', this.adresa);
    formData.append('kontakt_telefon', this.kontakt_telefon);
    formData.append('email', this.email);
    formData.append('broj_kreditne_kartice', this.broj_kreditne_kartice);

    // Posalji novu sliku SAMO AKO je odabrana
    if (this.profilna_slika) {
      formData.append('profilna_slika', this.profilna_slika);
    }

    this.servis.updateUser(formData).subscribe({
      next: (azuriraniKorisnik) => {
        // VAZNO: Azuriraj localStorage!
        localStorage.setItem('ulogovanKorisnik', JSON.stringify(azuriraniKorisnik));
        this.ulogovanKorisnik = azuriraniKorisnik; // Azuriraj i lokalnu promenljivu

        this.poruka = "Profil uspesno azuriran.";
        this.porukaBoja = 'green';
        this.slikaPoruka = "";
        this.profilna_slika = null;
        (document.getElementById('fileInput') as HTMLInputElement).value = ''; // Resetuj file input
        this.proveriTipKartice();
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri azuriranju.";
        this.porukaBoja = 'red';
      }
    });
  }

}

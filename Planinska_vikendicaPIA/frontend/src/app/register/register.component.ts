import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  private servis = inject(UserService)
  private ruter= inject(Router)

  // Promenljive za formu
  korisnicko_ime = "";
  lozinka = "";
  potvrda_lozinke = "";
  ime = "";
  prezime = "";
  pol = "";
  adresa = "";
  kontakt_telefon = "";
  email = "";
  profilna_slika: File | null = null;
  broj_kreditne_kartice = "";
  tip = "";

  // Promenljive za validaciju i poruke
  poruka = "";
  porukaBoja = 'red'; // 'red' za gresku, 'green' za uspeh

  lozinkaPoruka: string = '';
  lozinkaValidna: boolean = false;

  slikaPoruka: string = '';
  slikaValidna: boolean = true; // Pretpostavljamo da je ok ako ne unese sliku

  tipKartice: string = ''; // 'visa', 'mastercard', 'diners' ili ''
  karticaPoruka: string = ''; // <-- Dodaj ovu liniju
  karticaValidna: boolean = true;

  // RegEx izrazi (isti kao na backendu)
  passwordRegex = /^(?=.*[A-Z])(?=(?:.*[a-z]){3,})(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~`])^[A-Za-z].{5,9}$/;
  dinersRegex = /^(?:3(?:0[0-3]|[68]\d)\d{12})$/;
  mastercardRegex = /^(?:5[1-5]\d{14})$/;
  visaRegex = /^(?:4(?:539|556|916|532|929|485|716)\d{12})$/;

  proveriLozinku() {
      if (!this.lozinka) {
          this.lozinkaPoruka = 'Morate uneti lozinku.';
          this.lozinkaValidna = false;
          return;
      }
      if (this.passwordRegex.test(this.lozinka)) {
          this.lozinkaPoruka = 'Lozinka ispunjava uslove.';
          this.lozinkaValidna = true;
      } else {
          this.lozinkaPoruka = 'Lozinka mora imati 6-10 karaktera, početi slovom, bar 1 veliko slovo, 3 mala, 1 broj, 1 spec. znak.';
          this.lozinkaValidna = false;
      }
  }

  proveriTipKartice() {
      this.tipKartice = ''; // Resetuj tip
      this.karticaPoruka = ''; // Resetuj poruku
      this.karticaValidna = true; // Pretpostavi da je validno (prazno ili ispravno)

      if (!this.broj_kreditne_kartice) return;

      if (this.dinersRegex.test(this.broj_kreditne_kartice)) {
          this.tipKartice = 'diners';
      } else if (this.mastercardRegex.test(this.broj_kreditne_kartice)) {
          this.tipKartice = 'mastercard';
      } else if (this.visaRegex.test(this.broj_kreditne_kartice)) {
          this.tipKartice = 'visa';
      }else {
        // Ako nije prazno i ne odgovara nijednom tipu
        this.karticaPoruka = 'Broj kartice ne odgovara podrzanim tipovima (Visa, MasterCard, Diners).';
        this.karticaValidna = false; // Nevalidno je ako je uneto a ne odgovara
    }
  }

  onFileSelected(event: Event) {
      const element = event.currentTarget as HTMLInputElement;
      let fileList: FileList | null = element.files;
      if (fileList && fileList.length > 0) {
          const file = fileList[0];
          // Validacija slike (velicina i tip)
          const img = new Image();
          img.onload = () => {
              const width = img.width;
              const height = img.height;
              const validSize = width >= 100 && width <= 300 && height >= 100 && height <= 300;
              const validType = file.type === 'image/jpeg' || file.type === 'image/png';

              if (validSize && validType) {
                  this.profilna_slika = file;
                  this.slikaPoruka = 'Slika je validna.';
                  this.slikaValidna = true;
              } else {
                  this.profilna_slika = null;
                  this.slikaPoruka = 'Slika mora biti JPG/PNG, min 100x100, max 300x300px.';
                  this.slikaValidna = false;
                  element.value = ''; // Resetuj input polje
              }
          };
          img.onerror = () => {
              this.profilna_slika = null;
              this.slikaPoruka = 'Nije moguće pročitati dimenzije slike.';
              this.slikaValidna = false;
               element.value = ''; // Resetuj input polje
          };
          img.src = URL.createObjectURL(file); // Ucitaj sliku da proveris dimenzije
      } else {
        // Ako korisnik obrise fajl iz inputa
        this.profilna_slika = null;
        this.slikaPoruka = '';
        this.slikaValidna = true; // Dozvoljeno je ne uneti sliku
      }
  }

  register() {
    this.poruka = ''; // Resetuj poruku
    this.porukaBoja = 'red';

    // Provera da li se lozinke poklapaju
    if (this.lozinka !== this.potvrda_lozinke) {
      this.poruka = 'Lozinke se ne poklapaju.';
      return;
    }

    // Provera da li je lozinka validna (ako je korisnik zaobisao?)
     if (!this.lozinkaValidna && this.lozinka) {
         this.poruka = "Lozinka ne ispunjava uslove.";
         return;
     }

    // Provera da li je slika validna (ako je uneta)
    if (!this.slikaValidna) {
         this.poruka = "Slika nije validna.";
         return;
    }

    // Provera validnosti kartice (ako je uneta)
    if (!this.karticaValidna) {
         this.poruka = "Broj kartice nije validan.";
         return;
    }

    // Kreiraj FormData objekat za slanje podataka i fajla
    const formData = new FormData();
    formData.append('korisnicko_ime', this.korisnicko_ime);
    formData.append('lozinka', this.lozinka);
    formData.append('ime', this.ime);
    formData.append('prezime', this.prezime);
    formData.append('pol', this.pol);
    formData.append('adresa', this.adresa);
    formData.append('kontakt_telefon', this.kontakt_telefon);
    formData.append('email', this.email);
    if (this.broj_kreditne_kartice) { // Salji samo ako je uneta
        formData.append('broj_kreditne_kartice', this.broj_kreditne_kartice);
    }
    formData.append('tip', this.tip);
    if (this.profilna_slika) {
      formData.append('profilna_slika', this.profilna_slika, this.profilna_slika.name);
    }
    // Pozovi servis za registraciju
    this.servis.register(formData).subscribe({
      next: (response) => {
        this.poruka = response.message;
        this.porukaBoja = 'green';
        // Opciono: preusmeri na login nakon uspešne registracije
        //registrationForm.resetForm(); // ako dodam referencu na formu ako ne migu i da samo sva polja resetujem na ""
        setTimeout(() => { this.ruter.navigate(['/']); }, 2000);
      },
      error: (err) => {
        this.poruka = err.error?.message || 'Došlo je do greške prilikom registracije.';
        this.porukaBoja = 'red';
      }
    });

  }

}

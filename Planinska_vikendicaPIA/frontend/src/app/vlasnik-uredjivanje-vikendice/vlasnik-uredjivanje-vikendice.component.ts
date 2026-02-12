import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CottageService } from '../services/cottage.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { Vikendica } from '../models/vikendica';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vlasnik-uredjivanje-vikendice',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './vlasnik-uredjivanje-vikendice.component.html',
  styleUrl: './vlasnik-uredjivanje-vikendice.component.css'
})
export class VlasnikUredjivanjeVikendiceComponent implements OnInit, OnDestroy {

  private cottageServis = inject(CottageService);
  private ruter = inject(Router);
  private route = inject(ActivatedRoute);

  // Podaci forme
  naziv: string = "";
  mesto: string = "";
  usluge: string = "";
  cenaLeto: number = 0;
  cenaZima: number = 0;
  telefon: string = "";
  lat: number = 0;
  lng: number = 0;

  poruka: string = "";
  porukaBoja: string = 'red';
  ulogovanVlasnik: Korisnik | null = null;
  vikendicaId: string | null = null;
  backendUrl = 'http://localhost:4000/uploads/';

  // Niz stringova (putanja) postojecih slika
  existingImages: string[] = [];

  // Cuvamo objekte sa fajlom I URL-om za pregled
  newImagesPreview: { file: File, previewUrl: string }[] = [];

  slikePoruka: string = "";

  ngOnInit(): void {
    // ... (kod za proveru vlasnika ostaje isti) ...
    const ulogovan = localStorage.getItem('ulogovanKorisnik');
    if (ulogovan) {
      const korisnik: Korisnik = JSON.parse(ulogovan);
      if (korisnik.tip !== 'vlasnik') {
        this.ruter.navigate(['']);
        return;
      }
      this.ulogovanVlasnik = korisnik;
    } else {
      this.ruter.navigate(['']);
      return;
    }

    this.vikendicaId = this.route.snapshot.paramMap.get('id');

    if (this.vikendicaId) {
      this.cottageServis.getCottageById(this.vikendicaId).subscribe({
        next: (data) => {
          this.naziv = data.naziv;
          this.mesto = data.mesto;
          this.usluge = data.usluge;
          this.cenaLeto = data.cene.leto;
          this.cenaZima = data.cene.zima;
          this.telefon = data.telefon;
          this.lat = data.koordinate.lat;
          this.lng = data.koordinate.lng;
          this.existingImages = [...data.slike];
        },
        error: (err) => {
          this.poruka = "Greska pri ucitavanju vikendice.";
          this.porukaBoja = 'red';
        }
      });
    } else {
      this.poruka = "Greska: Nedostaje ID vikendice.";
      this.porukaBoja = 'red';
    }
  }

  ukloniPostojecuSliku(slikaZaUklanjanje: string) {
    this.existingImages = this.existingImages.filter(
      img => img !== slikaZaUklanjanje
    );
  }


  onFileSelected(event: Event) {
    const element = event.currentTarget as HTMLInputElement;

    // ocisti stare preglede iz memorije
    this.ocistiStarePreglede();

    if (element.files) {
      const files = Array.from(element.files);

      // Kreiraj nove URL-ove i napuni niz
      for (const file of files) {
        // Validacija tipa fajla (dodatna sigurnost)
        if (file.type === 'image/jpeg' || file.type === 'image/png') {
          const previewUrl = URL.createObjectURL(file);
          this.newImagesPreview.push({ file: file, previewUrl: previewUrl });
        }
      }

      if (this.newImagesPreview.length > 0) {
        this.slikePoruka = `Izabrano ${this.newImagesPreview.length} novih slika za pregled.`;
      } else {
         this.slikePoruka = "Nijedan fajl nije validan (samo JPG/PNG).";
      }
    }
  }

  // FUNKCIJA za uklanjanje novog pregleda
  ukloniNovuSliku(index: number) {
    const slikaZaUklanjanje = this.newImagesPreview[index];

    // Oslobodi memoriju
    URL.revokeObjectURL(slikaZaUklanjanje.previewUrl);

    // Ukloni iz niza
    this.newImagesPreview.splice(index, 1);

    // Azuriraj poruku
    if (this.newImagesPreview.length > 0) {
      this.slikePoruka = `Izabrano ${this.newImagesPreview.length} novih slika za pregled.`;
    } else {
       this.slikePoruka = "";
    }
  }


  azurirajVikendicu() {
    if (!this.ulogovanVlasnik || !this.vikendicaId) {
      this.poruka = "Greska: Sesija istekla ili nedostaje ID.";
      this.porukaBoja = 'red'; // DODATO
      return;
    }

    // Provera da li je ostala bar jedna slika (stara ili nova)
    if (this.existingImages.length === 0 && this.newImagesPreview.length === 0) {
      this.poruka = "Vikendica mora imati bar jednu sliku.";
      this.porukaBoja = 'red'; // DODATO
      return;
    }

    const formData = new FormData();


    formData.append('naziv', this.naziv);
    formData.append('mesto', this.mesto);
    formData.append('usluge', this.usluge);
    formData.append('cenaLeto', this.cenaLeto.toString());
    formData.append('cenaZima', this.cenaZima.toString());
    formData.append('telefon', this.telefon);
    formData.append('lat', this.lat.toString());
    formData.append('lng', this.lng.toString());
    formData.append('ownerId', this.ulogovanVlasnik._id);

    //Dodajemo NOVE slike (kao fajlove)
    for (let i = 0; i < this.newImagesPreview.length; i++) {
      formData.append('slike', this.newImagesPreview[i].file);
    }

    // Dodajemo POSTOJECE slike (kao stringove)
    for (let i = 0; i < this.existingImages.length; i++) {
      formData.append('existingImages', this.existingImages[i]);
    }

    this.cottageServis.updateCottage(this.vikendicaId, formData).subscribe({
      next: (res) => {
        this.poruka = res.message;
        this.porukaBoja = 'green';
        setTimeout(() => {
          this.ruter.navigate(['/vlasnik/moje-vikendice']);
        }, 1500);
      },
      error: (err) => {
        this.poruka = err.error?.message || "Greska pri azuriranju.";
        this.porukaBoja = 'red';
      }
    });
  }

  //  za ciscenje memorije
  ocistiStarePreglede() {
    this.newImagesPreview.forEach(img => URL.revokeObjectURL(img.previewUrl));
    this.newImagesPreview = []; // Isprazni niz
  }

  // (za ciscenje memorije pri napuštanju stranice)
  ngOnDestroy(): void {
    this.ocistiStarePreglede();
  }
}


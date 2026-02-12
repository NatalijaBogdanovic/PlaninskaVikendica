// Ovaj model ce nam pomoci da tipiziramo podatke sa backenda
// B model je baziran je na 'registrationRequest.ts' Mongoose semi
export class Zahtev {
  _id!: string; // MongoDB ID
  korisnicko_ime!: string;
  // lozinka nam ne treba na frontendu
  ime!: string;
  prezime!: string;
  pol!: string;
  adresa!: string;
  kontakt_telefon!: string;
  email!: string;
  profilna_slika!: string;
  broj_kreditne_kartice!: string;
  tip!: string; // turista ili vlasnik
  status!: string; // na_cekanju
}

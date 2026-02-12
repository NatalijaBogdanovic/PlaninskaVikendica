// Frontend model za Vikendicu
export class Vikendica {
  _id!: string;
  naziv!: string;
  mesto!: string;
  usluge!: string;
  cene!: {
    leto: number;
    zima: number;
  };
  telefon!: string;
  koordinate!: {
    lat: number;
    lng: number;
  };
  slike!: string[];
  vlasnik!: string; // ID vlasnika

  // Opcioni deo (komentari)
  ocene_i_komentari!: any[]; // Za sada any

  // Opcioni deo (admin)
  blokirana_do!: Date;

  // Polje koje cemo dodati na frontendu
  prosecnaOcena?: number; // Izracunacemo je kasnije
}

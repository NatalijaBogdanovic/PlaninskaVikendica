import { Vikendica } from "./vikendica";

export class Rezervacija {
  _id!: string;
  vikendica!: Vikendica | string; // Na backendu je ID, ali cemo ga .populate()
  turista!: string; // ID turiste
  datum_od!: Date;
  datum_do!: Date;
  broj_odraslih!: number;
  broj_dece!: number;
  ukupna_cena!: number;
  dodatni_zahtevi?: string;
  status!: string; // neobradjena, potvrdjena, odbijena...
  komentar_odbijanja?: string;
  datum_rezervacije!: Date;

  // Opciona polja
  ocena_turiste?: number;
  komentar_turiste?: string;
  ostavljen_komentar?: boolean;
}

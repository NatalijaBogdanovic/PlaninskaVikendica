import mongoose from "mongoose";

const Schema = mongoose.Schema;

// Sadrzi sve podatke kao i korisnik
let RegistrationRequest = new Schema({
  korisnicko_ime: { type: String, required: true, unique: true },
  lozinka: { type: String, required: true },
  ime: { type: String, required: true },
  prezime: { type: String, required: true },
  pol: { type: String, required: true },
  adresa: { type: String, required: true },
  kontakt_telefon: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  profilna_slika: { type: String, default: "profile_images/default.png" },
  broj_kreditne_kartice: { type: String },
  tip: { type: String, required: true }, // turista ili vlasnik
  status: { type: String, default: "na_cekanju" }, // na_cekanju, odbijen
});

export default mongoose.model("RegistrationRequest", RegistrationRequest, "registration_requests");
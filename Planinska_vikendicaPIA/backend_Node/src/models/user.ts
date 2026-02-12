import mongoose from "mongoose";

const Schema = mongoose.Schema;

let User = new Schema({
  korisnicko_ime: { type: String, required: true, unique: true },
  lozinka: { type: String, required: true },
  ime: { type: String, required: true },
  prezime: { type: String, required: true },
  pol: { type: String, required: true }, // M ili Z
  adresa: { type: String, required: true },
  kontakt_telefon: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  profilna_slika: { type: String}, // Putanja do slike, relativna u odnosu na uploads folder
  broj_kreditne_kartice: { type: String },
  tip: { type: String, required: true }, // turista, vlasnik, admin
  status: { type: String, default: "aktivan" }, // aktivan, deaktiviran
});

export default mongoose.model("User", User, "users");
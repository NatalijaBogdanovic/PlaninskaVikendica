import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Cottage = new Schema({
  naziv: { type: String, required: true },
  mesto: { type: String, required: true },
  usluge: { type: String },
  cene: {
    leto: { type: Number, required: true },
    zima: { type: Number, required: true },
  },
  telefon: { type: String },
  koordinate: {
    lat: { type: Number },
    lng: { type: Number },
  },
  slike: [{ type: String }], // Niz putanja do slika
  vlasnik: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Ovo polje je za opcioni deo (komentari)
  // Cuvacemo ih direktno na vikendici
  ocene_i_komentari: [
    {
      turista_ime: { type: String },
      ocena: { type: Number }, // 1-5
      komentar: { type: String },
      datum: { type: Date },
    },
  ],
  // Ovo polje nam treba za admina (opciono)
  poslednje_tri_ocene: [{ type: Number }],
  blokirana_do: { type: Date },
});

export default mongoose.model("Cottage", Cottage, "cottages");
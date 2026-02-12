import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Reservation = new Schema({
  vikendica: { type: Schema.Types.ObjectId, ref: "Cottage", required: true },
  turista: { type: Schema.Types.ObjectId, ref: "User", required: true },
  datum_od: { type: Date, required: true },
  datum_do: { type: Date, required: true },
  broj_odraslih: { type: Number, required: true },
  broj_dece: { type: Number, default: 0 },
  ukupna_cena: { type: Number, required: true },
  dodatni_zahtevi: { type: String },
  status: { type: String, required: true, default: "neobradjena" }, // neobradjena, potvrdjena, odbijena, otkazana, zavrsena
  komentar_odbijanja: { type: String },
  datum_rezervacije: { type: Date, default: Date.now },

  // Polja za opcioni deo (komentari)
  ocena_turiste: { type: Number, default: 0 },
  komentar_turiste: { type: String, default: "" },
  ostavljen_komentar: { type: Boolean, default: false },
});

export default mongoose.model("Reservation", Reservation, "reservations");
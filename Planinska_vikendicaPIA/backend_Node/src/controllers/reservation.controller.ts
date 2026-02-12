import express from "express";
import ReservationModel from "../models/reservation.js";
import CottageModel from "../models/cottage.js";

export class ReservationController {

  // Kreiranje nove rezervacije
  createReservation = async (req: express.Request, res: express.Response) => {
    try {
      // 1. Preuzmi podatke iz tela
      const {
        vikendica,
        turista,
        datum_od,
        datum_do,
        broj_odraslih,
        broj_dece,
        ukupna_cena,
        dodatni_zahtevi
      } = req.body;

      // 2. Pretvori datume u Date objekte radi poredjenja
      const noviDatumOd = new Date(datum_od);
      const noviDatumDo = new Date(datum_do);

      // 3. Provera da li ima preklapanja (VALIDACIJA)
      // Trazimo sve rezervacije za ISTU vikendicu, koje su 'potvrdjene' ili 'neobradjene'
      // i koje se preklapaju sa novim terminom.
      const preklapanja = await ReservationModel.find({
        vikendica: vikendica,
        status: { $in: ['potvrdjena', 'neobradjena'] },
        $or: [
          // Postojeca pocinje pre nove, a zavrsava se posle pocetka nove
          { datum_od: { $lt: noviDatumDo }, datum_do: { $gt: noviDatumOd } },
        ]
      });

      if (preklapanja.length > 0) {
        // Pronadjeno je preklapanje
        return res.status(400).json({
          message: "Termin nije dostupan. Izabrani datumi se preklapaju sa postojećom rezervacijom."
        });
      }
      
      // 4. Ako nema preklapanja, kreiraj novu rezervaciju
      const novaRezervacija = new ReservationModel({
        vikendica: vikendica,
        turista: turista,
        datum_od: noviDatumOd,
        datum_do: noviDatumDo,
        broj_odraslih: broj_odraslih,
        broj_dece: broj_dece,
        ukupna_cena: ukupna_cena,
        dodatni_zahtevi: dodatni_zahtevi,
        status: "neobradjena", // Svaka nova rezervacija ceka potvrdu vlasnika
        datum_rezervacije: new Date()
      });

      await novaRezervacija.save();
      
      res.status(201).json({ message: "Rezervacija uspesno kreirana i poslata vlasniku na odobrenje." });

    } catch (error) {
      console.error("Greska prilikom kreiranja rezervacije:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Dohvatanje rezervacija za jednog turistu
  getTuristaReservations = async (req: express.Request, res: express.Response) => {
    try {
      const turistaId = req.params.turistaId;
      if (!turistaId) {
        return res.status(400).json({ message: "Nedostaje ID turiste." });
      }

      // Trazimo sve rezervacije za datog turistu
      // Koristimo .populate() da dobijemo podatke o vikendici (naziv i mesto)
      // umesto samo njenog ID-a.
      const rezervacije = await ReservationModel.find({ turista: turistaId })
        .populate('vikendica', 'naziv mesto slike') // Trazimo naziv, mesto i slike vikendice
        .sort({ datum_od: -1 }); // Sortiraj od najnovijih

      res.status(200).json(rezervacije);

    } catch (error) {
      console.error("Greska prilikom dohvatanja rezervacija turiste:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Dohvatanje rezervacija za SVE vikendice JEDNOG vlasnika
  getOwnerReservations = async (req: express.Request, res: express.Response) => {
    try {
      const ownerId = req.params.ownerId;
      if (!ownerId) {
        return res.status(400).json({ message: "Nedostaje ID vlasnika." });
      }

      // 1. Pronadji sve vikendice ovog vlasnika
      const vlasnikoveVikendice = await CottageModel.find(
        { vlasnik: ownerId },
        '_id' // Trebaju nam samo ID-jevi
      );
      
      // Pretvori u niz stringova
      const idVikendica = vlasnikoveVikendice.map(v => v._id);

      // 2. Pronadji sve rezervacije koje se odnose na te vikendice
     // Prema specifikaciji, sortiramo od najskorijih
      const rezervacije = await ReservationModel.find({
        vikendica: { $in: idVikendica }
      })
      .populate('vikendica', 'naziv') // Uzmi naziv vikendice
      .populate('turista', 'ime prezime') // Uzmi ime i prezime turiste
      .sort({ datum_rezervacije: -1 });// Sortirano od najskorijih

      res.status(200).json(rezervacije);

    } catch (error) {
      console.error("Greska prilikom dohvatanja rezervacija vlasnika:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Potvrdi ili Odbij rezervaciju
  processReservation = async (req: express.Request, res: express.Response) => {
    try {
      const { reservationId, akcija, komentar_odbijanja, ownerId } = req.body;

      if (!reservationId || !akcija || !ownerId) {
        return res.status(400).json({ message: "Nedostaju podaci." });
      }

      // 1. Pronadji rezervaciju
      const rezervacija = await ReservationModel.findById(reservationId)
                                .populate('vikendica'); // Populišemo da proverimo vlasnika

      if (!rezervacija) {
        return res.status(404).json({ message: "Rezervacija nije pronadjena." });
      }

      // 2. Proveri da li ovaj vlasnik sme da menja ovu rezervaciju
      // (Proveravamo da li je ID vlasnika vikendice jednak ID-u ulogovanog vlasnika)
      // Moramo da kastujemo 'vikendica' jer znamo da je populisano
      const vikendica: any = rezervacija.vikendica; 
      if (vikendica.vlasnik.toString() !== ownerId) {
        return res.status(403).json({ message: "Niste ovlasceni za ovu akciju." });
      }

      // 3. Proveri da li je rezervacija vec obradjena
      if (rezervacija.status !== 'neobradjena') {
         return res.status(400).json({ message: "Rezervacija je vec obradjena." });
      }

      // 4. Izvrsi akciju
      if (akcija === 'potvrdi') {
        rezervacija.status = 'potvrdjena';
      
      } else if (akcija === 'odbij') {
        // Prema specifikaciji, komentar je obavezan kod odbijanja 
        if (!komentar_odbijanja || komentar_odbijanja.trim() === '') {
          return res.status(400).json({ message: "Komentar je obavezan kod odbijanja." });
        }
        rezervacija.status = 'odbijena';
        rezervacija.komentar_odbijanja = komentar_odbijanja;
      
      } else {
        return res.status(400).json({ message: "Nepoznata akcija." });
      }

      await rezervacija.save();
      res.status(200).json({ message: `Rezervacija uspesno ${akcija}na.` });

    } catch (error) {
      console.error("Greska prilikom obrade rezervacije:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

}
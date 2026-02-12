import express from "express";
import CottageModel from "../models/cottage.js";
import ReservationModel from "../models/reservation.js";
import UserModel from "../models/user.js";

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename); // controllers
const __basedir = path.dirname(__dirname); // src

export class CottageController {

  // Funkcija za dohvatanje SVIH vikendica uz pretragu i sortiranje
  // (Za neregistrovane korisnike)
  getAllCottages = async (req: express.Request, res: express.Response) => {
    try {
      // Parametri pretrage (iz query string-a)
      const { naziv, mesto, sortBy, sortOrder } = req.query;

      let filter: any = {};
      
      if (naziv) {
        filter.naziv = { $regex: new RegExp(naziv as string, 'i') };
      }
      if (mesto) {
        filter.mesto = { $regex: new RegExp(mesto as string, 'i') };
      }


      // Parametri sortiranja
      let sortOptions: any = {};
      if (sortBy) {
        sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;
      } else {
        sortOptions.naziv = 1; // Podrazumevano
      }

      // Koristimo agregaciju da bismo dodali prosecnu ocenu
      const aggregationPipeline: any[] = [
        // 1. Filtriraj rezultate (isto kao 'find')
        { $match: filter },
        
        // 2. Dodaj novo polje 'prosecnaOcena'
        {
          $addFields: {
            prosecnaOcena: {
              // Racunaj prosek niza 'ocene_i_komentari.ocena'
              $avg: "$ocene_i_komentari.ocena"
            }
          }
        },
        
        // 3. Postavi 0 ako je prosek 'null' (tj. nema ocena)
        {
          $addFields: {
             prosecnaOcena: { $ifNull: [ "$prosecnaOcena", 0 ] }
          }
        },

        // 4. Sortiraj rezultate
        { $sort: sortOptions }
      ];

      const cottages = await CottageModel.aggregate(aggregationPipeline);

      res.status(200).json(cottages);

    } catch (error) {
      console.error("Greska prilikom dohvatanja vikendica (agregacija):", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za dohvatanje statistike za pocetnu stranu
  getHomepageStats = async (req: express.Request, res: express.Response) => {
    try {
      
      const ukupanBrojVikendica = await CottageModel.countDocuments();
      const ukupanBrojVlasnika = await UserModel.countDocuments({ tip: 'vlasnik', status: 'aktivan' });     
      const ukupanBrojTurista = await UserModel.countDocuments({ tip: 'turista', status: 'aktivan' });

      // Rezervacije u poslednja 24h, 7 dana, 30 dana
      const sada = new Date();
      const pre24h = new Date(sada.getTime() - 24 * 60 * 60 * 1000);
      const pre7d = new Date(sada.getTime() - 7 * 24 * 60 * 60 * 1000);
      const pre30d = new Date(sada.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Racunamo rezervacije koje su *napravljene* u datom periodu
      // I koje su 'potvrdjene' ili 'zavrsene'

      const rez24h = await ReservationModel.countDocuments({
        datum_rezervacije: { $gte: pre24h },
        status: 'potvrdjena' // Ili mozda 'neobradjena'? Zavisi od definicije
      });
      
      const rez7d = await ReservationModel.countDocuments({
        datum_rezervacije: { $gte: pre7d },
        status: 'potvrdjena'
      });
      
      const rez30d = await ReservationModel.countDocuments({
        datum_rezervacije: { $gte: pre30d },
        status: 'potvrdjena'
      });
      
      const stats = {
          ukupanBrojVikendica,
          ukupanBrojVlasnika,
          ukupanBrojTurista,
          rez24h,
          rez7d,
          rez30d
      };

      res.status(200).json(stats);

    } catch (error) {
        console.error("Greska prilikom dohvatanja statistike:", error);
        res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  addCottage = async (req: express.Request, res: express.Response) => {
    try {
      // 1. Preuzmi podatke iz tela
      const {
        naziv,
        mesto,
        usluge,
        cenaLeto, // Ocekujemo 'cenaLeto'
        cenaZima, // Ocekujemo 'cenaZima'
        telefon,
        lat,
        lng,
        vlasnikId // ID ulogovanog vlasnika
      } = req.body;

      // 2. Proveri da li su fajlovi poslati
      // req.files je niz fajlova koje je obradio multer
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "Morate poslati bar jednu sliku." });
      }

      // 3. Mapiraj fajlove u putanje koje cemo cuvati u bazi
      // Npr: 'cottage_images/MojBor-12345.jpg'
      const slikePutanje = files.map(file => `cottage_images/${file.filename}`);

      // 4. Kreiraj novi objekat za bazu
      const newCottage = new CottageModel({
        naziv: naziv,
        mesto: mesto,
        usluge: usluge,
        cene: {
          leto: parseFloat(cenaLeto),
          zima: parseFloat(cenaZima)
        },
        telefon: telefon,
        koordinate: {
          lat: parseFloat(lat),
          lng: parseFloat(lng)
        },
        slike: slikePutanje,
        vlasnik: vlasnikId, // Povezujemo sa vlasnikom
        
        // Postavljamo default vrednosti za opciona polja
        ocene_i_komentari: [],
        poslednje_tri_ocene: [],
        blokirana_do: null
      });

      // 5. Sacuvaj u bazu
      await newCottage.save();

      res.status(201).json({ message: "Vikendica uspesno dodata." });

    } catch (error) {
      console.error("Greska prilikom dodavanja vikendice:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za dohvatanje SVIH vikendica za JEDNOG vlasnika
  getOwnerCottages = async (req: express.Request, res: express.Response) => {
    try {
      const ownerId = req.params.ownerId; // ID vlasnika iz URL-a
      if (!ownerId) {
        return res.status(400).json({ message: "Nedostaje ID vlasnika." });
      }

      // Pronalazimo sve vikendice gde se 'vlasnik' polje poklapa sa ID-jem
      const cottages = await CottageModel.find({ vlasnik: ownerId });
      res.status(200).json(cottages);

    } catch (error) {
      console.error("Greska prilikom dohvatanja vikendica vlasnika:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za BRISANJE vikendice
  deleteCottage = async (req: express.Request, res: express.Response) => {
    try {
      const cottageId = req.params.cottageId;
      // Vlasnik ID se salje u telu radi provere
      const { ownerId } = req.body;

      if (!cottageId || !ownerId) {
        return res.status(400).json({ message: "Nedostaje ID vikendice ili vlasnika." });
      }

      // 1. Pronadji vikendicu
      const cottage = await CottageModel.findById(cottageId);
      if (!cottage) {
        return res.status(404).json({ message: "Vikendica nije pronadjena." });
      }

      // 2. Proveri da li ulogovani korisnik zaista poseduje ovu vikendicu
      if (cottage.vlasnik.toString() !== ownerId) {
        return res.status(403).json({ message: "Niste ovlasceni da obrisete ovu vikendicu." });
      }
  

      // 3. Obrisi vikendicu
      await CottageModel.findByIdAndDelete(cottageId);
      res.status(200).json({ message: "Vikendica uspesno obrisana." });

    } catch (error) {
      console.error("Greska prilikom brisanja vikendice:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za dohvatanje JEDNE vikendice po ID-u (za formu za izmenu)
  getCottageById = async (req: express.Request, res: express.Response) => {
    try {
      const cottageId = req.params.cottageId;
      const cottage = await CottageModel.findById(cottageId);
      if (!cottage) {
        return res.status(404).json({ message: "Vikendica nije pronadjena." });
      }
      res.status(200).json(cottage);
    } catch (error) {
      console.error("Greska prilikom dohvatanja vikendice:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  updateCottage = async (req: express.Request, res: express.Response) => {
    try {
      const cottageId = req.params.cottageId;
      // 1.Preuzimamo podatke iz tela
      const {
        naziv,
        mesto,
        usluge,
        cenaLeto,
        cenaZima,
        telefon,
        lat,
        lng,
        ownerId, // Vlasnik ID za proveru
        existingImages // Niz stringova (putanja) slika koje treba zadrzati
      } = req.body;

      // 2. Pronadji vikendicu
      const cottage = await CottageModel.findById(cottageId);
      if (!cottage) {
        return res.status(404).json({ message: "Vikendica nije pronadjena." });
      }

      // 3. Proveri vlasnistvo
      if (cottage.vlasnik.toString() !== ownerId) {
        return res.status(403).json({ message: "Niste ovlasceni da menjate ovu vikendicu." });
      }

      // 4. Identifikuj nove slike (koje je poslao multer)
      const files = req.files as Express.Multer.File[];
      const noveSlikePutanje = files.map(file => `cottage_images/${file.filename}`);

      // 5. Identifikuj slike koje treba zadrzati
      // Frontend salje niz stringova, moramo ga normalizovati
      let slikeZaZadrzati: string[] = [];
      if (typeof existingImages === 'string') {
        slikeZaZadrzati = [existingImages]; // Ako stigne samo jedan string
      } else if (Array.isArray(existingImages)) {
        slikeZaZadrzati = existingImages; // Ako stigne niz
      }

      // 6. Identifikuj i OBRISI slike koje su uklonjene
      const stareSlike = cottage.slike; // Sve slike koje su bile u bazi
      
      stareSlike.forEach(staraSlika => {
        // Ako stara slika NIJE u nizu slika koje treba zadrzati...
        if (!slikeZaZadrzati.includes(staraSlika)) {
          // ...obrisi je sa servera
          const punaPutanja = path.join(__basedir, 'uploads', staraSlika);
          fs.unlink(punaPutanja, (err) => {
            if (err) console.warn("Nije uspelo brisanje stare slike:", punaPutanja, err.message);
            else console.log("Uspesno obrisana slika:", punaPutanja);
          });
        }
      });

      // 3. Azuriraj podatke
      cottage.naziv = naziv;
      cottage.mesto = mesto;
      cottage.telefon = telefon;
      cottage.usluge = usluge;
      if (!cottage.cene) {
        // Ako ne postoji obj 'cene' (npr. stari podatak), kreiraj ga
        cottage.cene = { leto: 0, zima: 0 };
      }
      cottage.cene.leto = parseFloat(cenaLeto);
      cottage.cene.zima = parseFloat(cenaZima);
      
      if (!cottage.koordinate) {
        cottage.koordinate = { lat: 0, lng: 0 };
      }
      cottage.koordinate.lat = parseFloat(lat);
      cottage.koordinate.lng = parseFloat(lng);

      // 8. Postavi NOVU listu slika
      // (Stare koje su zadrzane + nove koje su dodate)
      cottage.slike = [...slikeZaZadrzati, ...noveSlikePutanje];

      await cottage.save();

      res.status(200).json({ message: "Vikendica uspesno azurirana." });

    } catch (error) {
      console.error("Greska prilikom azuriranja vikendice:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

}
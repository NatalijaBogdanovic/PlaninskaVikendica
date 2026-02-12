import bcrypt from 'bcryptjs';
import express from "express";
import RegistrationRequestModel from "../models/registrationRequest.js";
import UserModel from "../models/user.js";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Za __dirname
const __filename = fileURLToPath(import.meta.url);
// __dirname ce biti 'backend/src/controllers'
const __dirname = path.dirname(__filename);
// __basedir ce biti 'backend/src'
const __basedir = path.dirname(__dirname);

export class UserController {

    // Funkcija za registraciju
    register = async (req: express.Request, res: express.Response) => {
    // 1. Preuzmi podatke iz tela zahteva
    const {
        korisnicko_ime,
        lozinka,
        ime,
        prezime,
        pol,
        adresa,
        kontakt_telefon,
        email,
        broj_kreditne_kartice,
        tip, // 'turista' ili 'vlasnik'
        // profilna_slika cemo dodati kasnije
    } = req.body;

    // 2. Osnovna validacija (primer - dodati sve potrebne provere)
    if (!korisnicko_ime || !lozinka || !ime || !prezime || !pol || !adresa || !kontakt_telefon || !email || !tip) {
        return res.status(400).json({ message: "Sva obavezna polja moraju biti popunjena." });
    }
    // Dodatna provera za tip (moze biti samo turista ili vlasnik pri registraciji)
    if (tip !== 'turista' && tip !== 'vlasnik') {
        return res.status(400).json({ message: "Tip korisnika moze biti samo 'turista' ili 'vlasnik'." });
    }
    // Dodatna provera za pol
    if (pol !== 'M' && pol !== 'Z') {
        return res.status(400).json({ message: "Pol može biti samo 'M' ili 'Z'." });
    }

    try {
        // 3. Provera jedinstvenosti korisnickog imena i emaila
        const existingUser = await UserModel.findOne({ $or: [{ korisnicko_ime: korisnicko_ime }, { email: email }] }); //provera da li vec postoji korisnik sa tim imenom ILI emailom
        const existingRequest = await RegistrationRequestModel.findOne({ $or: [{ korisnicko_ime: korisnicko_ime }, { email: email }] });

        if (existingUser || existingRequest) {
        return res.status(400).json({ message: "Korisnicko ime ili email vec postoje." });
        }

        // 4. Validacija lozinke (RegEx)
        // Minimalno 6, maks 10 karaktera, bar 1 veliko slovo, 3 mala, 1 broj, 1 spec. karakter, pocinje slovom
        const passwordRegex = /^(?=.*[A-Z])(?=(?:.*[a-z]){3,})(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~`])^[A-Za-z].{5,9}$/;
        if (!passwordRegex.test(lozinka)) {
        return res.status(400).json({ message: "Lozinka ne ispunjava uslove." });
        }

        // 5. Validacija kreditne kartice (osnovni primer - dodati sve tipove)
        // Diners: pocinje sa 300-303, 36, ili 38, tacno 15 cifara
        const dinersRegex = /^(?:3(?:0[0-3]|[68]\d)\d{12})$/;
        // MasterCard: pocinje sa 51-55, tacno 16 cifara
        const mastercardRegex = /^(?:5[1-5]\d{14})$/;
        // Visa: pocinje sa 4539, 4556, 4916, 4532, 4929, 4485, 4716, tacno 16 cifara
        const visaRegex = /^(?:4(?:539|556|916|532|929|485|716)\d{12})$/;

        let isValidCard = false;
        if (broj_kreditne_kartice) { // Proveravamo samo ako je uneta
            isValidCard = dinersRegex.test(broj_kreditne_kartice) ||
                        mastercardRegex.test(broj_kreditne_kartice) ||
                        visaRegex.test(broj_kreditne_kartice);
            // Napomena: U pravom projektu bi provera bila kompleksnija (npr. Luhn algoritam)
            if(!isValidCard) {
                // Za sada samo logujemo, ne vracamo gresku jer nije obavezno polje svuda
                console.log("Broj kartice nije validan, ali se nastavlja jer nije obavezno polje uvek.")
                // Ako je obavezno: return res.status(400).json({ message: "Broj kreditne kartice nije validan." });
            }
        }


        // 6. Kriptovanje (hash) lozinke
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(lozinka, saltRounds);

        // 7. Kreiranje novog zahteva za registraciju

        const defaultImagePath = 'profile_images/default.png'; // Definisem default putanju
        // Ako postoji req.file, koristi njegov filename, inace koristi defaultImagePath
        const uploadedImagePath = req.file ? `profile_images/${req.file.filename}` : defaultImagePath;

        const newRequest = new RegistrationRequestModel({
        korisnicko_ime: korisnicko_ime,
        lozinka: hashedPassword, // Cuvamo hashiranu lozinku
        ime: ime,
        prezime: prezime,
        pol: pol,
        adresa: adresa,
        kontakt_telefon: kontakt_telefon,
        email: email,
        broj_kreditne_kartice: broj_kreditne_kartice, // Cuvamo ako je uneta
        tip: tip,
        status: "na_cekanju",
        profilna_slika: uploadedImagePath
        });

        await newRequest.save();

        res.status(201).json({ message: "Zahtev za registraciju je uspesno poslat. Sacekajte odobrenje administratora." });

    } catch (error) {
        console.error("Greska prilikom registracije:", error);
        res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
    };

  // Funkcija za login
  login = async (req: express.Request, res: express.Response) => {
    // 1. Preuzmi podatke iz tela zahteva
    const { korisnicko_ime, lozinka } = req.body;

    if (!korisnicko_ime || !lozinka) {
      return res.status(400).json({ message: "Morate uneti i korisnicko ime i lozinku." });
    }

    try {
      // 2. Pronadji korisnika
      // Trazimo korisnika koji ima dato korisnicko ime i koji je tipa 'turista' ili 'vlasnik'
      const user = await UserModel.findOne({
        korisnicko_ime: korisnicko_ime,
        tip: { $in: ['turista', 'vlasnik'] }
      });

      // 3. Provera da li korisnik postoji
      if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronadjen." });
      }

      // 4. Provera da li je nalog aktivan (admin ga nije deaktivirao)
      if (user.status !== 'aktivan') {
        return res.status(403).json({ message: "Vas nalog je deaktiviran. Kontaktirajte administratora." });
      }

      // 5. Provera lozinke
      // Koristimo bcrypt.compare za poredjenje unete lozinke i hash-ovane lozinke iz baze
      const isPasswordMatch = await bcrypt.compare(lozinka, user.lozinka);

      if (!isPasswordMatch) {
        return res.status(400).json({ message: "Pogresna lozinka." });
      }

      // 6. Uspeh - Vrati korisnika (bez lozinke!)
      // Postavljamo lozinku na prazan string pre slanja odgovora
      user.lozinka = "";

      res.status(200).json(user);

    } catch (error) {
      console.error("Greska prilikom prijave:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za login ADMINISTRATORA
  adminLogin = async (req: express.Request, res: express.Response) => {
    // 1. Preuzmi podatke
    const { korisnicko_ime, lozinka } = req.body;

    if (!korisnicko_ime || !lozinka) {
      return res.status(400).json({ message: "Morate uneti i korisnicko ime i lozinku." });
    }

    try {
      // 2. Pronadji administratora
      // Trazimo korisnika koji ima dato korisnicko ime I koji je tipa 'admin'
      const user = await UserModel.findOne({
        korisnicko_ime: korisnicko_ime,
        tip: 'admin'
      });

      // 3. Provera da li korisnik postoji
      if (!user) {
        // Koristimo genericku poruku da ne otkrivamo da li je problem ime ili lozinka
        return res.status(404).json({ message: "Pogresno korisnicko ime ili lozinka." });
      }

      // 4. Provera da li je nalog aktivan (iako je admin, za svaki slucaj)
      if (user.status !== 'aktivan') {
        return res.status(403).json({ message: "Vas nalog je deaktiviran." });
      }

      // 5. Provera lozinke
      const isPasswordMatch = await bcrypt.compare(lozinka, user.lozinka);

      if (!isPasswordMatch) {
        return res.status(400).json({ message: "Pogresno korisnicko ime ili lozinka." });
      }

      // 6. Uspeh - Vrati korisnika (bez lozinke!)
      user.lozinka = "";
      res.status(200).json(user);

    } catch (error) {
      console.error("Greska prilikom prijave administratora:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za dohvatanje SVIH zahteva za registraciju (koji cekaju)
  getRegistrationRequests = async (req: express.Request, res: express.Response) => {
    try {
      // Pronadji sve zahteve koji imaju status "na_cekanju"
      const requests = await RegistrationRequestModel.find({ status: "na_cekanju" });
      res.status(200).json(requests);

    } catch (error) {
      console.error("Greska prilikom dohvatanja zahteva za registraciju:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za OBRADU zahteva (odobravanje / odbijanje)
  processRegistrationRequest = async (req: express.Request, res: express.Response) => {
    // Admin salje ID zahteva i akciju ('odobri' ili 'odbij')
    const { requestId, akcija } = req.body;

    if (!requestId || !akcija) {
      return res.status(400).json({ message: "Nedostaje ID zahteva ili akcija." });
    }

    try {
      // 1. Pronadji zahtev
      const request = await RegistrationRequestModel.findById(requestId);
      if (!request) {
        return res.status(404).json({ message: "Zahtev nije pronadjen." });
      }

      if (akcija === 'odobri') {
        // 2.1 Ako je 'odobri' -> Kreiraj novog korisnika u 'users' kolekciji
        const newUser = new UserModel({
          korisnicko_ime: request.korisnicko_ime,
          lozinka: request.lozinka, // Lozinka je vec hashovana prilikom registracije
          ime: request.ime,
          prezime: request.prezime,
          pol: request.pol,
          adresa: request.adresa,
          kontakt_telefon: request.kontakt_telefon,
          email: request.email,
          profilna_slika: request.profilna_slika, // Cuvamo putanju do slike
          broj_kreditne_kartice: request.broj_kreditne_kartice,
          tip: request.tip,
          status: "aktivan" // Novi korisnik je odmah aktivan
        });

        await newUser.save(); // Sacuvaj korisnika

        // 3.1 Obrisi zahtev iz 'registration_requests'
        await RegistrationRequestModel.findByIdAndDelete(requestId);

        res.status(200).json({ message: "Korisnik uspesno odobren." });

      } else if (akcija === 'odbij') {
        // 2.2 Ako je 'odbij' -> Azuriraj status zahteva na 'odbijen'
        request.status = 'odbijen';
        await request.save();

        res.status(200).json({ message: "Zahtev uspesno odbijen." });

      } else {
        return res.status(400).json({ message: "Nepoznata akcija." });
      }

    } catch (error) {
      console.error("Greska prilikom obrade zahteva:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za promenu lozinke
  changePassword = async (req: express.Request, res: express.Response) => {
    // 1. Preuzmi podatke iz tela
    // Oslanjamo se da nam frontend salje korisnicko ime ulogovanog korisnika
    const { korisnicko_ime, stara_lozinka, nova_lozinka, ponovljena_nova_lozinka } = req.body;

    if (!korisnicko_ime || !stara_lozinka || !nova_lozinka || !ponovljena_nova_lozinka) {
      return res.status(400).json({ message: "Sva polja su obavezna." });
    }

    if (nova_lozinka !== ponovljena_nova_lozinka) {
      return res.status(400).json({ message: "Nova lozinka i ponovljena lozinka se ne poklapaju." });
    }

    if (stara_lozinka === nova_lozinka) {
      return res.status(400).json({ message: "Nova lozinka ne sme biti ista kao stara." });
    }

    try {
      // pronadji korisnika
      const user = await UserModel.findOne({ korisnicko_ime: korisnicko_ime });

      if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronadjen." });
      }

      // proveri staru lozinku
      const isPasswordMatch = await bcrypt.compare(stara_lozinka, user.lozinka);
      if (!isPasswordMatch) {
        return res.status(400).json({ message: "Stara lozinka nije ispravna." });
      }

      // validacija nove lozinke (isti RegEx kao kod registracije)
      const passwordRegex = /^(?=.*[A-Z])(?=(?:.*[a-z]){3,})(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~`])^[A-Za-z].{5,9}$/;
      if (!passwordRegex.test(nova_lozinka)) {
        return res.status(400).json({ message: "Nova lozinka ne ispunjava uslove (6-10 karaktera, 1 veliko i 3 mala slova, 1 broj, 1 spec. znak, pocinje slovom)." });
      }

      // hash-uj i sacuvaj novu lozinku
      const saltRounds = 10;
      user.lozinka = await bcrypt.hash(nova_lozinka, saltRounds);
      await user.save();

      res.status(200).json({ message: "Lozinka uspesno promenjena. Prijavite se ponovo." });

    } catch (error) {
      console.error("Greska prilikom promene lozinke:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  // Funkcija za azuriranje profila korisnika
  updateUser = async (req: express.Request, res: express.Response) => {
    try {
      // 1. Preuzmi podatke iz tela (FormData)
      const {
        userId, // ID korisnika koga azuriramo
        ime,
        prezime,
        adresa,
        kontakt_telefon,
        email,
        broj_kreditne_kartice
        // Ne dozvoljavamo promenu korisnickog imena, tipa, statusa...
      } = req.body;

      if (!userId || !ime || !prezime || !adresa || !kontakt_telefon || !email) {
        return res.status(400).json({ message: "Sva obavezna polja moraju biti popunjena." });
      }

      // 2. Pronadji korisnika
      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronadjen." });
      }

      // 3. Proveri jedinstvenost email-a (ako se menja)
      if (user.email !== email) {
        const existing = await UserModel.findOne({ email: email });
        if (existing) {
          return res.status(400).json({ message: "Novi email vec postoji u sistemu." });
        }
      }
      
      // 4. Azuriraj tekstualne podatke
      user.ime = ime;
      user.prezime = prezime;
      user.adresa = adresa;
      user.kontakt_telefon = kontakt_telefon;
      user.email = email;
      // Ako polje stigne kao prazan string, sacuvaj ga, 
      // ako ne stigne (undefined), ne diraj staro (iako bi uvek trebalo da stigne)
      if(broj_kreditne_kartice !== undefined) {
         user.broj_kreditne_kartice = broj_kreditne_kartice;
      }

      // 5. Proveri da li je poslata NOVA slika
      if (req.file) {
        // Nova slika je upload-ovana
        const novaPutanja = `profile_images/${req.file.filename}`;

        // 6. Obrisi STARU sliku (ako nije default.png)
        const staraPutanja = user.profilna_slika;
        if (staraPutanja && staraPutanja !== 'profile_images/default.png') {
          // Kreiraj punu putanju do stare slike
          // __basedir je 'backend/src'
          const punaPutanja = path.join(__basedir, 'uploads', staraPutanja);
          
          fs.unlink(punaPutanja, (err) => {
            if (err) {
              console.warn("Nije uspelo brisanje stare slike:", punaPutanja, err.message);
            } else {
              console.log("Uspesno obrisana stara slika:", punaPutanja);
            }
          });
        }
        
        // 7. Postavi NOVU putanju
        user.profilna_slika = novaPutanja;
      }
      
      // 8. Sacuvaj korisnika
      await user.save();
      
      // 9. Vrati azuriranog korisnika (bez lozinke)
      user.lozinka = ""; // OBAVEZNO ukloni lozinku pre slanja
      res.status(200).json(user);

    } catch (error) {
      console.error("Greska prilikom azuriranja korisnika:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };



  //DEO ZA ADMINA

  /**
   * Admin: Dohvata sve korisnike (turiste i vlasnike)
   */
  getAllUsers = async (req: express.Request, res: express.Response) => {
    try {
      // Pronadji sve korisnike koji su 'turista' ili 'vlasnik'
      // Izbaci lozinku iz rezultata
      const users = await UserModel.find({
        tip: { $in: ['turista', 'vlasnik'] }
      }).select('-lozinka'); 
      
      res.status(200).json(users);

    } catch (error) {
      console.error("Greska kod getAllUsers:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  /**
   * Admin: Dodaje novog korisnika (preskace odobravanje)
   */
  adminAddUser = async (req: express.Request, res: express.Response) => {
    // 1. Preuzmi podatke
    const {
      korisnicko_ime, lozinka, ime, prezime, pol, adresa, kontakt_telefon, email, broj_kreditne_kartice, tip
    } = req.body;

    // 2. Validacija (osnovna)
    if (!korisnicko_ime || !lozinka || !ime || !prezime || !pol || !adresa || !kontakt_telefon || !email || !tip) {
      return res.status(400).json({ message: "Sva polja su obavezna." });
    }
    if (tip !== 'turista' && tip !== 'vlasnik') {
      return res.status(400).json({ message: "Tip moze biti samo 'turista' ili 'vlasnik'." });
    }

    try {
      // 3. Provera jedinstvenosti korisnickog imena i emaila
      const existingUser = await UserModel.findOne({ $or: [{ korisnicko_ime: korisnicko_ime }, { email: email }] });
      const existingRequest = await RegistrationRequestModel.findOne({ $or: [{ korisnicko_ime: korisnicko_ime }, { email: email }] });

      if (existingUser || existingRequest) {
        return res.status(400).json({ message: "Korisnicko ime ili email vec postoje." });
      }

     // 4. Validacija lozinke (RegEx)
      const passwordRegex = /^(?=.*[A-Z])(?=(?:.*[a-z]){3,})(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~`])^[A-Za-z].{5,9}$/;
      if (!passwordRegex.test(lozinka)) {
        return res.status(400).json({ message: "Lozinka ne ispunjava uslove." });
      }
      
      // 5. Kriptovanje lozinke
      const hashedPassword = await bcrypt.hash(lozinka, 10);

      // 6. Slika (ista logika kao u 'register' funkciji)
      const defaultImagePath = 'profile_images/default.png';
      const uploadedImagePath = req.file ? `profile_images/${req.file.filename}` : defaultImagePath;

      // 7. Kreiraj novog korisnika (direktno u UserModel, preskacemo 'registration_requests')
      const newUser = new UserModel({
        korisnicko_ime: korisnicko_ime,
        lozinka: hashedPassword,
        ime: ime,
        prezime: prezime,
        pol: pol,
        adresa: adresa,
        kontakt_telefon: kontakt_telefon,
        email: email,
        broj_kreditne_kartice: broj_kreditne_kartice,
        tip: tip,
        profilna_slika: uploadedImagePath,
        status: "aktivan" // Admin kreira odmah aktivne korisnike
      });

      await newUser.save();
      res.status(201).json({ message: "Korisnik uspesno dodat." });

    } catch (error) {
      console.error("Greska kod adminAddUser:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  /**
   * Admin: Azurira tekstualne podatke korisnika (ime, email, tip, status)
   * Napomena: Ova funkcija ne menja sliku.
   */
  adminUpdateUser = async (req: express.Request, res: express.Response) => {
    // 1. Citamo '_id' umesto 'userId'
    const { _id, ime, prezime, adresa, kontakt_telefon, email, tip, status } = req.body;
    // 2. Mapiramo ga na 'userId' koji ostatak funkcije ocekuje
    const userId = _id;
    
    if (!userId || !ime || !prezime || !adresa || !kontakt_telefon || !email || !tip || !status) {
        return res.status(400).json({ message: "Sva polja su obavezna." });
    }

    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronadjen." });
      }

      // Provera jedinstvenosti emaila ako se menja 
      if (user.email !== email) {
        const existing = await UserModel.findOne({ email: email });
        if (existing) {
          return res.status(400).json({ message: "Novi email vec postoji u sistemu." });
        }
      }

      user.ime = ime;
      user.prezime = prezime;
      user.adresa = adresa;
      user.kontakt_telefon = kontakt_telefon;
      user.email = email;
      user.tip = tip;
      user.status = status; // Admin moze da menja i tip i status
      
      await user.save();
      res.status(200).json({ message: "Korisnik uspesno azuriran." });
      
    } catch (error) {
      console.error("Greska kod adminUpdateUser:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  /**
   * Admin: Menja status korisnika (aktivan/deaktiviran) 
   */
  adminToggleStatus = async (req: express.Request, res: express.Response) => {
    const { userId, status } = req.body;
    
    if (!userId || !status) {
      return res.status(400).json({ message: "Nedostaje ID korisnika ili novi status." });
    }
    if (status !== 'aktivan' && status !== 'deaktiviran') {
      return res.status(400).json({ message: "Status moze biti samo 'aktivan' ili 'deaktiviran'." });
    }

    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronadjen." });
      }
      
      user.status = status;
      await user.save();
      res.status(200).json({ message: `Korisnik je sada ${status}.` });

    } catch (error) {
      console.error("Greska kod adminToggleStatus:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

  /**
   * Admin: Brise korisnika i njegovu profilnu sliku
   */
  adminDeleteUser = async (req: express.Request, res: express.Response) => {
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ message: "Nedostaje ID korisnika." });
    }

    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "Korisnik nije pronadjen." });
      }
      
      // 1. Obrisi sliku (logika iz updateUser funkcije)
      const staraPutanja = user.profilna_slika;
      if (staraPutanja && staraPutanja !== 'profile_images/default.png') {
        const punaPutanja = path.join(__basedir, 'uploads', staraPutanja);
        
        fs.unlink(punaPutanja, (err) => {
          if (err) console.warn("Nije uspelo brisanje slike obrisanog korisnika:", punaPutanja);
          else console.log("Obrisana slika korisnika:", punaPutanja);
        });
      }

      // 2. Obrisi korisnika iz baze
      await UserModel.findByIdAndDelete(userId);
      
      res.status(200).json({ message: "Korisnik uspesno obrisan." });

    } catch (error) {
      console.error("Greska kod adminDeleteUser:", error);
      res.status(500).json({ message: "Doslo je do greske na serveru." });
    }
  };

}
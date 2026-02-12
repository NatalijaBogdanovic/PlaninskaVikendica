import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import path from 'path';
import { fileURLToPath } from 'url';
import userRouter from "./routers/user.router.js";
import cottageRouter from "./routers/cottage.router.js";
import reservationRouter from "./routers/reservation.router.js";
// Importi za admina
import bcrypt from 'bcryptjs';
import UserModel from './models/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

//Poboljsana funkcija za inicijalizaciju admina
const initializeAdmin = async () => {
  try {
    const adminUsername = 'admin';
    const adminPassword = 'Admin123!'; // Lozinka koja mora biti u bazi
    const saltRounds = 10;

    const existingAdmin = await UserModel.findOne({ korisnicko_ime: adminUsername });

    if (!existingAdmin) {
      // 1. Admin NE POSTOJI -> Kreiraj ga
      console.log('Admin nalog nije pronadjen, kreiram novi...');
      const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

      const newAdmin = new UserModel({
        korisnicko_ime: adminUsername,
        lozinka: hashedPassword,
        ime: "Admin",
        prezime: "Admin",
        pol: "M", // Obavezno polje
        adresa: "Admin Adresa",
        kontakt_telefon: "000",
        email: "admin@example.com", // Jedinstven email
        profilna_slika: "profile_images/default.png",
        tip: "admin",
        status: "aktivan"
      });

      await newAdmin.save();
      console.log('Novi admin nalog uspesno kreiran (Lozinka: Admin123!)');

    } else {
      // 2. Admin POSTOJI -> Proveri da li se lozinka poklapa
      const isPasswordMatch = await bcrypt.compare(adminPassword, existingAdmin.lozinka);

      if (isPasswordMatch) {
        // 3. Lozinka se poklapa, sve je u redu
        console.log('Admin nalog je vec ispravno konfigurisan (Lozinka: Admin123!).');
      } else {
        // 4. Lozinka se NE POKLAPA -> Azuriraj je!
        console.log('Admin lozinka nije ispravna. Azuriram hash na "Admin123!"...');
        const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);
        existingAdmin.lozinka = hashedPassword;
        await existingAdmin.save();
        console.log('Admin lozinka uspesno azurirana.');
      }
    }
  } catch (error) {
    console.error('Greska prilikom inicijalizacije admin naloga:', error);
  }
};


// Glavna funkcija za pokretanje servera
const startServer = async () => {
  try {
    // 1. Povezi se na bazu
    await mongoose.connect("mongodb://localhost:27017/planinskaVikendica");
    console.log("MongoDB konekcija uspesno uspostavljena");

    // 2. Inicijalizuj admina (sacekaj da zavrsi)
    await initializeAdmin();

    // 3. Postavi rutere
    const router = express.Router();
    router.use("/users", userRouter);
    router.use("/cottages", cottageRouter);
    router.use("/reservations", reservationRouter);

    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
    app.use("/", router);

    // 4. Pokreni server
    app.listen(4000, () => console.log(`Express server pokrenut na portu 4000`));

  } catch (error) {
    console.error("Greska pri pokretanju servera:", error);
  }
};

startServer();
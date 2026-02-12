import express from "express";
import { UserController } from "../controllers/user.controller.js";
import { uploadProfile } from '../config/multer.config.js';

const userRouter = express.Router();
const userController = new UserController();

// Ruta za registraciju (POST zahtev na /users/register)
userRouter.route("/register").post(
  // 1. Prvo ide multer middleware za obradu fajla 'profilna_slika'
  uploadProfile.single('profilna_slika'),
  async (req: express.Request, res: express.Response) => {
     try {
        await new UserController().register(req, res);
     } catch (error) {
       console.error("Greska u user.router pri pozivu register:", error);
       if (!res.headersSent) { // Proveri da li je odgovor vec poslat
          res.status(500).json({ message: "Serverska greska pri obradi registracije." });
       }
     }
   }
);

// Ruta za login (POST zahtev na /users/login)
userRouter.route("/login").post(
 async (req: express.Request, res: express.Response) => {
    try {
        await new UserController().login(req, res);
    } catch (error) {
        console.error("Greska u user.router pri pozivu login:", error);
         if (!res.headersSent) {
           res.status(500).json({ message: "Serverska greska pri obradi prijave." });
        }
    }
  }
);

// Ruta za admin login (POST zahtev na /users/admin-login)
userRouter.route("/admin-login").post(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().adminLogin(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu adminLogin:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska pri obradi prijave administratora." });
      }
    }
  }
);

// Ruta za dohvatanje svih zahteva za registraciju
userRouter.route("/registration-requests").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().getRegistrationRequests(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu getRegistrationRequests:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska pri dohvatanju zahteva." });
      }
    }
  }
);

// Ruta za obradu zahteva (odobri/odbij)
userRouter.route("/process-request").post(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().processRegistrationRequest(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu processRegistrationRequest:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska pri obradi zahteva." });
      }
    }
  }
);

// Ruta za promenu lozinke (POST zahtev na /users/changePassword)
userRouter.route("/changePassword").post(
  async (req: express.Request, res: express.Response) => {
     try {
        await new UserController().changePassword(req, res);
     } catch (error) {
        console.error("Greska u user.router pri pozivu changePassword:", error);
         if (!res.headersSent) {
           res.status(500).json({ message: "Serverska greska pri promeni lozinke." });
        }
     }
  }
);

// Ruta za azuriranje korisnika (profil)
// PUT /users/update
userRouter.route("/update").put(
  // Koristi isti middleware kao za registraciju za sliku
  uploadProfile.single('profilna_slika'), 
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().updateUser(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu updateUser:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska pri azuriranju profila." });
      }
    }
  }
);

// RUTE ZA ADMINA (Upravljanje korisnicima)

// GET /users/admin/all-users
userRouter.route("/admin/all-users").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().getAllUsers(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu getAllUsers:", error);
      if (!res.headersSent) res.status(500).json({ message: "Serverska greska." });
    }
  }
);

// POST /users/admin/add-user
userRouter.route("/admin/add-user").post(
  // Koristimo isti multer kao za registraciju
  uploadProfile.single('profilna_slika'),
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().adminAddUser(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu adminAddUser:", error);
      if (!res.headersSent) res.status(500).json({ message: "Serverska greska." });
    }
  }
);

// PUT /users/admin/update-user (Azurira tekstualne podatke)
userRouter.route("/admin/update-user").put(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().adminUpdateUser(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu adminUpdateUser:", error);
      if (!res.headersSent) res.status(500).json({ message: "Serverska greska." });
    }
  }
);

// PUT /users/admin/toggle-status (Deaktivacija/Aktivacija)
userRouter.route("/admin/toggle-status").put(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().adminToggleStatus(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu adminToggleStatus:", error);
      if (!res.headersSent) res.status(500).json({ message: "Serverska greska." });
    }
  }
);

// DELETE /users/admin/delete-user/:userId
userRouter.route("/admin/delete-user/:userId").delete(
  async (req: express.Request, res: express.Response) => {
    try {
      await new UserController().adminDeleteUser(req, res);
    } catch (error) {
      console.error("Greska u user.router pri pozivu adminDeleteUser:", error);
      if (!res.headersSent) res.status(500).json({ message: "Serverska greska." });
    }
  }
);


export default userRouter;
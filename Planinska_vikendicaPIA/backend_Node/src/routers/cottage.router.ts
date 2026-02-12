import express from "express";
import { CottageController } from "../controllers/cottage.controller.js";
import { uploadCottage } from "../config/multer.config.js";

const cottageRouter = express.Router();
const cottageController = new CottageController();

// Ruta za dohvatanje svih vikendica (sa pretragom i sortiranjem)
// GET /cottages/
cottageRouter.route("/").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await cottageController.getAllCottages(req, res);
    } catch (error) {
      console.error("Greska u cottage.router pri pozivu getAllCottages:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);

// Ruta za dohvatanje statistike za pocetnu stranu
// GET /cottages/stats
cottageRouter.route("/stats").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await cottageController.getHomepageStats(req, res);
    } catch (error) {
      console.error("Greska u cottage.router pri pozivu getHomepageStats:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);

// Ruta za dodavanje nove vikendice
// POST /cottages/add
cottageRouter.route("/add").post(
  // Koristimo multer da obradi do 10 fajlova iz polja 'slike'
  uploadCottage.array('slike', 10),
  async (req: express.Request, res: express.Response) => {
    try {
      await new CottageController().addCottage(req, res);
    } catch (error) {
      console.error("Greska u cottage.router pri pozivu addCottage:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska pri dodavanju vikendice." });
      }
    }
  }
);

// Ruta za dohvatanje svih vikendica jednog vlasnika
// GET /cottages/owner/:ownerId
cottageRouter.route("/owner/:ownerId").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await new CottageController().getOwnerCottages(req, res);
    } catch (error) {
      console.error("Greska u cottage.router pri pozivu getOwnerCottages:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);


// Ruta /cottages/:cottageId

cottageRouter.route("/:cottageId")
  // Dohvatanje jedne vikendice po ID-u
  .get(
    async (req: express.Request, res: express.Response) => {
      try {
        await new CottageController().getCottageById(req, res);
      } catch (error) {
        console.error("Greska u cottage.router pri pozivu getCottageById:", error);
        if (!res.headersSent) {
          res.status(500).json({ message: "Serverska greska." });
        }
      }
    }
  )
  
  // Azuriranje jedne vikendice
  .put(
    uploadCottage.array('slike', 10),
    async (req: express.Request, res: express.Response) => {
      try {
        await new CottageController().updateCottage(req, res);
      } catch (error) {
        console.error("Greska u cottage.router pri pozivu updateCottage:", error);
        if (!res.headersSent) {
          res.status(500).json({ message: "Serverska greska." });
        }
      }
    }
  )

// Ruta za brisanje vikendice
// DELETE /cottages/:cottageId
  .delete(
    async (req: express.Request, res: express.Response) => {
      try {
        await new CottageController().deleteCottage(req, res);
      } catch (error) {
        console.error("Greska u cottage.router pri pozivu deleteCottage:", error);
        if (!res.headersSent) {
          res.status(500).json({ message: "Serverska greska." });
        }
      }
    }
  );


export default cottageRouter;
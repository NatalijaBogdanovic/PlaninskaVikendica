import express from "express";
import { ReservationController } from "../controllers/reservation.controller.js";

const reservationRouter = express.Router();
const reservationController = new ReservationController();

// Ruta za kreiranje nove rezervacije
// POST /reservations/create
reservationRouter.route("/create").post(
  async (req: express.Request, res: express.Response) => {
    try {
      await reservationController.createReservation(req, res);
    } catch (error) {
      console.error("Greska u reservation.router pri pozivu createReservation:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);

// Ruta za dohvatanje svih rezervacija jednog turiste
// GET /reservations/turista/:turistaId
reservationRouter.route("/turista/:turistaId").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await reservationController.getTuristaReservations(req, res);
    } catch (error) {
      console.error("Greska u reservation.router pri pozivu getTuristaReservations:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);

// Dohvatanje rezervacija za vlasnika
// GET /reservations/owner/:ownerId
reservationRouter.route("/owner/:ownerId").get(
  async (req: express.Request, res: express.Response) => {
    try {
      await reservationController.getOwnerReservations(req, res);
    } catch (error) {
      console.error("Greska u reservation.router pri pozivu getOwnerReservations:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);

// Obrada rezervacije (potvrda/odbijanje)
// PUT /reservations/process
reservationRouter.route("/process").put(
  async (req: express.Request, res: express.Response) => {
    try {
      await reservationController.processReservation(req, res);
    } catch (error) {
      console.error("Greska u reservation.router pri pozivu processReservation:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Serverska greska." });
      }
    }
  }
);

export default reservationRouter;
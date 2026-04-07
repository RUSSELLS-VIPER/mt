const express = require("express");
const {
  bookAppointment,
  myAppointments,
  allAppointments,
  cancelAppointment
} = require("../controllers/appointmentController");
const authMiddleware = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/appointments", authMiddleware, bookAppointment);
router.get("/my-appointments", authMiddleware, myAppointments);
router.get("/all-appointments", authMiddleware, adminOnly, allAppointments);
router.patch("/appointments/:id/cancel", authMiddleware, cancelAppointment);

module.exports = router;

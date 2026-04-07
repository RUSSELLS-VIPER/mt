const express = require("express");
const {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor
} = require("../controllers/doctorController");
const authMiddleware = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/doctors", getDoctors);
router.post("/doctors", authMiddleware, adminOnly, createDoctor);
router.patch("/doctors/:id", authMiddleware, adminOnly, updateDoctor);
router.delete("/doctors/:id", authMiddleware, adminOnly, deleteDoctor);
router.post("/doctors/:id/update", authMiddleware, adminOnly, updateDoctor);
router.post("/doctors/:id/delete", authMiddleware, adminOnly, deleteDoctor);

module.exports = router;

const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

const parseSlots = (availableSlots) => {
  if (availableSlots === undefined) {
    return undefined;
  }
  if (!Array.isArray(availableSlots)) {
    throw new Error("availableSlots must be an array.");
  }

  const normalizedSlots = availableSlots.map((slot) => ({
    date: String(slot?.date || "").trim(),
    time: String(slot?.time || "").trim()
  }));

  const invalidSlot = normalizedSlots.find((slot) => !slot.date || !slot.time);
  if (invalidSlot) {
    throw new Error("Each slot must have date and time.");
  }

  return normalizedSlots;
};

const getDoctors = async (req, res) => {
  try {
    const { q } = req.query;
    const filter = q
      ? {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { specialization: { $regex: q, $options: "i" } }
          ]
        }
      : {};

    const doctors = await Doctor.find(filter).sort({ name: 1 });
    return res.json(doctors);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch doctors.", error: error.message });
  }
};

const createDoctor = async (req, res) => {
  try {
    const { name, specialization, fees, availableSlots } = req.body;

    if (!name || !specialization || fees === undefined) {
      return res.status(400).json({ message: "name, specialization and fees are required." });
    }

    const parsedFees = Number(fees);
    if (Number.isNaN(parsedFees) || parsedFees < 0) {
      return res.status(400).json({ message: "fees must be a non-negative number." });
    }

    const normalizedSlots = parseSlots(availableSlots) || [];

    const doctor = await Doctor.create({
      name: String(name).trim(),
      specialization: String(specialization).trim(),
      fees: parsedFees,
      availableSlots: normalizedSlots
    });

    return res.status(201).json(doctor);
  } catch (error) {
    return res.status(500).json({ message: "Could not create doctor.", error: error.message });
  }
};

const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, specialization, fees, availableSlots } = req.body;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    if (name !== undefined) doctor.name = String(name).trim();
    if (specialization !== undefined) doctor.specialization = String(specialization).trim();
    if (fees !== undefined) {
      const parsedFees = Number(fees);
      if (Number.isNaN(parsedFees) || parsedFees < 0) {
        return res.status(400).json({ message: "fees must be a non-negative number." });
      }
      doctor.fees = parsedFees;
    }

    if (availableSlots !== undefined) {
      doctor.availableSlots = parseSlots(availableSlots);
    }

    await doctor.save();
    return res.json(doctor);
  } catch (error) {
    const status = error.message.includes("availableSlots") || error.message.includes("Each slot")
      ? 400
      : 500;
    return res.status(status).json({ message: "Could not update doctor.", error: error.message });
  }
};

const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    const activeAppointments = await Appointment.countDocuments({
      doctorId: id,
      status: "booked"
    });

    if (activeAppointments > 0) {
      return res.status(409).json({ message: "Cannot delete doctor with active booked appointments." });
    }

    await Doctor.findByIdAndDelete(id);
    return res.json({ message: "Doctor deleted." });
  } catch (error) {
    return res.status(500).json({ message: "Could not delete doctor.", error: error.message });
  }
};

module.exports = { getDoctors, createDoctor, updateDoctor, deleteDoctor };

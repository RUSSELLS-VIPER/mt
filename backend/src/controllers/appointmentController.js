const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time } = req.body;
    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: "doctorId, date and time are required." });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    const slotExists = doctor.availableSlots.some((slot) => slot.date === date && slot.time === time);
    if (!slotExists) {
      return res.status(400).json({ message: "Selected slot is unavailable for this doctor." });
    }

    const alreadyBooked = await Appointment.findOne({
      doctorId,
      date,
      time,
      status: "booked"
    });

    if (alreadyBooked) {
      return res.status(409).json({ message: "Slot already booked." });
    }

    const appointment = await Appointment.create({
      userId: req.user.id,
      doctorId,
      date,
      time,
      status: "booked"
    });

    const populated = await Appointment.findById(appointment._id).populate("doctorId", "name specialization fees");
    return res.status(201).json(populated);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Slot already booked." });
    }
    return res.status(500).json({ message: "Booking failed.", error: error.message });
  }
};

const myAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user.id })
      .populate("doctorId", "name specialization fees")
      .sort({ createdAt: -1 });
    return res.json(appointments);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch appointments.", error: error.message });
  }
};

const allAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("doctorId", "name specialization fees")
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });
    return res.json(appointments);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch appointments.", error: error.message });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    const isOwner = appointment.userId.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "You cannot cancel this appointment." });
    }

    appointment.status = "cancelled";
    await appointment.save();
    return res.json({ message: "Appointment cancelled." });
  } catch (error) {
    return res.status(500).json({ message: "Cancel failed.", error: error.message });
  }
};

module.exports = { bookAppointment, myAppointments, allAppointments, cancelAppointment };

const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    time: { type: String, required: true }
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    fees: { type: Number, required: true },
    availableSlots: { type: [slotSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);

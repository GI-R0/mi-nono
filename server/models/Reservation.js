import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 80 },
    telefono: { type: String, required: true, trim: true, match: /^[0-9+\s]{9,15}$/ },
    fecha: { type: Date, required: true },
    hora: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    personas: { type: Number, required: true, min: 1, max: 30 },
    notas: { type: String, trim: true, maxlength: 300, default: "" },
    estado: { type: String, enum: ["pendiente", "confirmada", "cancelada"], default: "pendiente" },
  },
  { timestamps: true }
);

export default mongoose.model("Reservation", reservationSchema);
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config";
import Reservation from "./models/Reservation.js";
import Photo from "./models/Photo.js";


const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const DIAS_SEMANA_ES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

// Ajusta estos días y franjas para que coincidan con src/data/restaurant.js
const HORARIOS_RESTAURANTE = [
  { day: "Lunes", closed: true, slots: [] },
  { day: "Martes", closed: false, slots: ["13:30-16:00", "20:30-23:30"] },
  { day: "Miércoles", closed: false, slots: ["13:30-16:00", "20:30-23:30"] },
  { day: "Jueves", closed: false, slots: ["13:30-16:00", "20:30-23:30"] },
  { day: "Viernes", closed: false, slots: ["13:30-16:00", "20:30-23:30"] },
  { day: "Sábado", closed: false, slots: ["13:30-16:30", "20:30-23:30"] },
  { day: "Domingo", closed: false, slots: ["13:30-16:30"] },
];

function horaAMinutosServidor(horaStr) {
  if (typeof horaStr !== "string") return null;
  const match = horaStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function validarReservaEnHorario(fechaStr, horaStr) {
  if (typeof fechaStr !== "string") {
    return { ok: false, error: "Fecha no válida" };
  }
  const match = fechaStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { ok: false, error: "Formato de fecha no válido (usa AAAA-MM-DD)" };
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const fechaUTC = new Date(Date.UTC(year, month, day));

  if (
    fechaUTC.getUTCFullYear() !== year ||
    fechaUTC.getUTCMonth() !== month ||
    fechaUTC.getUTCDate() !== day
  ) {
    return { ok: false, error: "Fecha inexistente" };
  }

  const minutos = horaAMinutosServidor(horaStr);
  if (minutos === null) {
    return { ok: false, error: "Hora no válida" };
  }

  const nombreDia = DIAS_SEMANA_ES[fechaUTC.getUTCDay()];
  const configDia = HORARIOS_RESTAURANTE.find(
    (item) => item.day.toLowerCase() === nombreDia.toLowerCase()
  );

  if (!configDia || configDia.closed) {
    return {
      ok: false,
      error: `El restaurante está cerrado los ${nombreDia.toLowerCase()}s`,
    };
  }

  const slots = Array.isArray(configDia.slots) ? configDia.slots : [];
  const dentro = slots.some((slot) => {
    const [ini, fin] = String(slot).split("-");
    const minIni = horaAMinutosServidor(ini);
    const minFin = horaAMinutosServidor(fin);
    if (minIni === null || minFin === null) return false;
    return minutos >= minIni && minutos <= minFin;
  });

  if (!dentro) {
    return {
      ok: false,
      error: `Hora fuera del horario del ${nombreDia.toLowerCase()} (${slots.join(", ")})`,
    };
  }

  return { ok: true };
}

function requireAdmin(req, res, next) {
  const claveRecibida = req.header("x-admin-key");
  const claveEsperada = process.env.ADMIN_KEY;

  if (!claveEsperada) {
    return res.status(500).json({ ok: false, error: "ADMIN_KEY no configurada en el servidor" });
  }

  if (!claveRecibida || claveRecibida !== claveEsperada) {
    return res.status(401).json({ ok: false, error: "No autorizado" });
  }

  next();
}

app.get("/api/salud", (req, res) => {
  res.json({ ok: true, servicio: "Mi Nono API" });
});

app.post("/api/reservas", async (req, res) => {
  try {
    const { nombre, telefono, fecha, hora, personas, notas } = req.body;

    const chequeoHorario = validarReservaEnHorario(fecha, hora);
    if (!chequeoHorario.ok) {
      return res.status(400).json({ ok: false, error: chequeoHorario.error });
    }

    const reserva = await Reservation.create({ nombre, telefono, fecha, hora, personas, notas });
    res.status(201).json({ ok: true, id: reserva._id });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ ok: false, error: "Datos no válidos" });
    }
    console.error(err);
    res.status(500).json({ ok: false, error: "Error del servidor" });
  }
});

// Ruta protegida: solo administrador con cabecera x-admin-key
app.get("/api/reservas", requireAdmin, async (req, res) => {
  try {
    const { fecha, telefono, estado } = req.query;
    const filtro = {};

    if (telefono) {
      filtro.telefono = telefono.trim();
    }

    if (estado) {
      filtro.estado = estado;
    }

    if (fecha) {
      const inicio = new Date(`${fecha}T00:00:00.000Z`);
      const fin = new Date(`${fecha}T23:59:59.999Z`);
      if (!Number.isNaN(inicio.getTime())) {
        filtro.fecha = { $gte: inicio, $lte: fin };
      }
    }

    const reservas = await Reservation.find(filtro).sort({ fecha: 1, hora: 1 });
    res.json({ ok: true, total: reservas.length, reservas });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Error al obtener las reservas" });
  }
});

// Ruta protegida: cambiar estado de una reserva (pendiente, confirmada, cancelada)
app.patch("/api/reservas/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const estadosPermitidos = ["pendiente", "confirmada", "cancelada"];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, error: "ID de reserva no válido" });
    }

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({ ok: false, error: "Estado no válido" });
    }

    const reserva = await Reservation.findByIdAndUpdate(
      id,
      { estado },
      { new: true }
    );

    if (!reserva) {
      return res.status(404).json({ ok: false, error: "Reserva no encontrada" });
    }

    res.json({ ok: true, reserva });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Error al actualizar la reserva" });
  }
});

// Ruta pública: obtener galería persistente desde MongoDB
app.get("/api/fotos", async (req, res) => {
  try {
    const fotos = await Photo.find().sort({ createdAt: -1 });
    res.json({ ok: true, fotos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Error al cargar las fotos" });
  }
});

// Ruta protegida: guardar nueva foto en MongoDB
app.post("/api/fotos", requireAdmin, async (req, res) => {
  try {
    const { nombre, imagen, tamanoBytes } = req.body;
    const maxBytes = 2 * 1024 * 1024; // 2 MB por foto

    if (
      typeof nombre !== "string" ||
      !nombre.trim() ||
      typeof imagen !== "string" ||
      !imagen.startsWith("data:image/")
    ) {
      return res.status(400).json({ ok: false, error: "Imagen no válida" });
    }

    if (typeof tamanoBytes === "number" && tamanoBytes > maxBytes) {
      return res.status(400).json({ ok: false, error: "Cada foto debe pesar máximo 2 MB" });
    }

    const foto = await Photo.create({
      nombre: nombre.trim(),
      imagen,
      tamanoBytes: Number(tamanoBytes) || imagen.length,
    });

    res.status(201).json({ ok: true, foto });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Error al guardar la foto" });
  }
});

// Ruta protegida: borrar foto de MongoDB
app.delete("/api/fotos/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, error: "ID de foto no válido" });
    }

    const eliminada = await Photo.findByIdAndDelete(id);
    if (!eliminada) {
      return res.status(404).json({ ok: false, error: "Foto no encontrada" });
    }

    res.json({ ok: true, id: eliminada._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Error al eliminar la foto" });
  }
});

const PORT = process.env.PORT || 4000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB conectado");
    app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("No se pudo conectar a MongoDB:", err.message);
    process.exit(1);
  });
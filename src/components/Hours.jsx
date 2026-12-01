import { useMemo, useState } from "react";
import { restaurant } from "../data/restaurant";
import { validarFechaYHoraReserva } from "../utils/horariosReserva";
import "./Hours.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

const DIAS_SEMANA = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export default function Hours() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("21:00");
  const [personas, setPersonas] = useState(2);
  const [notas, setNotas] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const infoDiaSeleccionado = useMemo(() => {
    if (!fecha) return null;
    const match = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    const nombreDia = DIAS_SEMANA[d.getUTCDay()];
    const config = (restaurant.hours || []).find(
      (h) => String(h.day || "").toLowerCase() === nombreDia.toLowerCase()
    );
    return { nombreDia, config };
  }, [fecha]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    const validacion = validarFechaYHoraReserva(fecha, hora, restaurant.hours || []);
    if (!validacion.ok) {
      setError(validacion.error);
      return;
    }

    setEnviando(true);

    try {
      const res = await fetch(`${API_BASE}/api/reservas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre,
          telefono,
          fecha,
          hora,
          personas: Number(personas),
          notas,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Revisa los datos del formulario");
      }

      setMensaje(`Reserva guardada correctamente. Código: ${data.id}`);
      setNombre("");
      setTelefono("");
      setFecha("");
      setHora("21:00");
      setPersonas(2);
      setNotas("");
    } catch (err) {
      setError(err.message || "No se pudo conectar con el servidor");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="wrap" id="horario">
      <p className="sub">Horario</p>
      <h2>Cuándo visitarnos</h2>
      <table>
        <tbody>
          {restaurant.hours.map((h) => (
            <tr key={h.day} className={h.closed ? "closed" : ""}>
              <th>{h.day}</th>
              <td>
                {h.closed
                  ? "Cerrado"
                  : h.slots.map((s) => (
                      <span className="slot" key={s}>
                        {s}
                      </span>
                    ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="reserva-box" id="reservas">
        <p className="sub">Reservas</p>
        <h2>Reserva tu mesa</h2>

        {infoDiaSeleccionado?.config && (
          <p
            className={`reserva-msg ${
              infoDiaSeleccionado.config.closed ? "reserva-msg--error" : "reserva-msg--ok"
            }`}
          >
            {infoDiaSeleccionado.config.closed
              ? `${infoDiaSeleccionado.nombreDia}: Cerrado. Elige otro día para reservar.`
              : `${infoDiaSeleccionado.nombreDia}: Horario de reservas ${infoDiaSeleccionado.config.slots.join(" y ")}.`}
          </p>
        )}

        <form className="reserva-form" onSubmit={handleSubmit}>
          <div className="reserva-campo">
            <label htmlFor="nombre">Nombre</label>
            <input
              id="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          <div className="reserva-campo">
            <label htmlFor="telefono">Teléfono</label>
            <input
              id="telefono"
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="600123456"
              required
            />
          </div>

          <div className="reserva-campo">
            <label htmlFor="fecha">Fecha</label>
            <input
              id="fecha"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>

          <div className="reserva-campo">
            <label htmlFor="hora">Hora</label>
            <input
              id="hora"
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              required
            />
          </div>

          <div className="reserva-campo">
            <label htmlFor="personas">Personas</label>
            <input
              id="personas"
              type="number"
              min={1}
              max={30}
              value={personas}
              onChange={(e) => setPersonas(e.target.value)}
              required
            />
          </div>

          <div className="reserva-campo reserva-campo--full">
            <label htmlFor="notas">Notas (opcional)</label>
            <textarea
              id="notas"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              maxLength={300}
              rows={3}
            />
          </div>

          <div className="reserva-acciones">
            <button className="reserva-btn" type="submit" disabled={enviando}>
              {enviando ? "Enviando..." : "Confirmar reserva"}
            </button>
          </div>
        </form>

        {mensaje && <p className="reserva-msg reserva-msg--ok">{mensaje}</p>}
        {error && <p className="reserva-msg reserva-msg--error">{error}</p>}
      </div>
    </section>
  );
}
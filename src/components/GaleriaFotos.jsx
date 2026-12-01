import { useEffect, useState } from "react";
import "./GaleriaFotos.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
const FOTOS_URL = `${API_BASE}/api/fotos`;

export default function GaleriaFotos() {
  const [fotos, setFotos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelado = false;

    async function cargarFotos() {
      try {
        const res = await fetch(FOTOS_URL);
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "No se pudieron cargar las fotos");
        }
        if (!cancelado) {
          setFotos(data.fotos || []);
        }
      } catch (err) {
        if (!cancelado) {
          setError(err.message || "Error al conectar con el servidor");
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    cargarFotos();
    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <section className="wrap" id="galeria">
      <div className="galeria-box">
        <div className="galeria-cabecera">
          <div>
            <p className="sub">Galería</p>
            <h2>Fotos del restaurante</h2>
          </div>
        </div>

        {error && <p className="galeria-aviso galeria-aviso--error">{error}</p>}

        {cargando ? (
          <p className="galeria-vacia">Cargando galería...</p>
        ) : fotos.length === 0 ? (
          <div className="galeria-vacia">
            <p>Aún no hay fotos disponibles en la galería.</p>
          </div>
        ) : (
          <div className="galeria-grid">
            {fotos.map((foto) => (
              <figure className="galeria-card" key={foto._id}>
                <img src={foto.imagen} alt={foto.nombre} />
                <figcaption className="galeria-card-pie">
                  <span className="galeria-card-nombre">{foto.nombre}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

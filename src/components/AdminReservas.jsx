import { useRef, useState } from "react";
import "./AdminReservas.css";
import "./GaleriaFotos.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
const API_URL = `${API_BASE}/api/reservas`;
const FOTOS_URL = `${API_BASE}/api/fotos`;
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB por foto

function leerArchivoComoBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`No se pudo leer ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export default function AdminReservas() {
  const [claveAdmin, setClaveAdmin] = useState("");
  const [claveActiva, setClaveActiva] = useState("");
  const [reservas, setReservas] = useState([]);
  const [filtroFecha, setFiltroFecha] = useState("");
  const [filtroTelefono, setFiltroTelefono] = useState("");
  const [cargando, setCargando] = useState(false);
  const [actualizandoId, setActualizandoId] = useState("");
  const [avisoOk, setAvisoOk] = useState("");
  const [error, setError] = useState("");

  const [fotos, setFotos] = useState([]);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [avisoFoto, setAvisoFoto] = useState("");
  const [errorFoto, setErrorFoto] = useState("");
  const inputFotoRef = useRef(null);

  async function cargarFotosAdmin() {
    setErrorFoto("");
    try {
      const res = await fetch(FOTOS_URL);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudieron cargar las fotos");
      }
      setFotos(data.fotos || []);
    } catch (err) {
      setErrorFoto(err.message || "Error al cargar las fotos");
    }
  }

  async function cargarReservas(claveParaUsar, fecha = filtroFecha, telefono = filtroTelefono) {
    if (!claveParaUsar.trim()) {
      setError("Introduce la clave de administrador.");
      return;
    }

    setCargando(true);
    setError("");
    setAvisoOk("");

    try {
      const params = new URLSearchParams();
      if (fecha) params.set("fecha", fecha);
      if (telefono.trim()) params.set("telefono", telefono.trim());

      const queryString = params.toString();
      const url = queryString ? `${API_URL}?${queryString}` : API_URL;

      const res = await fetch(url, {
        headers: {
          "x-admin-key": claveParaUsar.trim(),
        },
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudieron cargar las reservas");
      }

      setClaveActiva(claveParaUsar.trim());
      setReservas(data.reservas || []);
      await cargarFotosAdmin();
    } catch (err) {
      setReservas([]);
      setError(err.message || "Error al conectar con el servidor");
    } finally {
      setCargando(false);
    }
  }

  async function cambiarEstado(id, nombreCliente, nuevoEstado) {
    setActualizandoId(id);
    setError("");
    setAvisoOk("");

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": claveActiva,
        },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudo actualizar el estado");
      }

      setReservas((prev) =>
        prev.map((r) => (r._id === id ? { ...r, estado: data.reserva.estado } : r))
      );
      setAvisoOk(`Reserva de ${nombreCliente} marcada como "${data.reserva.estado}".`);
    } catch (err) {
      setError(err.message || "Error al actualizar la reserva");
    } finally {
      setActualizandoId("");
    }
  }

  function abrirSelectorFoto() {
    setErrorFoto("");
    setAvisoFoto("");
    inputFotoRef.current?.click();
  }

  async function handleSeleccionarFotos(e) {
    const archivos = Array.from(e.target.files || []);
    e.target.value = "";
    if (archivos.length === 0) return;

    setSubiendoFoto(true);
    setErrorFoto("");
    setAvisoFoto("");

    try {
      let guardadas = 0;

      for (const file of archivos) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`"${file.name}" no es una imagen válida.`);
        }
        if (file.size > MAX_BYTES) {
          throw new Error(`"${file.name}" supera el límite de 2 MB.`);
        }

        const imagenBase64 = await leerArchivoComoBase64(file);

        const res = await fetch(FOTOS_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-admin-key": claveActiva,
          },
          body: JSON.stringify({
            nombre: file.name,
            imagen: imagenBase64,
            tamanoBytes: file.size,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.ok) {
          throw new Error(data.error || `No se pudo guardar "${file.name}"`);
        }

        setFotos((prev) => [data.foto, ...prev]);
        guardadas += 1;
      }

      if (guardadas > 0) {
        setAvisoFoto(
          guardadas === 1
            ? "Foto guardada en la base de datos."
            : `${guardadas} fotos guardadas en la base de datos.`
        );
      }
    } catch (err) {
      setErrorFoto(err.message || "Error al subir las fotos");
    } finally {
      setSubiendoFoto(false);
    }
  }

  async function eliminarFoto(id, nombre) {
    setErrorFoto("");
    setAvisoFoto("");

    try {
      const res = await fetch(`${FOTOS_URL}/${id}`, {
        method: "DELETE",
        headers: {
          "x-admin-key": claveActiva,
        },
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudo quitar la foto");
      }

      setFotos((prev) => prev.filter((f) => f._id !== id));
      setAvisoFoto(`Foto "${nombre}" eliminada.`);
    } catch (err) {
      setErrorFoto(err.message || "Error al eliminar la foto");
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    cargarReservas(claveAdmin);
  }

  function handleFiltrar(e) {
    e.preventDefault();
    cargarReservas(claveActiva || claveAdmin, filtroFecha, filtroTelefono);
  }

  function limpiarFiltros() {
    setFiltroFecha("");
    setFiltroTelefono("");
    cargarReservas(claveActiva || claveAdmin, "", "");
  }

  function cerrarSesion() {
    setClaveAdmin("");
    setClaveActiva("");
    setReservas([]);
    setFiltroFecha("");
    setFiltroTelefono("");
    setFotos([]);
    setAvisoOk("");
    setAvisoFoto("");
    setError("");
    setErrorFoto("");
  }

  return (
    <section className="wrap" id="admin-reservas">
      <div className="admin-box">
        <div className="admin-header">
          <p className="sub">Administración</p>
          <h2>Reservas registradas</h2>
        </div>

        {!claveActiva ? (
          <form className="admin-login" onSubmit={handleLogin}>
            <div className="admin-campo">
              <label htmlFor="clave-admin">Clave de administrador</label>
              <input
                id="clave-admin"
                type="password"
                value={claveAdmin}
                onChange={(e) => setClaveAdmin(e.target.value)}
                placeholder="Introduce ADMIN_KEY"
                required
              />
            </div>
            <div className="admin-botones">
              <button className="admin-btn" type="submit" disabled={cargando}>
                {cargando ? "Verificando..." : "Entrar al panel"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="admin-panel-filtros">
              <form className="admin-filtros" onSubmit={handleFiltrar}>
                <div className="admin-campo">
                  <label htmlFor="filtro-fecha">Fecha</label>
                  <input
                    id="filtro-fecha"
                    type="date"
                    value={filtroFecha}
                    onChange={(e) => setFiltroFecha(e.target.value)}
                  />
                </div>

                <div className="admin-campo">
                  <label htmlFor="filtro-telefono">Teléfono</label>
                  <input
                    id="filtro-telefono"
                    type="tel"
                    value={filtroTelefono}
                    onChange={(e) => setFiltroTelefono(e.target.value)}
                    placeholder="Ej. 600123456"
                  />
                </div>

                <div className="admin-botones">
                  <button className="admin-btn" type="submit" disabled={cargando}>
                    {cargando ? "Buscando..." : "Filtrar"}
                  </button>

                  <button
                    className="admin-btn admin-btn--secundario"
                    type="button"
                    onClick={limpiarFiltros}
                    disabled={cargando}
                  >
                    Limpiar
                  </button>

                  <button
                    className="admin-btn admin-btn--secundario"
                    type="button"
                    onClick={cerrarSesion}
                  >
                    Cerrar sesión
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-resultados">
              <p className="admin-total">Total mostradas: {reservas.length}</p>

              {avisoOk && <p className="admin-aviso-ok">{avisoOk}</p>}

              {reservas.length === 0 ? (
                <p>No hay reservas que coincidan con el filtro.</p>
              ) : (
                <div className="admin-tabla-wrap">
                  <table className="admin-tabla">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Teléfono</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Personas</th>
                        <th>Estado</th>
                        <th>Notas</th>
                        <th>Anotación / Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservas.map((r) => {
                        const estado = r.estado || "pendiente";
                        const ocupada = actualizandoId === r._id;

                        return (
                          <tr key={r._id}>
                            <td>{r.nombre}</td>
                            <td>{r.telefono}</td>
                            <td>{String(r.fecha).slice(0, 10)}</td>
                            <td>{r.hora}</td>
                            <td>{r.personas}</td>
                            <td>
                              <span className={`admin-estado admin-estado--${estado}`}>
                                {estado}
                              </span>
                            </td>
                            <td className="admin-notas">{r.notas || "-"}</td>
                            <td>
                              <div className="admin-acciones-fila">
                                <button
                                  type="button"
                                  className="admin-btn-mini admin-btn-mini--confirmar"
                                  disabled={ocupada || estado === "confirmada"}
                                  onClick={() => cambiarEstado(r._id, r.nombre, "confirmada")}
                                >
                                  {ocupada ? "Guardando..." : "Confirmar"}
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn-mini admin-btn-mini--cancelar"
                                  disabled={ocupada || estado === "cancelada"}
                                  onClick={() => cambiarEstado(r._id, r.nombre, "cancelada")}
                                >
                                  {ocupada ? "Guardando..." : "Cancelar"}
                                </button>
                                {estado !== "pendiente" && (
                                  <button
                                    type="button"
                                    className="admin-btn-mini admin-btn-mini--pendiente"
                                    disabled={ocupada}
                                    onClick={() => cambiarEstado(r._id, r.nombre, "pendiente")}
                                  >
                                    Pendiente
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="galeria-box">
              <div className="galeria-cabecera">
                <div>
                  <p className="sub">Galería</p>
                  <h2>Agregar o quitar fotos</h2>
                </div>

                <input
                  ref={inputFotoRef}
                  className="galeria-input-oculto"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSeleccionarFotos}
                />

                <button
                  type="button"
                  className="galeria-btn"
                  onClick={abrirSelectorFoto}
                  disabled={subiendoFoto}
                >
                  {subiendoFoto ? "Guardando..." : "+ Agregar fotos"}
                </button>
              </div>

              {avisoFoto && <p className="galeria-aviso galeria-aviso--ok">{avisoFoto}</p>}
              {errorFoto && <p className="galeria-aviso galeria-aviso--error">{errorFoto}</p>}

              {fotos.length === 0 ? (
                <div className="galeria-vacia">
                  <p>No hay fotos subidas todavía. Pulsa "+ Agregar fotos" para añadir imágenes.</p>
                </div>
              ) : (
                <div className="galeria-grid">
                  {fotos.map((foto) => (
                    <figure className="galeria-card" key={foto._id}>
                      <img src={foto.imagen} alt={foto.nombre} />
                      <figcaption className="galeria-card-pie">
                        <span className="galeria-card-nombre">{foto.nombre}</span>
                        <button
                          type="button"
                          className="galeria-btn-borrar"
                          onClick={() => eliminarFoto(foto._id, foto.nombre)}
                        >
                          Quitar
                        </button>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {error && <p className="admin-error">{error}</p>}
      </div>
    </section>
  );
}
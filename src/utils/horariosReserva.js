const DIAS_SEMANA = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

function horaAMinutos(horaStr) {
  if (typeof horaStr !== "string") return null;
  const match = horaStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const horas = Number(match[1]);
  const minutos = Number(match[2]);
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) return null;
  return horas * 60 + minutos;
}

function obtenerDiaDesdeFechaISO(fechaISO) {
  if (typeof fechaISO !== "string") return null;
  const match = fechaISO.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const fechaUTC = new Date(Date.UTC(year, month, day));
  if (
    fechaUTC.getUTCFullYear() !== year ||
    fechaUTC.getUTCMonth() !== month ||
    fechaUTC.getUTCDate() !== day
  ) {
    return null;
  }
  return DIAS_SEMANA[fechaUTC.getUTCDay()];
}

export function validarFechaYHoraReserva(fechaISO, horaStr, hoursList = []) {
  const nombreDia = obtenerDiaDesdeFechaISO(fechaISO);
  if (!nombreDia) {
    return { ok: false, error: "Selecciona una fecha válida." };
  }

  const minutosReserva = horaAMinutos(horaStr);
  if (minutosReserva === null) {
    return { ok: false, error: "Selecciona una hora válida." };
  }

  const configDia = hoursList.find(
    (h) => String(h.day || "").toLowerCase() === nombreDia.toLowerCase()
  );

  if (!configDia) {
    return {
      ok: false,
      error: `No hay horario configurado para el ${nombreDia.toLowerCase()}.`,
    };
  }

  if (configDia.closed) {
    return {
      ok: false,
      error: `El restaurante está cerrado los ${nombreDia.toLowerCase()}s. Elige otro día.`,
    };
  }

  const slots = Array.isArray(configDia.slots) ? configDia.slots : [];
  if (slots.length === 0) {
    return {
      ok: false,
      error: `No hay turnos disponibles los ${nombreDia.toLowerCase()}s.`,
    };
  }

  const dentroDeTurno = slots.some((slot) => {
    const partes = String(slot).split("-");
    if (partes.length !== 2) return false;
    const inicio = horaAMinutos(partes[0]);
    const fin = horaAMinutos(partes[1]);
    if (inicio === null || fin === null) return false;
    return minutosReserva >= inicio && minutosReserva <= fin;
  });

  if (!dentroDeTurno) {
    return {
      ok: false,
      error: `Hora fuera de servicio el ${nombreDia.toLowerCase()}. Horarios disponibles: ${slots.join(", ")}.`,
    };
  }

  return { ok: true, dia: nombreDia };
}
/** Valor redondeado con unidad, o "—" si no hay dato. */
export const fmt = (value: number | null, unit: string, sep = " ") =>
  value == null ? "—" : `${Math.round(value)}${sep}${unit}`;

/** Temperatura redondeada con grado: "24°". */
export const formatTemp = (value: number | null) => (value == null ? "—" : `${Math.round(value)}°`);

/** Parsea "YYYY-MM-DD" como fecha local (evita que el dia se corra por UTC). */
const parseDay = (isoDate: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "jue 4" para la lista de proximos dias. */
export const formatShortDay = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString("es", { weekday: "short", day: "numeric" });

/** "jueves, 4 de diciembre" para lectores de pantalla. */
export const formatLongDay = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

/** Fecha y hora actuales en la zona horaria de la ciudad. */
export const formatLocalNow = (timeZone: string, now = new Date()) => ({
  date: now.toLocaleDateString("es", { timeZone, weekday: "long", day: "numeric", month: "long" }),
  time: now.toLocaleTimeString("es", { timeZone, hour: "2-digit", minute: "2-digit" }),
});

export const placeName = (city: { name: string; admin1?: string; country?: string }) =>
  [city.name, city.admin1, city.country].filter(Boolean).join(", ");

/** "18:00" a partir de una hora local ISO ("2026-12-03T18:00"). */
export const formatHour = (isoLocal: string) => isoLocal.slice(11, 16);

/** Hora local ISO como minutos absolutos: permite comparar y restar entre dias distintos. */
export const localMinutes = (isoLocal: string) => Date.parse(`${isoLocal}Z`) / 60_000;

/** Fecha y hora actuales en la zona horaria de la ciudad, en el formato de Open-Meteo ("2026-12-03T18:00"). */
export const localIsoNow = (timeZone: string, now = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
};

const CARDINALS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

/** Punto cardinal desde donde sopla el viento ("NE"). */
export const cardinal = (deg: number) => CARDINALS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

/** Categoria del indice UV (OMS). */
export const uvLevel = (uv: number) =>
  uv < 3 ? "bajo" : uv < 6 ? "moderado" : uv < 8 ? "alto" : uv < 11 ? "muy alto" : "extremo";

/** Categoria y color del indice de calidad del aire de EE. UU. */
export const aqiLevel = (aqi: number) => {
  if (aqi <= 50) return { label: "Buena", color: "#5fd38a" };
  if (aqi <= 100) return { label: "Moderada", color: "#f2d45c" };
  if (aqi <= 150) return { label: "Dañina para grupos sensibles", color: "#f5a04a" };
  if (aqi <= 200) return { label: "Dañina", color: "#ef5b5b" };
  if (aqi <= 300) return { label: "Muy dañina", color: "#b47ae0" };
  return { label: "Peligrosa", color: "#a0485f" };
};

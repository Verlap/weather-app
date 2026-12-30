import type { DailyForecast } from "../api/openMeteo";
import { formatHour, localMinutes } from "./format";

type SunTimes = Pick<DailyForecast, "sunrise" | "sunset">;

export interface SunState {
  /** Horas a mostrar ("05:50"), o null si ese dia el sol no sale o no se pone. */
  sunrise: string | null;
  sunset: string | null;
  isUp: boolean;
  /** Avance del sol entre amanecer y atardecer, de 0 a 1. */
  progress: number;
  status: string;
}

const DAY_MINUTES = 24 * 60;

const duration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};

/**
 * Estado del sol para una hora local ISO ("2026-06-21T14:00").
 * Compara fechas completas: en verano, cerca de los polos, el sol de hoy se
 * puede poner despues de medianoche, ya con fecha de manana.
 * Devuelve null si la API no trae amanecer o atardecer.
 */
export function getSunState(today: SunTimes, tomorrow: SunTimes | undefined, nowIso: string): SunState | null {
  const now = localMinutes(nowIso);

  // La pagina quedo abierta hasta el dia siguiente: el arco ya es el de manana.
  if (tomorrow?.sunrise && now >= localMinutes(tomorrow.sunrise)) return getSunState(tomorrow, undefined, nowIso);

  if (!today.sunrise || !today.sunset) return null;
  const rise = localMinutes(today.sunrise);
  const set = localMinutes(today.sunset);

  // Zonas polares: Open-Meteo manda 00:00 a 00:00, del mismo dia (noche polar)
  // o del dia siguiente (sol de medianoche).
  if (set <= rise) return { sunrise: null, sunset: null, isUp: false, progress: 0, status: "Hoy no sale el sol" };
  if (set - rise >= DAY_MINUTES) {
    const progress = Math.min(1, Math.max(0, (now - rise) / (set - rise)));
    return { sunrise: null, sunset: null, isUp: true, progress, status: "Hoy no se pone el sol" };
  }

  const times = { sunrise: formatHour(today.sunrise), sunset: formatHour(today.sunset) };
  if (now < rise) return { ...times, isUp: false, progress: 0, status: `Amanece en ${duration(rise - now)}` };
  if (now <= set) {
    return { ...times, isUp: true, progress: (now - rise) / (set - rise), status: `Quedan ${duration(set - now)} de luz` };
  }

  let status = "El sol ya se puso";
  if (tomorrow?.sunrise && tomorrow.sunrise !== tomorrow.sunset) {
    // Pasada la medianoche, el proximo amanecer ya es el de hoy.
    const isSameDate = tomorrow.sunrise.slice(0, 10) === nowIso.slice(0, 10);
    status = isSameDate
      ? `Amanece en ${duration(localMinutes(tomorrow.sunrise) - now)}`
      : `Mañana amanece a las ${formatHour(tomorrow.sunrise)}`;
  }
  return { ...times, isUp: false, progress: 1, status };
}

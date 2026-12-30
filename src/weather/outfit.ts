import type { Forecast, HourlyForecast } from "../api/openMeteo";
import { formatHour, formatTemp } from "../lib/format";
import { getScene } from "./scenes";

export type OutfitId =
  | "umbrella"
  | "raincoat"
  | "boots"
  | "coat"
  | "jacket"
  | "scarf"
  | "gloves"
  | "shirt"
  | "sunscreen"
  | "cap"
  | "water";

export interface OutfitItem {
  id: OutfitId;
  name: string;
  /** Por que llevarlo, con el dato que lo justifica. */
  reason: string;
}

/** Se recomienda para quien sale ahora, no para todo el dia siguiente. */
export const OUTFIT_HOURS = 12;

/** Probabilidad (%) desde la que vale la pena cargar algo para la lluvia. */
const RAIN_LIKELY = 40;
/** Rafagas (km/h) que ya voltean un paraguas. */
const STRONG_GUSTS = 40;

/** Temperaturas (°C) hasta las que se recomienda cada abrigo. */
const COAT_MAX = 7;
const WARM_JACKET_MAX = 12;
const LIGHT_JACKET_MAX = 18;
const SCARF_MAX = 7;
const GLOVES_MAX = 2;
/** Desde aqui se va comodo con ropa ligera, y desde HOT hace falta hidratarse. */
const WARM = 22;
const HOT = 30;

/** Umbrales de la OMS: proteccion desde 3, extra desde 6. */
const UV_PROTECT = 3;
const UV_HIGH = 6;
/** Horas locales en las que el UV se acerca al maximo del dia. */
const UV_START = 10;
const UV_END = 16;

type Precipitation = "rain" | "snow" | "storm";

const precipitationOf = (code: number | null): Precipitation | null => {
  if (code == null) return null;
  const { scene } = getScene(code);
  if (scene === "snow" || scene === "storm") return scene;
  return scene === "drizzle" || scene === "rain" || scene === "sleet" ? "rain" : null;
};

const isWet = (h: HourlyForecast) =>
  h.rainProbability == null ? precipitationOf(h.code) != null : h.rainProbability >= RAIN_LIKELY;

/** UV maximo del dia que toca en este periodo; null si no hay horas de sol fuerte. */
function peakUv({ daily }: Forecast, hours: HourlyForecast[]): number | null {
  const sunny = hours.find((h) => {
    const hour = Number(h.time.slice(11, 13));
    return h.isDay && hour >= UV_START && hour < UV_END;
  });
  return daily.find((d) => d.date === sunny?.time.slice(0, 10))?.uvMax ?? null;
}

function forPrecipitation({ current }: Forecast, hours: HourlyForecast[]): OutfitItem[] {
  const now = precipitationOf(current.code);
  const wetHours = hours.filter(isWet);
  if (!now && wetHours.length === 0) return [];

  // Una hora con lluvia probable cuyo codigo no lo dice cuenta como lluvia.
  const kindOf = (h: HourlyForecast) => precipitationOf(h.code) ?? "rain";
  const kinds = new Set([now, ...wetHours.map(kindOf)]);
  const when = (kind: Precipitation, falling: string, noun: string) => {
    const hour = wetHours.find((h) => kindOf(h) === kind);
    if (now === kind || !hour) return `Está ${falling} ahora`;
    const chance = hour.rainProbability == null ? "" : ` (${hour.rainProbability}%)`;
    return `${noun} probable a las ${formatHour(hour.time)}${chance}`;
  };

  const items: OutfitItem[] = [];
  if (kinds.has("storm")) {
    items.push({ id: "raincoat", name: "Chubasquero", reason: `${when("storm", "tronando", "Tormenta")}; mejor sin paraguas` });
  } else if (kinds.has("rain")) {
    const gusts = current.windGusts;
    items.push(
      gusts != null && gusts >= STRONG_GUSTS
        ? { id: "raincoat", name: "Chubasquero", reason: `Lluvia y ráfagas de ${Math.round(gusts)} km/h: el paraguas no aguanta` }
        : { id: "umbrella", name: "Paraguas", reason: when("rain", "lloviendo", "Lluvia") },
    );
  }
  if (kinds.has("snow")) items.push({ id: "boots", name: "Botas impermeables", reason: when("snow", "nevando", "Nieve") });
  return items;
}

function forTemperature({ current }: Forecast, hours: HourlyForecast[]): OutfitItem[] {
  const temps = [current.apparentTemperature ?? current.temperature, ...hours.map((h) => h.temperature)].filter(
    (t): t is number => t != null,
  );
  if (temps.length === 0) return [];
  // Redondeadas, para decidir con el mismo numero que se muestra.
  const low = Math.round(Math.min(...temps));
  const high = Math.round(Math.max(...temps));
  const lowReason = `Mínima de ${formatTemp(low)}`;

  const items: OutfitItem[] = [];
  if (low <= COAT_MAX) items.push({ id: "coat", name: "Abrigo grueso", reason: lowReason });
  else if (low <= WARM_JACKET_MAX) items.push({ id: "jacket", name: "Chaqueta abrigada", reason: lowReason });
  else if (low <= LIGHT_JACKET_MAX) items.push({ id: "jacket", name: "Chaqueta ligera", reason: lowReason });
  if (low <= SCARF_MAX) items.push({ id: "scarf", name: "Bufanda", reason: "Para proteger el cuello del frío" });
  if (low <= GLOVES_MAX) items.push({ id: "gloves", name: "Guantes y gorro", reason: "Frío intenso en manos y cabeza" });

  if (high >= WARM || low > LIGHT_JACKET_MAX) {
    const reason = low <= LIGHT_JACKET_MAX ? `Para las horas cálidas: sube a ${formatTemp(high)}` : `Máxima de ${formatTemp(high)}`;
    items.push({ id: "shirt", name: "Ropa ligera", reason });
  }
  if (high >= HOT) items.push({ id: "water", name: "Botella de agua", reason: "Hace calor: toma agua seguido" });
  return items;
}

function forSun(forecast: Forecast, hours: HourlyForecast[]): OutfitItem[] {
  const peak = peakUv(forecast, hours);
  if (peak == null) return [];
  const uv = Math.round(peak);
  const items: OutfitItem[] = [];
  if (uv >= UV_PROTECT) items.push({ id: "sunscreen", name: "Protector solar", reason: `UV máximo de ${uv}` });
  if (uv >= UV_HIGH) items.push({ id: "cap", name: "Gorra y gafas de sol", reason: "Sol fuerte entre las 10:00 y las 16:00" });
  return items;
}

/** Ropa y accesorios para las proximas horas, de lo mas urgente a lo menos. Vacio si no hay datos. */
export function getOutfit(forecast: Forecast): OutfitItem[] {
  const hours = forecast.hourly.slice(0, OUTFIT_HOURS);
  return [...forPrecipitation(forecast, hours), ...forTemperature(forecast, hours), ...forSun(forecast, hours)];
}

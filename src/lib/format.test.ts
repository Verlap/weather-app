import { describe, expect, it } from "vitest";
import {
  aqiLevel,
  cardinal,
  fmt,
  formatHour,
  formatLocalNow,
  formatLongDay,
  formatShortDay,
  formatTemp,
  localIsoNow,
  localMinutes,
  placeName,
  uvLevel,
} from "./format";

describe("fmt y formatTemp", () => {
  it("redondean y agregan la unidad", () => {
    expect(fmt(11.4, "km/h")).toBe("11 km/h");
    expect(fmt(38, "%", "")).toBe("38%");
    expect(formatTemp(24.6)).toBe("25°");
  });

  it("muestran 0 como dato y null como raya", () => {
    expect(fmt(0, "mm")).toBe("0 mm");
    expect(formatTemp(0)).toBe("0°");
    expect(fmt(null, "mm")).toBe("—");
    expect(formatTemp(null)).toBe("—");
  });

  it("no muestran cero negativo", () => {
    expect(formatTemp(-0.4)).toBe("0°");
  });
});

describe("fechas", () => {
  it("no corren el dia por la zona horaria", () => {
    expect(formatLongDay("2026-12-03")).toBe("jueves, 3 de diciembre");
    expect(formatShortDay("2026-12-03")).toMatch(/^jue\D*3$/);
  });

  it("formatLocalNow usa la zona de la ciudad", () => {
    const now = new Date("2026-12-06T01:00:00Z");
    expect(formatLocalNow("America/Santiago", now)).toEqual({ date: "sábado, 5 de diciembre", time: "22:00" });
  });

  it("localIsoNow da la fecha y hora de la ciudad", () => {
    const now = new Date("2026-12-06T01:05:00Z");
    expect(localIsoNow("America/Santiago", now)).toBe("2026-12-05T22:05");
    expect(localIsoNow("Asia/Tokyo", now)).toBe("2026-12-06T10:05");
  });

  it("localIsoNow escribe la medianoche como 00:00", () => {
    expect(localIsoNow("UTC", new Date("2026-12-06T00:00:00Z"))).toBe("2026-12-06T00:00");
  });

  it("localMinutes permite restar entre dias distintos", () => {
    expect(localMinutes("2026-06-22T00:02") - localMinutes("2026-06-21T23:58")).toBe(4);
  });

  it("formatHour extrae la hora", () => {
    expect(formatHour("2026-12-03T18:05")).toBe("18:05");
  });
});

describe("placeName", () => {
  it("omite las partes que faltan", () => {
    expect(placeName({ name: "Santiago", admin1: "Región Metropolitana", country: "Chile" })).toBe(
      "Santiago, Región Metropolitana, Chile",
    );
    expect(placeName({ name: "Mónaco" })).toBe("Mónaco");
  });
});

describe("cardinal", () => {
  it.each([
    [0, "N"],
    [22, "N"],
    [23, "NE"],
    [90, "E"],
    [225, "SO"],
    [338, "N"],
    [360, "N"],
    [-90, "O"],
  ])("%i° es %s", (deg, expected) => {
    expect(cardinal(deg)).toBe(expected);
  });
});

describe("categorias en sus limites", () => {
  it.each([
    [2.9, "bajo"],
    [3, "moderado"],
    [6, "alto"],
    [8, "muy alto"],
    [11, "extremo"],
  ])("UV %d es %s", (uv, expected) => {
    expect(uvLevel(uv)).toBe(expected);
  });

  it.each([
    [50, "Buena"],
    [51, "Moderada"],
    [150, "Dañina para grupos sensibles"],
    [200, "Dañina"],
    [300, "Muy dañina"],
    [301, "Peligrosa"],
  ])("AQI %d es %s", (aqi, expected) => {
    expect(aqiLevel(aqi).label).toBe(expected);
  });
});

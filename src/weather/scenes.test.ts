import { describe, expect, it } from "vitest";
import { WMO_CODES } from "../api/weatherCodes";
import { getScene, timeOfDay } from "./scenes";

describe("getScene", () => {
  it.each([
    [0, "clear", "light"],
    [2, "partly", "light"],
    [3, "cloudy", "moderate"],
    [48, "fog", "heavy"],
    [53, "drizzle", "moderate"],
    [65, "rain", "heavy"],
    [66, "sleet", "light"],
    [75, "snow", "heavy"],
    [95, "storm", "moderate"],
  ])("codigo %i: %s, %s", (code, scene, intensity) => {
    expect(getScene(code)).toMatchObject({ scene, intensity });
  });

  it("elige el icono de dia o de noche, y de dia por defecto", () => {
    expect(getScene(0).icon).toBe("wi-day-sunny");
    expect(getScene(0, false).icon).toBe("wi-night-clear");
  });

  it("usa el mismo icono de noche cuando no hay variante", () => {
    expect(getScene(61, false).icon).toBe(getScene(61, true).icon);
  });

  it("solo hay granizo en 96 y 99", () => {
    const withHail = Object.keys(WMO_CODES).map(Number).filter((code) => getScene(code).hail);
    expect(withHail).toEqual([96, 99]);
  });

  it.each([null, undefined, 1234])("sin dato o codigo desconocido (%s) usa el icono N/A", (code) => {
    expect(getScene(code)).toEqual({ scene: "clear", intensity: "light", icon: "wi-na", hail: false });
  });

  it("cada codigo con nombre tiene su escena", () => {
    for (const code of Object.keys(WMO_CODES).map(Number)) {
      expect(getScene(code).icon, `codigo ${code}`).not.toBe("wi-na");
    }
  });
});

describe("timeOfDay", () => {
  it("traduce isDay", () => {
    expect(timeOfDay(true)).toBe("day");
    expect(timeOfDay(false)).toBe("night");
  });
});

import { describe, expect, it } from "vitest";
import type { Forecast } from "../api/openMeteo";
import { emptyForecast, forecast, steadyForecast } from "../stories/fixtures";
import { getOutfit } from "./outfit";

const names = (f: Forecast) => getOutfit(f).map((i) => i.name);
const reason = (f: Forecast, id: string) => getOutfit(f).find((i) => i.id === id)?.reason;

describe("lluvia y nieve", () => {
  it("dice desde que hora hace falta el paraguas", () => {
    expect(reason(forecast, "umbrella")).toBe("Lluvia probable a las 16:00 (60%)");
  });

  it("avisa si ya esta lloviendo", () => {
    expect(reason(steadyForecast({ code: 61, temperature: 20, rainProbability: 90 }), "umbrella")).toBe("Está lloviendo ahora");
  });

  it.each([
    [39, false],
    [40, true],
  ])("con %i%% de probabilidad, paraguas: %s", (rainProbability, expected) => {
    expect(names(steadyForecast({ code: 3, temperature: 20, rainProbability })).includes("Paraguas")).toBe(expected);
  });

  it("sin probabilidad, usa el codigo del clima", () => {
    const f = steadyForecast({ code: 3, temperature: 20 });
    const hourly = f.hourly.map((h, i) => ({ ...h, rainProbability: null, code: i === 2 ? 61 : 3 }));
    expect(reason({ ...f, hourly }, "umbrella")).toBe("Lluvia probable a las 14:00");
  });

  it("no mira mas alla de 12 horas", () => {
    const f = steadyForecast({ code: 3, temperature: 20 });
    const hourly = f.hourly.map((h, i) => ({ ...h, rainProbability: i >= 12 ? 90 : 0 }));
    expect(names({ ...f, hourly })).not.toContain("Paraguas");
  });

  it.each([
    ["rafagas fuertes", { code: 63, windGusts: 40 }],
    ["tormenta", { code: 95 }],
  ])("con %s, chubasquero en vez de paraguas", (_, weather) => {
    const result = names(steadyForecast({ temperature: 20, rainProbability: 90, ...weather }));
    expect(result).toContain("Chubasquero");
    expect(result).not.toContain("Paraguas");
  });

  it("con nieve, botas y no paraguas", () => {
    const result = names(steadyForecast({ code: 73, temperature: -3, rainProbability: 90 }));
    expect(result).toEqual(["Botas impermeables", "Abrigo grueso", "Bufanda", "Guantes y gorro"]);
  });
});

describe("temperatura", () => {
  it.each([
    [2, ["Abrigo grueso", "Bufanda", "Guantes y gorro"]],
    [7, ["Abrigo grueso", "Bufanda"]],
    [12, ["Chaqueta abrigada"]],
    [18, ["Chaqueta ligera"]],
    [19, ["Ropa ligera"]],
    [30, ["Ropa ligera", "Botella de agua"]],
  ])("a %i°", (temperature, expected) => {
    expect(names(steadyForecast({ code: 3, temperature }))).toEqual(expected);
  });

  it("usa la sensacion termica actual", () => {
    const f = steadyForecast({ code: 3, temperature: 10 });
    expect(names({ ...f, current: { ...f.current, apparentTemperature: 5 } })).toContain("Abrigo grueso");
  });

  it("si refresca despues de un dia calido, sugiere las dos cosas", () => {
    const f = steadyForecast({ code: 3, temperature: 26 });
    const hourly = f.hourly.map((h, i) => ({ ...h, temperature: i > 8 ? 14 : 26 }));
    expect(names({ ...f, hourly })).toEqual(["Chaqueta ligera", "Ropa ligera"]);
  });
});

describe("sol", () => {
  it.each([
    [2, []],
    [3, ["Protector solar"]],
    [6, ["Protector solar", "Gorra y gafas de sol"]],
  ])("con UV %i", (uvMax, expected) => {
    const result = names(steadyForecast({ code: 0, temperature: 20, uvMax }));
    expect(result.filter((n) => n !== "Ropa ligera")).toEqual(expected);
  });

  it("de noche no recomienda protector, aunque el dia haya tenido UV alto", () => {
    const f = steadyForecast({ code: 0, temperature: 20, uvMax: 11 });
    expect(names({ ...f, hourly: f.hourly.slice(6) })).toEqual(["Ropa ligera"]);
  });
});

it("sin datos no recomienda nada", () => {
  expect(getOutfit(emptyForecast)).toEqual([]);
});

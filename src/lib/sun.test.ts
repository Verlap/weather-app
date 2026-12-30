import { describe, expect, it } from "vitest";
import { getSunState } from "./sun";

const santiago = {
  today: { sunrise: "2026-12-05T06:20", sunset: "2026-12-05T20:50" },
  tomorrow: { sunrise: "2026-12-06T06:21", sunset: "2026-12-06T20:51" },
};

/** Datos reales de Open-Meteo: el sol del 21 se pone el 22. */
const reykjavik = {
  today: { sunrise: "2026-06-21T02:57", sunset: "2026-06-22T00:02" },
  tomorrow: { sunrise: "2026-06-22T02:57", sunset: "2026-06-23T00:02" },
};

const at = ({ today, tomorrow }: typeof santiago, now: string) => getSunState(today, tomorrow, now);

describe("dia normal", () => {
  it("antes del amanecer", () => {
    expect(at(santiago, "2026-12-05T05:00")).toMatchObject({ isUp: false, progress: 0, status: "Amanece en 1 h 20 min" });
  });

  it("a mitad del dia", () => {
    expect(at(santiago, "2026-12-05T13:35")).toEqual({
      sunrise: "06:20",
      sunset: "20:50",
      isUp: true,
      progress: 0.5,
      status: "Quedan 7 h 15 min de luz",
    });
  });

  it("despues del atardecer", () => {
    expect(at(santiago, "2026-12-05T22:00")).toMatchObject({
      isUp: false,
      progress: 1,
      status: "Mañana amanece a las 06:21",
    });
    expect(getSunState(santiago.today, undefined, "2026-12-05T22:00")?.status).toBe("El sol ya se puso");
  });
});

describe("atardecer despues de medianoche (Reikiavik en junio)", () => {
  it("a las 14:00 el sol sigue arriba", () => {
    const sun = at(reykjavik, "2026-06-21T14:00");
    expect(sun).toMatchObject({ isUp: true, sunset: "00:02", status: "Quedan 10 h 2 min de luz" });
    expect(sun?.progress).toBeCloseTo(0.524, 3);
  });

  it("sigue arriba al cruzar la medianoche", () => {
    expect(at(reykjavik, "2026-06-22T00:01")).toMatchObject({ isUp: true, status: "Quedan 1 min de luz" });
  });
});

describe("pagina abierta hasta el dia siguiente", () => {
  it("de madrugada, el proximo amanecer es hoy y no manana", () => {
    expect(at(santiago, "2026-12-06T01:21")?.status).toBe("Amanece en 5 h 0 min");
  });

  it("tras el amanecer pasa al arco del dia nuevo", () => {
    expect(at(santiago, "2026-12-06T12:00")).toMatchObject({ isUp: true, sunset: "20:51" });
  });
});

describe("zonas polares", () => {
  it("sol de medianoche", () => {
    const today = { sunrise: "2026-06-21T00:00", sunset: "2026-06-22T00:00" };
    expect(getSunState(today, undefined, "2026-06-21T12:00")).toEqual({
      sunrise: null,
      sunset: null,
      isUp: true,
      progress: 0.5,
      status: "Hoy no se pone el sol",
    });
  });

  it("noche polar", () => {
    const today = { sunrise: "2026-12-28T00:00", sunset: "2026-12-28T00:00" };
    expect(getSunState(today, undefined, "2026-12-28T12:00")).toMatchObject({ isUp: false, status: "Hoy no sale el sol" });
  });

  it("sin datos", () => {
    expect(getSunState({ sunrise: null, sunset: null }, undefined, "2026-12-28T12:00")).toBeNull();
  });
});

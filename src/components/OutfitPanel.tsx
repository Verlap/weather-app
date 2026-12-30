import type { Forecast } from "../api/openMeteo";
import { getOutfit, OUTFIT_HOURS } from "../weather/outfit";
import { OutfitIcon } from "./OutfitIcon";

interface Props {
  forecast: Forecast;
}

/** Ropa y accesorios recomendados para salir ahora, cada uno con su motivo. */
export function OutfitPanel({ forecast }: Props) {
  const items = getOutfit(forecast);

  return (
    <section className="panel outfit" aria-labelledby="outfit-title">
      <header className="outfit__header">
        <h2 id="outfit-title" className="panel__title">
          Qué llevar
        </h2>
        <p className="outfit__period">Próximas {OUTFIT_HOURS} horas</p>
      </header>
      {items.length === 0 ? (
        <p className="outfit__empty">No hay datos suficientes para recomendarte qué llevar.</p>
      ) : (
        <ul className="outfit__list">
          {items.map((item) => (
            <li key={item.id} className="outfit__item">
              <OutfitIcon id={item.id} />
              <div>
                <p className="outfit__name">{item.name}</p>
                <p className="outfit__reason">{item.reason}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

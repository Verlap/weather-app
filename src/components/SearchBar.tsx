import { type KeyboardEvent, useEffect, useId, useState } from "react";
import { searchCity, type GeoResult } from "../api/openMeteo";

const DEBOUNCE_MS = 400;
const MIN_QUERY = 2;

/** Ultima busqueda lanzada; mientras `name` no sea lo escrito, aun no se ha buscado. */
type Search = { name: string } & (
  | { phase: "searching" }
  | { phase: "done"; results: GeoResult[] }
  | { phase: "error"; error: string }
);

const NO_RESULTS: GeoResult[] = [];

interface Props {
  onSelect: (city: GeoResult) => void;
  autoFocus?: boolean;
}

export function SearchBar({ onSelect, autoFocus }: Props) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<Search | null>(null);
  /** Resultado resaltado con las flechas; -1 si ninguno. El foco no sale del campo. */
  const [active, setActive] = useState(-1);
  /** La lista solo se ve con el foco en el campo: al salir (Tab o clic afuera) se cierra. */
  const [open, setOpen] = useState(false);
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;
  const name = query.trim();

  // Busqueda de ciudades con debounce
  useEffect(() => {
    if (name.length < MIN_QUERY) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ name, phase: "searching" });
      try {
        const found = await searchCity(name, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setActive(-1);
        setSearch({ name, phase: "done", results: found });
      } catch (err) {
        if (!controller.signal.aborted) setSearch({ name, phase: "error", error: (err as Error).message });
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [name]);

  const changeQuery = (next: string) => {
    setQuery(next);
    setActive(-1);
    // Con menos de MIN_QUERY caracteres no se busca: olvidar la busqueda anterior.
    if (next.trim().length < MIN_QUERY) setSearch(null);
  };

  // null: todavia no se busca lo escrito (espera del debounce), asi que no hay nada que mostrar.
  // Tampoco los resultados de la busqueda anterior, para no elegir una ciudad que ya no corresponde.
  const current = open && search?.name === name ? search : null;
  const results = current?.phase === "done" ? current.results : NO_RESULTS;

  const select = (city: GeoResult) => {
    onSelect(city);
    changeQuery("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter y las flechas tambien los usa el teclado de composicion (p. ej. japones).
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      changeQuery("");
    } else if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setActive((active + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setActive(active <= 0 ? results.length - 1 : active - 1);
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      select(results[active]);
    }
  };

  let status: string | null = null;
  if (current?.phase === "searching") status = "Buscando…";
  else if (current?.phase === "error") status = current.error;
  else if (current?.phase === "done" && results.length === 0) status = "No encontramos esa ciudad. Revisa cómo está escrita.";

  return (
    <div className="search">
      <label className="visually-hidden" htmlFor={`${listId}-input`}>
        Buscar ciudad
      </label>
      <input
        id={`${listId}-input`}
        className="search__input"
        type="search"
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
        }}
        placeholder="Buscar ciudad"
        autoComplete="off"
        autoFocus={autoFocus}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={results.length > 0}
        aria-controls={results.length > 0 ? listId : undefined}
        aria-activedescendant={results[active] ? optionId(active) : undefined}
      />
      {(status || results.length > 0) && (
        // Sin preventDefault, el clic le quita el foco al campo y la lista se cierra antes de elegir.
        <div className="search__popover" onMouseDown={(e) => e.preventDefault()}>
          {status && (
            <p className="search__status" role={current?.phase === "error" ? "alert" : "status"}>
              {status}
            </p>
          )}
          {results.length > 0 && (
            <ul className="search__results" id={listId} role="listbox" aria-label="Ciudades encontradas">
              {results.map((r, i) => (
                <li
                  key={r.id}
                  id={optionId(i)}
                  className="search__result"
                  role="option"
                  aria-selected={i === active}
                  onClick={() => select(r)}
                >
                  <span className="search__name">{r.name}</span>{" "}
                  <span className="search__region">{[r.admin1, r.country].filter(Boolean).join(", ")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <span className="visually-hidden" aria-live="polite">
        {results.length > 0
          ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"}`
          : ""}
      </span>
    </div>
  );
}

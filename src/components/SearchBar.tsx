import { type KeyboardEvent, useEffect, useId, useState } from "react";
import { searchCity, type GeoResult } from "../api/openMeteo";

const DEBOUNCE_MS = 400;
const MIN_QUERY = 2;

/** Ultima busqueda lanzada; mientras `name` no sea lo escrito, aun no se ha buscado. */
interface Search {
  name: string;
  phase: "searching" | "done" | "error";
  error?: string;
}

interface Props {
  onSelect: (city: GeoResult) => void;
  autoFocus?: boolean;
}

export function SearchBar({ onSelect, autoFocus }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
  const [search, setSearch] = useState<Search | null>(null);
  /** Resultado resaltado con las flechas; -1 si ninguno. El foco no sale del campo. */
  const [active, setActive] = useState(-1);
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
        setResults(found);
        setActive(-1);
        setSearch({ name, phase: "done" });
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
    if (next.trim().length < MIN_QUERY) {
      setResults([]);
      setSearch(null);
    }
  };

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

  // "idle": todavia no se busca lo escrito (espera del debounce), asi que no hay nada que informar.
  const phase = search?.name === name ? search.phase : "idle";
  let status: string | null = null;
  if (phase === "searching") status = "Buscando…";
  else if (phase === "error") status = search?.error ?? null;
  else if (phase === "done" && results.length === 0) status = "No encontramos esa ciudad. Revisa cómo está escrita.";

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
        <div className="search__popover">
          {status && (
            <p className="search__status" role={phase === "error" ? "alert" : "status"}>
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
        {phase === "done" && results.length > 0
          ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"}`
          : ""}
      </span>
    </div>
  );
}

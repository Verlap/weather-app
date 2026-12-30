import type { ReactNode } from "react";
import type { OutfitId } from "../weather/outfit";

/** Weather Icons no trae ropa: trazos propios en una caja de 24x24. */
const SHAPES: Record<OutfitId, ReactNode> = {
  umbrella: <path d="M12 3v1M3 13a9 9 0 0 1 18 0c-1.5-1.3-3-1.3-4.5 0-1.5-1.3-3-1.3-4.5 0-1.5-1.3-3-1.3-4.5 0-1.5-1.3-3-1.3-4.5 0ZM12 13v6a2 2 0 0 0 4 0" />,
  raincoat: <path d="M8 8a4 4 0 0 1 8 0l4 4-2 3-1-1v7H7v-7l-1 1-2-3 4-4Zm0 0c1 2 2.5 3 4 3s3-1 4-3M12 11v10" />,
  boots: <path d="M8 3h7v10l4 2.5c1 .6 1 1.5 1 2.5H8V3ZM8 18v3h12v-3M8 7h7" />,
  coat: <path d="M9 3 5 5 3 15l3 1 1-5v10h10V11l1 5 3-1-2-10-4-2-3 4-3-4ZM12 7v14M9 13v3M15 13v3" />,
  jacket: <path d="M9 4 5 6 3 16l3 1 1-5v7h10v-7l1 5 3-1-2-10-4-2c-1.5 1.5-4.5 1.5-6 0ZM12 5v14" />,
  scarf: <path d="M6 5c3.5 2 8.5 2 12 0v4c-3.5 2-8.5 2-12 0V5ZM13 10.4V21h4V9.5M13 18h4" />,
  gloves: <path d="M8 21v-5l-3.5-4a1.5 1.5 0 0 1 2.3-2L8 11V6a4 4 0 0 1 8 0v15H8ZM8 17h8" />,
  shirt: <path d="M9 4 3 7l2 4 2-1v10h10V10l2 1 2-4-6-3c-1 2-5 2-6 0Z" />,
  sunscreen: <path d="M9 3h6v4H9V3ZM8 7h8l1 3v11H7V10l1-3ZM12 12v1M12 17v1M9.5 15h-.5M15 15h-.5M12 14a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />,
  cap: <path d="M4 15a7.5 7.5 0 0 1 15 0H4ZM19 15c1.5 0 2.5 1 3 2.5-3-.8-6-1-9-2.5M11.5 7.5V6" />,
  water: <path d="M10 3h4v3h-4V3ZM10 6c0 2-2 2-2 4v11h8V10c0-2-2-2-2-4M8 13h8" />,
};

/** Icono decorativo: el nombre de la prenda va al lado. */
export function OutfitIcon({ id }: { id: OutfitId }) {
  return (
    <svg
      className="outfit__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {SHAPES[id]}
    </svg>
  );
}

import { getScene } from "../weather/scenes";

interface Props {
  code: number | null | undefined;
  isDay?: boolean;
  className?: string;
}

/** Icono decorativo para un codigo WMO: quien lo usa pone el texto del clima al lado. */
export function WeatherIcon({ code, isDay = true, className }: Props) {
  const { icon } = getScene(code, isDay);
  return <i className={["wi", icon, className].filter(Boolean).join(" ")} aria-hidden />;
}

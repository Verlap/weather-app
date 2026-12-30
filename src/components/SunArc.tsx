import type { DailyForecast } from "../api/openMeteo";
import { localIsoNow } from "../lib/format";
import { getSunState } from "../lib/sun";
import { useNow } from "../lib/useNow";

const R = 90;
const CX = 100;
const CY = 96;
const ARC = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;

interface Props {
  today: DailyForecast;
  tomorrow?: DailyForecast;
  timeZone: string;
}

/** Arco del sol entre amanecer y atardecer, con su posicion actual. */
export function SunArc({ today, tomorrow, timeZone }: Props) {
  const sun = getSunState(today, tomorrow, localIsoNow(timeZone, useNow()));
  if (!sun) return <p className="sun__status">Sin datos de amanecer y atardecer.</p>;

  const sunX = CX - R * Math.cos(Math.PI * sun.progress);
  const sunY = CY - R * Math.sin(Math.PI * sun.progress);

  return (
    <div className="sun">
      <svg className="sun__arc" viewBox="0 0 200 104" aria-hidden>
        <line className="sun__horizon" x1="0" y1={CY} x2="200" y2={CY} />
        <path className="sun__track" d={ARC} />
        <path className="sun__progress" d={ARC} pathLength={100} strokeDasharray={`${sun.progress * 100} 100`} />
        {sun.isUp && <circle className="sun__dot" cx={sunX} cy={sunY} r="7" />}
      </svg>
      <dl className="sun__times">
        <div>
          <dt>
            <i className="wi wi-sunrise" aria-hidden /> Amanecer
          </dt>
          <dd>{sun.sunrise ?? "—"}</dd>
        </div>
        <div>
          <dt>
            <i className="wi wi-sunset" aria-hidden /> Atardecer
          </dt>
          <dd>{sun.sunset ?? "—"}</dd>
        </div>
      </dl>
      <p className="sun__status">{sun.status}</p>
    </div>
  );
}

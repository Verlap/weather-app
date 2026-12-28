import type { Meta, StoryObj } from "@storybook/react-vite";
import { mocked } from "storybook/test";
import { useNow } from "../lib/useNow";
import { AFTER_SUNSET, BEFORE_SUNRISE, TIME_ZONE, daily } from "../stories/fixtures";
import { SunArc } from "./SunArc";

/** La hora "actual" viene de `useNow`, que Storybook fija en cada historia. */
const meta = {
  title: "Componentes/SunArc",
  component: SunArc,
  parameters: { stageWidth: "22rem" },
  args: { today: daily[0], tomorrow: daily[1], timeZone: TIME_ZONE },
  decorators: [
    (Story) => (
      <div className="panel details">
        <section className="details__block">
          <h2 className="panel__title">Sol</h2>
          <Story />
        </section>
      </div>
    ),
  ],
} satisfies Meta<typeof SunArc>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 12:30: el sol va por la mitad del arco. */
export const MedioDia: Story = {};

/** 05:00: aun no amanece. */
export const AntesDelAmanecer: Story = {
  globals: { time: "night" },
  beforeEach() {
    mocked(useNow).mockReturnValue(BEFORE_SUNRISE);
  },
};

/** 22:00: muestra la hora del amanecer de manana. */
export const DespuesDelAtardecer: Story = {
  globals: { time: "night" },
  beforeEach() {
    mocked(useNow).mockReturnValue(AFTER_SUNSET);
  },
};

/** Sin el dia siguiente no hay hora de manana que mostrar. */
export const DespuesDelAtardecerSinManana: Story = {
  ...DespuesDelAtardecer,
  args: { tomorrow: undefined },
};

/** Reikiavik en junio, 14:00: el sol se pone pasada la medianoche. */
export const AtardecerTrasMedianoche: Story = {
  args: {
    today: { ...daily[0], date: "2026-06-21", sunrise: "2026-06-21T02:57", sunset: "2026-06-22T00:02" },
    tomorrow: { ...daily[1], date: "2026-06-22", sunrise: "2026-06-22T02:57", sunset: "2026-06-23T00:02" },
    timeZone: "Atlantic/Reykjavik",
  },
  beforeEach() {
    mocked(useNow).mockReturnValue(new Date("2026-06-21T14:00:00Z"));
  },
};

/** La API puede no traer amanecer ni atardecer. */
export const SinDatos: Story = {
  args: { today: { ...daily[0], sunrise: null, sunset: null } },
};

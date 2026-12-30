import type { Meta, StoryObj } from "@storybook/react-vite";
import { emptyForecast, forecast, steadyForecast } from "../stories/fixtures";
import { OutfitPanel } from "./OutfitPanel";

const meta = {
  title: "Componentes/OutfitPanel",
  component: OutfitPanel,
  parameters: { stageWidth: "40rem" },
  args: { forecast },
  globals: { weatherCode: "1" },
} satisfies Meta<typeof OutfitPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Dia templado con chubascos por la tarde y noche fresca. */
export const Default: Story = {};

export const Lluvia: Story = {
  args: { forecast: steadyForecast({ code: 63, temperature: 15, rainProbability: 85 }) },
  globals: { weatherCode: "63" },
};

/** Con rafagas fuertes se cambia el paraguas por un chubasquero. */
export const LluviaConViento: Story = {
  args: { forecast: steadyForecast({ code: 63, temperature: 11, rainProbability: 85, windGusts: 62 }) },
  globals: { weatherCode: "65" },
};

export const Tormenta: Story = {
  args: { forecast: steadyForecast({ code: 95, temperature: 20, rainProbability: 90 }) },
  globals: { weatherCode: "95" },
};

export const Nieve: Story = {
  args: { forecast: steadyForecast({ code: 73, temperature: -3, rainProbability: 80 }) },
  globals: { weatherCode: "73" },
};

export const Calor: Story = {
  args: { forecast: steadyForecast({ code: 0, temperature: 34, uvMax: 11 }) },
  globals: { weatherCode: "0" },
};

export const SinDatos: Story = {
  args: { forecast: emptyForecast },
};

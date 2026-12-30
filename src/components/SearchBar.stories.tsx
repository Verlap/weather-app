import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, mocked, userEvent, within } from "storybook/test";
import { searchCity } from "../api/openMeteo";
import { cities, longNameCity } from "../stories/fixtures";
import { SearchBar } from "./SearchBar";

/**
 * `searchCity` esta mockeado: cada historia decide que responde la "API".
 * Escribe en el campo para ver los estados (busca desde 2 letras, con 400 ms de espera).
 */
const meta = {
  title: "Componentes/SearchBar",
  component: SearchBar,
  parameters: { stageWidth: "32rem" },
  args: { onSelect: fn() },
  decorators: [
    // Espacio para el popover, que es absoluto y no empuja el contenido.
    (Story) => (
      <div style={{ minHeight: "22rem" }}>
        <Story />
      </div>
    ),
  ],
  beforeEach() {
    mocked(searchCity).mockResolvedValue(cities);
  },
} satisfies Meta<typeof SearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ConResultados: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox", { name: "Buscar ciudad" }), "Santiago");
    await expect(await canvas.findByText("Santiago de Compostela")).toBeInTheDocument();
    await expect(searchCity).toHaveBeenCalledWith("Santiago", expect.anything());
  },
};

export const SeleccionarCiudad: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Buscar ciudad" });
    await userEvent.type(input, "Santiago");
    await userEvent.click(await canvas.findByRole("option", { name: /Santiago de Cuba/ }));
    await expect(args.onSelect).toHaveBeenCalledWith(cities[3]);
    await expect(input).toHaveValue("");
  },
};

/** Las flechas recorren los resultados (dando la vuelta) y Enter elige el resaltado. */
export const ElegirConTeclado: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Buscar ciudad" });
    await userEvent.type(input, "Santiago");
    const options = await canvas.findAllByRole("option");
    await userEvent.keyboard("{ArrowUp}");
    await expect(options.at(-1)).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(options[1]).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute("aria-activedescendant", options[1].id);
    await expect(input).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelect).toHaveBeenCalledWith(cities[1]);
  },
};

/** Al salir del campo con Tab la lista se cierra; al volver, se muestra otra vez. */
export const CerrarAlSalir: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Buscar ciudad" });
    await userEvent.type(input, "Santiago");
    await canvas.findAllByRole("option");
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(input);
    await expect(canvas.getByRole("listbox")).toBeInTheDocument();
  },
};

/** Al seguir escribiendo, los resultados anteriores se van: no se pueden elegir con el teclado. */
export const SinResultadosViejos: Story = {
  beforeEach() {
    // La segunda busqueda nunca responde.
    mocked(searchCity).mockImplementation((name) =>
      name === "Santiago" ? Promise.resolve(cities) : new Promise(() => {}),
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Buscar ciudad" });
    await userEvent.type(input, "Santiago");
    await canvas.findAllByRole("option");
    await userEvent.type(input, " de");
    await expect(canvas.queryByRole("option")).not.toBeInTheDocument();
    await expect(await canvas.findByText("Buscando…")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

/** Un nombre largo sin espacios debe partirse dentro del popover. */
export const NombreLargo: Story = {
  beforeEach() {
    mocked(searchCity).mockResolvedValue([longNameCity, ...cities.slice(0, 2)]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox"), "Llanfair");
    await expect(await canvas.findByText(longNameCity.name)).toBeInTheDocument();
  },
};

/** Durante los 400 ms de espera aun no se ha buscado: no se muestra ningun mensaje. */
export const EsperandoParaBuscar: Story = {
  beforeEach() {
    mocked(searchCity).mockResolvedValue([]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox"), "Xy");
    await expect(canvas.queryByText(/No encontramos esa ciudad/)).not.toBeInTheDocument();
    await expect(await canvas.findByText(/No encontramos esa ciudad/)).toBeInTheDocument();
  },
};

export const Buscando: Story = {
  beforeEach() {
    // Nunca resuelve: queda en "Buscando…".
    mocked(searchCity).mockReturnValue(new Promise(() => {}));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox"), "Santiago");
    await expect(await canvas.findByText("Buscando…")).toBeInTheDocument();
  },
};

export const SinResultados: Story = {
  beforeEach() {
    mocked(searchCity).mockResolvedValue([]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox"), "Xyzzy");
    await expect(await canvas.findByText(/No encontramos esa ciudad/)).toBeInTheDocument();
  },
};

export const ErrorDeApi: Story = {
  beforeEach() {
    mocked(searchCity).mockRejectedValue(new Error("Open-Meteo: Límite de llamadas excedido, intenta en unos minutos"));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox"), "Santiago");
    await expect(await canvas.findByRole("alert")).toHaveTextContent(/Límite de llamadas/);
  },
};

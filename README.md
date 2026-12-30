# Clima: weather for any city

**English** | [Español](README.es.md)

Search for a city and see its current weather, the next hours and the next 7 days, over an animated background that changes with the sky. Built with React 19, TypeScript and Vite, with every component documented in Storybook. The user interface is in Spanish.

**Live demo:** <https://weather-app-mmesa.vercel.app/>

![The app showing Tokyo with a clear sky: 13°, the next hours and the 7-day forecast](public/og.jpg)

## What it does

- **City search** with debounced geocoding, keyboard support (arrow keys move through the results, `Enter` selects and `Escape` clears the field) and results announced to screen readers.
- **Current weather**: temperature, condition, humidity, wind, and the city's local date and time.
- **Next hours** and a **7-day forecast** with highs, lows and conditions.
- **Details panel**: feels-like temperature, max UV index with its level, chance of rain, rain today, pressure, wind with direction and gusts, and air quality (AQI) on a visual scale.
- **What to wear**: clothes and accessories for the next 12 hours (umbrella, raincoat, coat, scarf, sunscreen…), each with its reason.
- **Sun arc**: sunrise, sunset and where the sun is right now, or when it rises tomorrow.
- **Animated background** for nine scenes (clear, partly cloudy, cloudy, fog, drizzle, rain, sleet, snow and storm, with hail for codes 96 and 99), in day and night versions and with three intensity levels. It respects `prefers-reduced-motion`.

## Technical decisions

- **Open-Meteo without an API key.** The free plan needs no key or sign-up. Its rules (non-commercial use, rate limits and visible CC BY 4.0 attribution) are written down in [`api-usage.md`](api-usage.md) and followed in the code: the attribution is always visible at the bottom of the page.
- **15-minute cache per location.** Forecasts and air quality are cached by coordinates. If the API answers `429` (rate limit), the app serves the cached copy even if it has expired, instead of showing an error.
- **Air quality as a separate request.** If it fails, the rest of the view still works and only that block shows the error.
- **Cancelled requests.** Forecast and air quality requests use an `AbortController`, so switching cities quickly never paints an old city's data.
- **Scenes from WMO codes.** [`src/weather/scenes.ts`](src/weather/scenes.ts) groups the WMO weather codes by how the sky looks, and picks the icon, intensity and day or night variant from there.
- **Rule-based clothing advice.** [`src/weather/outfit.ts`](src/weather/outfit.ts) is a pure function that decides from temperature, rain, gusts and UV. In strong wind or storms it suggests a raincoat instead of an umbrella.
- **Dev-only sky preview.** In development, `?code=<WMO>&time=night` forces the background so every scene can be checked without waiting for real weather (for example `?code=99&time=night`).

## Accessibility

- Loading, errors and search results are announced with `aria-live` regions and `role="alert"` / `role="status"`.
- Weather icons are decorative (`aria-hidden`) and every value has a text label.
- With `prefers-reduced-motion`, the background stops animating and keeps only the gradient and still clouds.
- Storybook includes the accessibility addon (`@storybook/addon-a11y`), which runs axe on every story.

## Storybook

Each component has its stories: `SearchBar`, `CurrentWeather`, `HourlyStrip`, `DailyForecast`, `DetailsPanel`, `OutfitPanel`, `SunArc`, `WeatherIcon`, `WeatherBackground` and `Attribution`, plus a full-layout story. The stories use shared fixtures from [`src/stories/fixtures.ts`](src/stories/fixtures.ts), so they don't call the API.

```bash
bun run storybook        # http://localhost:6006
```

## Stack

- React 19, TypeScript 7 and Vite 8.
- Storybook 11 with `addon-docs` and `addon-a11y`.
- Oxlint for linting.
- Vitest for unit tests of the pure functions.
- Open-Meteo (forecast, geocoding and air quality).
- [Weather Icons](https://erikflowers.github.io/weather-icons/) and the Poppins font (`@fontsource/poppins`).
- Bun as package manager. Deployed on Vercel.

## Structure

```text
src/
  api/          # Open-Meteo client (openMeteo.ts) and WMO code labels (weatherCodes.ts)
  components/   # UI components, each with its .stories.tsx
  weather/      # scenes.ts: WMO code → background scene, intensity and icon; outfit.ts: forecast → what to wear
  lib/          # formatting helpers and the useNow hook
  stories/      # shared fixtures and the full-layout story
public/         # favicon and link preview image (og.jpg)
api-usage.md    # Open-Meteo reference and free plan rules
```

## Running it locally

Requirements: [Bun](https://bun.sh/).

```bash
bun install
bun run dev              # http://localhost:5173
bun run build            # type check (tsc -b) and production build
bun run lint             # oxlint
bun run test             # unit tests (Vitest)
bun run storybook        # http://localhost:6006
```

## Credits

Weather data: [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0). Icons: Weather Icons by Erik Flowers (license in [`src/assets/weather-icons/LICENSE.md`](src/assets/weather-icons/LICENSE.md)).

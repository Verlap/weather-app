# Clima: el tiempo de cualquier ciudad

[English](README.md) | **Español**

Busca una ciudad y mira su clima actual, las próximas horas y los próximos 7 días, sobre un fondo animado que cambia según el cielo. Hecha con React 19, TypeScript y Vite, con cada componente documentado en Storybook.

**Demo en vivo:** <https://weather-app-mmesa.vercel.app/>

![La app mostrando Tokio despejado: 13°, las próximas horas y el pronóstico de 7 días](public/og.jpg)

## Qué hace

- **Búsqueda de ciudades** con geocodificación con debounce, soporte de teclado (las flechas recorren los resultados, `Enter` elige y `Escape` limpia el campo) y resultados anunciados a lectores de pantalla.
- **Clima actual**: temperatura, condición, humedad, viento, y la fecha y hora local de la ciudad.
- **Próximas horas** y **pronóstico de 7 días** con máximas, mínimas y condición.
- **Panel de detalles**: sensación térmica, UV máximo con su nivel, probabilidad de lluvia, lluvia del día, presión, viento con dirección y ráfagas, y calidad del aire (AQI) en una escala visual.
- **Qué llevar**: ropa y accesorios para las próximas 12 horas (paraguas, chubasquero, abrigo, bufanda, protector solar…), cada uno con su motivo.
- **Arco del sol**: amanecer, atardecer y dónde está el sol ahora, o a qué hora amanece mañana.
- **Fondo animado** para nueve escenas (despejado, parcialmente nublado, nublado, niebla, llovizna, lluvia, aguanieve, nieve y tormenta, con granizo en los códigos 96 y 99), en versión de día y de noche y con tres niveles de intensidad. Respeta `prefers-reduced-motion`.

## Decisiones técnicas

- **Open-Meteo sin API key.** El plan gratuito no pide clave ni registro. Sus reglas (uso no comercial, límites de llamadas y atribución CC BY 4.0 visible) están documentadas en [`api-usage.md`](api-usage.md) y se cumplen en el código: la atribución siempre se ve al pie de la página.
- **Caché de 15 minutos por ubicación.** El pronóstico y la calidad del aire se guardan por coordenadas. Si la API responde `429` (límite excedido), la app usa la copia en caché aunque esté vencida, en lugar de mostrar un error.
- **Calidad del aire en una petición aparte.** Si falla, el resto de la vista sigue funcionando y solo ese bloque muestra el error.
- **Peticiones canceladas.** Las peticiones de pronóstico y calidad del aire usan un `AbortController`, así que cambiar rápido de ciudad nunca pinta datos de una ciudad anterior.
- **Escenas a partir de códigos WMO.** [`src/weather/scenes.ts`](src/weather/scenes.ts) agrupa los códigos WMO por cómo se ve el cielo y de ahí elige el ícono, la intensidad y la variante de día o de noche.
- **Recomendaciones de ropa con reglas propias.** [`src/weather/outfit.ts`](src/weather/outfit.ts) es una función pura que decide a partir de la temperatura, la lluvia, las ráfagas y el UV. Con viento fuerte o tormenta recomienda chubasquero en vez de paraguas.
- **Vista previa del cielo solo en desarrollo.** En desarrollo, `?code=<WMO>&time=night` fuerza el fondo para revisar cada escena sin esperar el clima real (por ejemplo `?code=99&time=night`).

## Accesibilidad

- La carga, los errores y los resultados de búsqueda se anuncian con regiones `aria-live` y con `role="alert"` / `role="status"`.
- Los íconos del clima son decorativos (`aria-hidden`) y cada dato tiene su etiqueta de texto.
- Con `prefers-reduced-motion`, el fondo deja de moverse y queda solo el degradado con las nubes quietas.
- Storybook incluye el addon de accesibilidad (`@storybook/addon-a11y`), que corre axe en cada historia.

## Storybook

Cada componente tiene sus historias: `SearchBar`, `CurrentWeather`, `HourlyStrip`, `DailyForecast`, `DetailsPanel`, `OutfitPanel`, `SunArc`, `WeatherIcon`, `WeatherBackground` y `Attribution`, más una historia con el layout completo. Las historias usan datos de prueba compartidos en [`src/stories/fixtures.ts`](src/stories/fixtures.ts), así que no llaman a la API.

```bash
bun run storybook        # http://localhost:6006
```

## Stack

- React 19, TypeScript 7 y Vite 8.
- Storybook 11 con `addon-docs` y `addon-a11y`.
- Oxlint para el lint.
- Vitest para los tests unitarios de las funciones puras.
- Open-Meteo (pronóstico, geocodificación y calidad del aire).
- [Weather Icons](https://erikflowers.github.io/weather-icons/) y la fuente Poppins (`@fontsource/poppins`).
- Bun como gestor de paquetes. Desplegada en Vercel.

## Estructura

```text
src/
  api/          # cliente de Open-Meteo (openMeteo.ts) y nombres de los códigos WMO (weatherCodes.ts)
  components/   # componentes de UI, cada uno con su .stories.tsx
  weather/      # scenes.ts: código WMO → escena de fondo, intensidad e ícono; outfit.ts: pronóstico → qué llevar
  lib/          # funciones de formato y el hook useNow
  stories/      # datos de prueba compartidos y la historia del layout completo
public/         # favicon e imagen de vista previa de enlaces (og.jpg)
api-usage.md    # referencia de Open-Meteo y reglas del plan gratuito
```

## Cómo correrla localmente

Requisitos: [Bun](https://bun.sh/).

```bash
bun install
bun run dev              # http://localhost:5173
bun run build            # revisión de tipos (tsc -b) y build de producción
bun run lint             # oxlint
bun run test             # tests unitarios (Vitest)
bun run storybook        # http://localhost:6006
```

## Créditos

Datos del clima: [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0). Íconos: Weather Icons de Erik Flowers (licencia en [`src/assets/weather-icons/LICENSE.md`](src/assets/weather-icons/LICENSE.md)).

# Tec World Pulse · Monitor de pronósticos

Monitor estilo terminal de inversiones para las pantallas de la Escuela de Negocios del Tec de Monterrey, campus Santa Fe. Uso no comercial.

## Cómo funciona

1. Cada hora, GitHub Actions corre `actualizar_datos.py`, que consulta:
   - **Google Trends**: Tendencias del momento en México (feed público, sin llave).
   - **Electricity Maps**: intensidad de carbono de la electricidad de México (llave en el secreto `ELECTRICITYMAPS_TOKEN`; zona opcional en la variable `ELECTRICITYMAPS_ZONE`, por omisión `MX`).
   - **OpenSky Network**: aviones en el aire sobre México y en el mundo (funciona sin llave; con los secretos `OPENSKY_CLIENT_ID` y `OPENSKY_CLIENT_SECRET` tiene más cupo).
2. Escribe `data.json` y publica la página en GitHub Pages junto con él.
3. La página lee `data.json` cada 15 minutos. Si una fuente falla, se queda con su último dato bueno; si no hay `data.json` (por ejemplo, al abrir el archivo suelto), muestra los datos de corte.

Las llaves viven solo en GitHub Secrets; nunca en la página.

## Archivos

| Archivo | Qué es |
|---|---|
| `monitor.src.html` | Código fuente del Monitor. |
| `build.py` | Empaqueta el Monitor (mete logo e íconos) en `_site/index.html`. |
| `actualizar_datos.py` | Junta los datos en vivo y escribe `data.json`. |
| `assets/` | Logo calado del Tec e íconos de los seis lentes. |
| `.github/workflows/actualizar.yml` | El horario: cada hora junta datos y publica. |

## Fuentes en vivo

- Google. Google Trends: https://trends.google.com/trending?geo=MX
- Electricity Maps: https://app.electricitymaps.com/map
- OpenSky Network: https://opensky-network.org

## Versión 2 (escenas)

La carpeta `v2/` es un diseño alterno del Monitor. Tiene un índice sobre la "línea de vida" y una escena animada por lente. Se publica junto a la versión actual, en `/v2/` (por ejemplo `https://pedroyedra.github.io/pulse-monitor/v2/`), y usa el mismo `data.json`. La versión actual no cambia.

- `v2/index.html` y `v2/app.js`: la página a 1920×1080, que se ajusta a cualquier pantalla.
- `v2/media/`: clips y cuadros del video "Earth at Night" de la NASA (NASA Earth Observatory), sin audio.
- `v2/icons/`: íconos de los lentes y de Humanity in Motion.
- Para ver un solo lente, agrega al final de la dirección `#cover`, `#cur`, `#neg`, `#con`, `#mov`, `#pla` o `#inv`.

## Monitor v2 (`/v2/`)

Regla: todo lo que se mueve, cambia de tamaño o de color sale de un dato real de `data.json`; si falta el dato, ese elemento no se dibuja. `datos_v2.py` junta las fuentes de las escenas (ACNUR, Banco Mundial, Banxico remesas, NOAA CO₂, NASA GISTEMP, Wikipedia por idioma, Google Trends por país, OpenAlex por subcampo); `paises.py` ubica cada país en el mapa. Las fuentes anuales y mensuales se consultan una vez al día.

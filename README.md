# Tec World Pulse · Monitor de pronósticos

Monitor estilo terminal de inversiones para las pantallas de la Escuela de Negocios del Tec de Monterrey, campus Santa Fe. Uso no comercial. Borrador, documento no oficial.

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

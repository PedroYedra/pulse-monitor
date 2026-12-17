"""Fuentes extra del Monitor v2 (todas públicas, sin llave salvo Banxico).

Cada función regresa un diccionario con "ok": True y los datos reales que el
Monitor v2 dibuja. Si una fuente falla, actualizar_datos.py conserva el último
dato bueno. Las fuentes anuales o mensuales se consultan como máximo una vez al
día (ver main en actualizar_datos.py).
"""
import csv
import io
import re
import urllib.parse
from datetime import datetime, timedelta, timezone

from paises import CENTRO


def _num(x):
    try:
        return int(float(str(x).replace(",", "")))
    except (TypeError, ValueError):
        return 0


def _ahora():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


# ---------- ACNUR: personas desplazadas por la fuerza ----------
def acnur(pedir_json):
    """Flujos país de origen → país de asilo y desplazados internos, último año publicado."""
    anio_actual = datetime.now(timezone.utc).year
    ultimo_error = None
    for anio in (anio_actual - 1, anio_actual - 2, anio_actual - 3):
        filas, pagina, paginas = [], 1, 1
        try:
            while pagina <= paginas and pagina <= 40:
                q = urllib.parse.urlencode({"year": anio, "coo_all": "true", "coa_all": "true",
                                            "limit": 5000, "page": pagina})
                r = pedir_json("https://api.unhcr.org/population/v1/population/?" + q)
                filas += r.get("items") or []
                paginas = _num(r.get("maxPages")) or 1
                pagina += 1
        except Exception as e:
            ultimo_error = e
            continue
        flujos, internos = {}, {}
        for f in filas:
            o, a = str(f.get("coo_iso") or ""), str(f.get("coa_iso") or "")
            if o not in CENTRO or a not in CENTRO:
                continue
            idp = _num(f.get("idps"))
            if idp and o == a:
                internos[o] = internos.get(o, 0) + idp
            if o != a:
                n = _num(f.get("refugees")) + _num(f.get("asylum_seekers")) + _num(f.get("oip"))
                if n:
                    flujos[(o, a)] = flujos.get((o, a), 0) + n
        if not flujos:
            ultimo_error = ValueError(f"ACNUR sin flujos para {anio}")
            continue
        total_fl = sum(flujos.values())
        grandes = sorted(([o, a, n] for (o, a), n in flujos.items() if n >= 50_000), key=lambda x: -x[2])
        return {
            "ok": True, "actualizado": _ahora(), "anio": anio,
            "flujos": [[o, a, n] + list(CENTRO[o]) + list(CENTRO[a]) for o, a, n in grandes],
            "internos": [[k, v] + list(CENTRO[k]) for k, v in sorted(internos.items(), key=lambda x: -x[1]) if v >= 50_000],
            "total_fuera": total_fl, "total_internos": sum(internos.values()),
        }
    raise ValueError(f"ACNUR sin datos: {ultimo_error}")


# ---------- Banco Mundial: migrantes y turistas por país ----------
def banco_mundial(pedir_json, indicador, top=15):
    """Un solo año para todos los países: el más reciente con buena cobertura."""
    anio = datetime.now(timezone.utc).year
    url = (f"https://api.worldbank.org/v2/country/all/indicator/{indicador}"
           f"?format=json&date={anio - 12}:{anio}&per_page=20000")
    try:
        r = pedir_json(url, timeout=120)
    except Exception:
        r = pedir_json(url, timeout=120)  # un segundo intento: a veces tarda
    filas = r[1] if isinstance(r, list) and len(r) > 1 and r[1] else []
    por_anio = {}
    for f in filas:
        iso, v, y = f.get("countryiso3code"), f.get("value"), f.get("date")
        if v is not None and (iso in CENTRO or iso == "WLD"):
            por_anio.setdefault(y, {})[iso] = int(v)
    if not por_anio:
        raise ValueError(f"Banco Mundial sin datos de {indicador}")
    maximo = max(len(d) for d in por_anio.values())
    y = max(k for k, d in por_anio.items() if len(d) >= 0.6 * maximo)
    d = por_anio[y]
    mundo = [d["WLD"], y] if "WLD" in d else None
    paises = sorted(([k, v, y] + list(CENTRO[k]) for k, v in d.items() if k != "WLD"), key=lambda x: -x[1])
    return {"ok": True, "actualizado": _ahora(), "indicador": indicador, "anio": y, "mundo": mundo,
            "paises": paises[:top]}


# ---------- Banxico: remesas mensuales ----------
def remesas(pedir_json, token, serie="SE27803"):
    if not token:
        raise ValueError("falta el secreto BANXICO_TOKEN")
    fin = datetime.now(timezone.utc)
    ini = fin - timedelta(days=800)
    r = pedir_json(f"https://www.banxico.org.mx/SieAPIRest/service/v1/series/{serie}/datos/"
                   f"{ini:%Y-%m-%d}/{fin:%Y-%m-%d}", {"Bmx-Token": token, "Accept": "application/json"})
    s = r["bmx"]["series"][0]
    datos = []
    for d in s.get("datos", []):
        try:
            dd, mm, aa = d["fecha"].split("/")
            datos.append([f"{aa}-{mm}", float(d["dato"].replace(",", ""))])
        except (ValueError, KeyError):
            continue
    if not datos:
        raise ValueError("Banxico no devolvió remesas")
    return {"ok": True, "actualizado": _ahora(), "serie": serie, "titulo": s.get("titulo"),
            "mes": datos[-1][0], "millones_usd": datos[-1][1], "historia": datos[-24:]}


# ---------- NOAA: CO2 mensual en Mauna Loa ----------
def co2(pedir):
    txt = pedir("https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv").decode("utf-8", "replace")
    filas = [l for l in txt.splitlines() if l and not l.startswith("#")]
    meses = []
    for f in csv.reader(filas[1:]):
        try:
            v = float(f[3])
            if v > 0:
                meses.append([f"{int(f[0])}-{int(f[1]):02d}", v])
        except (ValueError, IndexError):
            continue
    if len(meses) < 12:
        raise ValueError("NOAA sin datos de CO2")
    return {"ok": True, "actualizado": _ahora(), "meses": meses[-24:], "ultimo": meses[-1]}


# ---------- NASA GISTEMP: anomalía de temperatura ----------
ZONAS = ["64N-90N", "44N-64N", "24N-44N", "EQU-24N", "24S-EQU", "44S-24S", "64S-44S", "90S-64S"]


def _tabla_giss(pedir, nombre):
    txt = pedir(f"https://data.giss.nasa.gov/gistemp/tabledata_v4/{nombre}").decode("utf-8", "replace")
    lineas = txt.splitlines()
    i = next(k for k, l in enumerate(lineas) if l.startswith("Year"))
    return list(csv.DictReader(lineas[i:]))


def gistemp(pedir):
    def f(x):
        try:
            return float(x)
        except (TypeError, ValueError):
            return None
    glb = _tabla_giss(pedir, "GLB.Ts+dSST.csv")
    anual = [[int(r["Year"]), f(r["J-D"])] for r in glb if r.get("Year", "").isdigit() and f(r.get("J-D")) is not None]
    ultimo_mes = None
    meses = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    for r in glb:
        if not r.get("Year", "").isdigit():
            continue
        for k, m in enumerate(meses):
            if f(r.get(m)) is not None:
                ultimo_mes = [f"{r['Year']}-{k + 1:02d}", f(r[m])]
    zon = _tabla_giss(pedir, "ZonAnn.Ts+dSST.csv")
    zr = [r for r in zon if r.get("Year", "").isdigit() and all(f(r.get(z)) is not None for z in ZONAS)][-1]
    if not anual:
        raise ValueError("GISTEMP sin serie anual")
    return {"ok": True, "actualizado": _ahora(), "base": "1951-1980", "anual": anual,
            "ultimo_mes": ultimo_mes, "zonas_anio": int(zr["Year"]),
            "zonas": [[z, f(zr[z])] for z in ZONAS]}


def gistemp_malla(pedir):
    """Anomalía anual por celda de 2°×2° (NASA GISTEMP v4, 1200 km), último año completo.

    Regresa una malla de 90 filas (de 89°S a 89°N) por 180 columnas (de 179°O a 179°E),
    en décimas de °C respecto a 1951-1980; None donde no hay dato.
    """
    import gzip
    import os
    import tempfile
    import netCDF4  # se instala en el workflow (pip install netCDF4)
    import numpy as np
    crudo = pedir("https://data.giss.nasa.gov/pub/gistemp/gistemp1200_GHCNv4_ERSSTv5.nc.gz", timeout=180)
    ruta = os.path.join(tempfile.mkdtemp(), "gistemp.nc")
    with open(ruta, "wb") as f:
        f.write(gzip.decompress(crudo))
    ds = netCDF4.Dataset(ruta)
    t = ds.variables["time"]
    fechas = netCDF4.num2date(t[:], t.units)
    anios = np.array([d.year for d in fechas])
    completos = [y for y in sorted(set(anios.tolist())) if (anios == y).sum() == 12]
    anio = completos[-1]
    v = ds.variables["tempanomaly"][np.where(anios == anio)[0], :, :]  # enmascarado donde falta
    validos = np.ma.count(v, axis=0)
    media = np.ma.mean(v, axis=0)
    lat, lon = ds.variables["lat"][:].tolist(), ds.variables["lon"][:].tolist()
    filas = []
    for i in range(media.shape[0]):
        fila = []
        for j in range(media.shape[1]):
            x = media[i, j]
            fila.append(None if validos[i, j] < 9 or np.ma.is_masked(x) else int(round(float(x) * 10)))
        filas.append(fila)
    ds.close()
    return {"ok": True, "actualizado": _ahora(), "anio": int(anio), "base": "1951-1980",
            "lat0": lat[0], "lon0": lon[0], "paso": 2, "decimas": filas}


# ---------- Wikipedia por idioma ----------
IDIOMAS = ["en", "de", "fr", "it", "ar", "hi", "ko"]
PORTADAS = {"Main_Page", "Wikipedia:Hauptseite", "Wikipédia:Accueil_principal", "Pagina_principale",
            "الصفحة_الرئيسية", "الصفحة_الرئيسة", "मुखपृष्ठ", "대문", "-"}


def _reintentar(fn, veces=4):
    import time
    for k in range(veces):
        time.sleep(1.5)  # Wikimedia limita consultas seguidas (error 429)
        try:
            return fn()
        except Exception:
            if k == veces - 1:
                raise
            time.sleep(8 * (k + 1))


def wiki_idiomas(pedir_json):
    d = datetime.now(timezone.utc) - timedelta(days=1)
    out = {"ok": True, "actualizado": _ahora(), "idiomas": {}}
    for atras in (1, 2, 3):
        d = datetime.now(timezone.utc) - timedelta(days=atras)
        try:
            pedir_json(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/aggregate/en.wikipedia.org/"
                       f"all-access/user/daily/{d:%Y%m%d}/{d:%Y%m%d}")
            break
        except Exception:
            continue
    out["dia"] = f"{d:%Y-%m-%d}"
    for l in IDIOMAS:
        try:
            a = _reintentar(lambda: pedir_json(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/aggregate/{l}.wikipedia.org/"
                                               f"all-access/user/daily/{d:%Y%m%d}/{d:%Y%m%d}"))
            vistas = sum(_num(i.get("views")) for i in a.get("items", []))
            top = None
            try:
                t = _reintentar(lambda: pedir_json(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/top/{l}.wikipedia.org/"
                                                   f"all-access/{d:%Y/%m/%d}"))
                for art in (t.get("items") or [{}])[0].get("articles", []):
                    nm = art.get("article", "")
                    if nm in PORTADAS or re.match(r"^[^:]+:(?!_)", nm):
                        continue
                    top = [nm.replace("_", " "), _num(art.get("views"))]
                    break
            except Exception as e:
                print(f"[wiki_idiomas] {l} sin lo más leído: {e}")
            if vistas:
                out["idiomas"][l] = {"vistas": vistas, "top": top}
        except Exception as e:
            print(f"[wiki_idiomas] {l} sin vistas: {e}")
            continue
    if not out["idiomas"]:
        raise ValueError("Wikipedia sin vistas por idioma")
    out["parcial"] = len(out["idiomas"]) < len(IDIOMAS)
    return out


# ---------- Google Trends por país ----------
# geo de Trends -> nombre del país en el mapa del Monitor v2
TRENDS_PAISES = {
    "US": "United States of America", "MX": "Mexico", "BR": "Brazil", "AR": "Argentina", "CO": "Colombia",
    "CL": "Chile", "PE": "Peru", "CA": "Canada", "GB": "United Kingdom", "ES": "Spain", "FR": "France",
    "DE": "Germany", "IT": "Italy", "PL": "Poland", "TR": "Turkey", "NG": "Nigeria", "KE": "Kenya",
    "ZA": "South Africa", "EG": "Egypt", "SA": "Saudi Arabia", "IN": "India", "ID": "Indonesia",
    "JP": "Japan", "KR": "South Korea", "PH": "Philippines", "AU": "Australia", "FI": "Finland",
}


def trends_paises(pedir):
    out = {"ok": True, "actualizado": _ahora(), "paises": {}}
    for geo, nombre in TRENDS_PAISES.items():
        try:
            xml = pedir(f"https://trends.google.com/trending/rss?geo={geo}").decode("utf-8", "replace")
        except Exception:
            continue
        mejor = None
        for item in re.findall(r"<item>(.*?)</item>", xml, re.S):
            t = re.search(r"<title>(.*?)</title>", item, re.S)
            tr = re.search(r"approx_traffic>(.*?)<", item, re.S)
            if not t:
                continue
            n = tr.group(1) if tr else ""
            m = re.match(r"([\d.,]+)\s*([KM]?)", n.replace(",", "").upper())
            v = int(float(m.group(1)) * {"K": 1e3, "M": 1e6}.get(m.group(2), 1)) if m else 0
            tema = re.sub(r"<!\[CDATA\[|\]\]>", "", t.group(1)).strip()
            tema = tema.replace("&amp;", "&").replace("&quot;", '"').replace("&#39;", "'")
            if tema and (mejor is None or v > mejor[1]):
                mejor = [tema, v]
        if mejor:
            out["paises"][nombre] = mejor
    if not out["paises"]:
        raise ValueError("Google Trends sin temas por país")
    return out


# ---------- OpenAlex: subcampos de negocios ----------
def openalex_subcampos(pedir_json, llave=""):
    anio = datetime.now(timezone.utc).year
    q = {"filter": f"primary_topic.field.id:fields/14,publication_year:{anio}",
         "group_by": "primary_topic.subfield.id"}
    if llave:
        q["api_key"] = llave
    r = pedir_json("https://api.openalex.org/works?" + urllib.parse.urlencode(q))
    g = [[x.get("key_display_name"), _num(x.get("count"))] for x in r.get("group_by", []) if x.get("key_display_name")]
    if not g:
        raise ValueError("OpenAlex sin subcampos")
    return {"ok": True, "actualizado": _ahora(), "anio": anio, "subcampos": sorted(g, key=lambda x: -x[1])}

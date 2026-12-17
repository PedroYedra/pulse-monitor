#!/usr/bin/env python3
"""Junta los datos en vivo del Monitor de Tec World Pulse y escribe data.json.

Lo corre GitHub Actions cada hora. Solo usa la biblioteca estándar de Python.

Fuentes:
  - Wikipedia (Wikimedia), GDELT, USGS (sismos) y OpenAlex: públicas, sin llave.
  - Banco de México: tipo de cambio FIX (llave en el secreto BANXICO_TOKEN).
  - Google Trends: feed público "Tendencias del momento" de México (sin llave).
  - Electricity Maps: intensidad de carbono de la red eléctrica (llave en el
    secreto ELECTRICITYMAPS_TOKEN; zona en ELECTRICITYMAPS_ZONE, por omisión MX).
  - OpenSky Network: aviones en el aire sobre México y en el mundo (funciona sin
    llave; con los secretos OPENSKY_CLIENT_ID y OPENSKY_CLIENT_SECRET tiene más cupo).

Si una fuente falla, se conserva su último dato bueno (leído de PREV_URL, el
data.json publicado) para que la pantalla nunca se quede vacía.

Uso: python actualizar_datos.py salida.json
"""
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

UA = "TecWorldPulseMonitor/1.0 (uso no comercial; +https://github.com/PedroYedra/pulse-monitor)"
HIST_MAX = 24  # puntos horarios que se guardan para las gráficas


def ahora():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def pedir(url, headers=None, data=None, timeout=40):
    h = {"User-Agent": UA}
    h.update(headers or {})
    req = urllib.request.Request(url, headers=h, data=data)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def pedir_json(url, headers=None, data=None, timeout=40):
    return json.loads(pedir(url, headers, data, timeout).decode("utf-8"))


def num_trafico(txt):
    """'20K+' -> 20000, '2,000+' -> 2000, '1M+' -> 1000000."""
    t = (txt or "").strip().upper().replace(",", "").replace("+", "")
    m = re.match(r"([\d.]+)\s*([KM]?)", t)
    if not m:
        return 0
    n = float(m.group(1))
    return int(n * {"K": 1_000, "M": 1_000_000}.get(m.group(2), 1))


# ---------- Google Trends ----------
def google_trends(geo="MX", n=8):
    xml = pedir(f"https://trends.google.com/trending/rss?geo={geo}")
    raiz = ET.fromstring(xml)
    ns = {"ht": "https://trends.google.com/trending/rss"}
    temas = []
    for it in raiz.iter("item"):
        titulo = (it.findtext("title") or "").strip()
        if not titulo:
            continue
        trafico = it.findtext("ht:approx_traffic", default="", namespaces=ns)
        if not trafico:  # por si cambia el espacio de nombres
            for hijo in it:
                if hijo.tag.endswith("approx_traffic"):
                    trafico = hijo.text or ""
        noticia = ""
        for hijo in it.iter():
            if hijo.tag.endswith("news_item_title") and hijo.text:
                noticia = hijo.text.strip()
                break
        temas.append({
            "tema": titulo,
            "trafico": trafico.strip(),
            "busquedas": num_trafico(trafico),
            "noticia": noticia,
            "fecha": (it.findtext("pubDate") or "").strip(),
        })
    if not temas:
        raise ValueError("el feed de Google Trends llegó vacío")
    temas.sort(key=lambda t: t["busquedas"], reverse=True)
    return {"ok": True, "actualizado": ahora(), "geo": geo, "temas": temas[:n]}


# ---------- Electricity Maps ----------
def electricity_maps(zona, token):
    if not token:
        raise ValueError("falta el secreto ELECTRICITYMAPS_TOKEN")
    base = "https://api.electricitymap.org/v3"
    h = {"auth-token": token}
    q = urllib.parse.urlencode({"zone": zona})
    ult = pedir_json(f"{base}/carbon-intensity/latest?{q}", h)
    out = {
        "ok": True,
        "actualizado": ahora(),
        "zona": ult.get("zone", zona),
        "intensidad": ult.get("carbonIntensity"),
        "fecha_dato": ult.get("datetime"),
        "estimado": ult.get("isEstimated"),
        "historia": [],
    }
    try:
        his = pedir_json(f"{base}/carbon-intensity/history?{q}", h)
        out["historia"] = [
            [p.get("datetime"), p.get("carbonIntensity")]
            for p in his.get("history", [])
            if p.get("carbonIntensity") is not None
        ][-HIST_MAX:]
    except Exception as e:  # la historia es opcional
        out["aviso_historia"] = str(e)[:200]
    try:
        pb = pedir_json(f"{base}/power-breakdown/latest?{q}", h)
        out["renovable_pct"] = pb.get("renewablePercentage")
        out["libre_fosil_pct"] = pb.get("fossilFreePercentage")
    except Exception as e:  # el desglose es opcional
        out["aviso_desglose"] = str(e)[:200]
    if out["intensidad"] is None:
        raise ValueError("Electricity Maps no devolvió intensidad de carbono")
    return out


# ---------- OpenSky ----------
MEXICO = {"lamin": 14.5, "lomin": -118.5, "lamax": 32.8, "lomax": -86.7}


def opensky_token(cid, secreto):
    if not (cid and secreto):
        return None
    data = urllib.parse.urlencode({
        "grant_type": "client_credentials", "client_id": cid, "client_secret": secreto,
    }).encode()
    r = pedir_json(
        "https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token",
        {"Content-Type": "application/x-www-form-urlencoded"}, data)
    return r.get("access_token")


def muestra_aviones(estados, n=2500):
    """Muestra pareja de aviones en el aire: [lon, lat, rumbo, velocidad m/s]."""
    vivos = [e for e in (estados or []) if len(e) > 10 and not e[8]
             and e[5] is not None and e[6] is not None and e[10] is not None and e[9]]
    paso = max(1, len(vivos) / n)
    out, i = [], 0.0
    while int(i) < len(vivos) and len(out) < n:
        e = vivos[int(i)]
        out.append([round(e[5], 2), round(e[6], 2), round(e[10]), round(e[9])])
        i += paso
    return out


def en_el_aire(estados):
    # índice 8 = on_ground en la respuesta de /states/all
    return sum(1 for s in (estados or []) if len(s) > 8 and not s[8])


def opensky(cid, secreto):
    tok = None
    try:
        tok = opensky_token(cid, secreto)
    except Exception:
        tok = None  # seguimos sin llave
    h = {"Authorization": f"Bearer {tok}"} if tok else {}
    base = "https://opensky-network.org/api/states/all"
    mx = pedir_json(f"{base}?{urllib.parse.urlencode(MEXICO)}", h)
    out = {"ok": True, "actualizado": ahora(), "con_llave": bool(tok),
           "mexico": en_el_aire(mx.get("states"))}
    try:
        mundo = pedir_json(base, h)
        out["mundo"] = en_el_aire(mundo.get("states"))
        out["muestra"] = muestra_aviones(mundo.get("states"))  # para el Monitor v2
        out["muestra_t"] = mundo.get("time")
    except Exception as e:  # el total mundial es opcional
        out["aviso_mundo"] = str(e)[:200]
    return out


# ---------- Wikipedia en español ----------
NO_ARTICULO = ("Especial:", "Wikipedia:", "Archivo:", "Ayuda:", "Categoría:", "Usuario:", "Plantilla:", "Portal:", "Anexo:")


def wikipedia(n=8):
    from datetime import timedelta
    ultimo_error = None
    for atras in (1, 2, 3):  # los datos de un día se publican al día siguiente
        d = datetime.now(timezone.utc) - timedelta(days=atras)
        url = f"https://wikimedia.org/api/rest_v1/metrics/pageviews/top/es.wikipedia.org/all-access/{d:%Y/%m/%d}"
        try:
            r = pedir_json(url)
        except Exception as e:
            ultimo_error = e
            continue
        arts = []
        for a in (r.get("items") or [{}])[0].get("articles", []):
            t = a.get("article", "")
            if t in ("Wikipedia:Portada", "-", "Main_Page") or t.startswith(NO_ARTICULO):
                continue
            arts.append({"titulo": t.replace("_", " "), "vistas": a.get("views", 0)})
            if len(arts) >= n:
                break
        if arts:
            return {"ok": True, "actualizado": ahora(), "dia": f"{d:%Y-%m-%d}", "articulos": arts}
    raise ValueError(f"Wikipedia sin datos: {ultimo_error}")


# ---------- GDELT ----------
def gdelt():
    import time
    q = urllib.parse.quote('("artificial intelligence" OR "inteligencia artificial")')
    base = f"https://api.gdeltproject.org/api/v2/doc/doc?query={q}&timespan=7d&format=json&mode="

    def por_dia(modo):
        for intento in range(4):  # GDELT responde 429 si la IP compartida ya consultó hace poco
            try:
                r = pedir_json(base + modo)
                break
            except urllib.error.HTTPError as e:
                if e.code != 429 or intento == 3:
                    raise
                time.sleep(12 * (intento + 1))
        datos = (r.get("timeline") or [{}])[0].get("data", [])
        dias = {}
        for p in datos:
            dias.setdefault(p["date"][:8], []).append(float(p["value"]))
        return [[k[:4] + "-" + k[4:6] + "-" + k[6:], round(sum(v) / len(v), 4)] for k, v in sorted(dias.items())]

    vol = por_dia("timelinevol")
    time.sleep(6)  # GDELT pide una consulta cada 5 segundos
    try:
        tono = por_dia("timelinetone")
    except Exception:
        tono = []
    if not vol:
        raise ValueError("GDELT no devolvió datos")
    return {"ok": True, "actualizado": ahora(), "volumen": vol, "tono": tono}


# ---------- Sismos (USGS) ----------
RUMBO = {"N": "N", "S": "S", "E": "E", "W": "O"}


def lugar_es(txt):
    m = re.match(r"(\d+) km ([NSEW]+) of (.+?), Mexico$", txt or "")
    if m:
        rumbo = "".join(RUMBO[c] for c in m.group(2))
        return f"a {m.group(1)} km al {rumbo} de {m.group(3)}"
    return (txt or "").replace(", Mexico", "").replace("offshore", "frente a").strip()


def sismos():
    r = pedir_json("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson")
    ev = []
    for f in r.get("features", []):
        p = f.get("properties", {})
        if "Mexico" not in (p.get("place") or ""):
            continue
        ev.append({"mag": p.get("mag"), "lugar": lugar_es(p.get("place")), "tiempo": p.get("time")})
    ahora_ms = datetime.now(timezone.utc).timestamp() * 1000
    dias = [0] * 7  # del más viejo (hace 6 días) a hoy, por bloques de 24 h
    for e in ev:
        k = int((ahora_ms - (e["tiempo"] or 0)) // 86_400_000)
        if 0 <= k < 7:
            dias[6 - k] += 1
    mayor = max(ev, key=lambda e: e["mag"] or 0) if ev else None
    # Monitor v2: coordenadas reales (México M2.5+ y mundo M4.5+, últimos 7 días)
    puntos = {}
    def poner(f, mx):
        p, g = f.get("properties", {}), (f.get("geometry") or {}).get("coordinates") or []
        if len(g) >= 2 and p.get("mag") is not None:
            puntos[f.get("id")] = [round(g[0], 2), round(g[1], 2), p["mag"], p.get("time"), 1 if mx else 0]
    for f in r.get("features", []):
        if "Mexico" in ((f.get("properties") or {}).get("place") or ""):
            poner(f, True)
    try:
        w = pedir_json("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson")
        for f in w.get("features", []):
            if f.get("id") not in puntos:
                poner(f, False)
    except Exception as e:
        print("[sismos] sin mundo M4.5+:", e, file=sys.stderr)
    return {"ok": True, "actualizado": ahora(), "total": len(ev), "ultimas_24h": dias[6],
            "por_dia": dias, "mayor": mayor, "puntos": sorted(puntos.values(), key=lambda x: x[3] or 0)}


# ---------- OpenAlex ----------
def openalex():
    anio = datetime.now(timezone.utc).year
    filtro = ",".join([
        "primary_topic.field.id:fields/14",  # Negocios, administración y contabilidad
        "title_and_abstract.search:artificial intelligence",
        f"publication_year:{anio - 4}-{anio}",
    ])
    q = {"filter": filtro, "group_by": "publication_year"}
    llave = os.environ.get("OPENALEX_API_KEY", "").strip()
    if llave:
        q["api_key"] = llave
    r = pedir_json("https://api.openalex.org/works?" + urllib.parse.urlencode(q))
    por_anio = sorted([[int(g["key"]), g["count"]] for g in r.get("group_by", []) if str(g.get("key", "")).isdigit()])
    if not por_anio:
        raise ValueError("OpenAlex no devolvió conteos")
    return {"ok": True, "actualizado": ahora(), "por_anio": por_anio}


# ---------- Banco de México ----------
def banxico(token):
    if not token:
        raise ValueError("falta el secreto BANXICO_TOKEN")
    from datetime import timedelta
    fin = datetime.now(timezone.utc)
    ini = fin - timedelta(days=45)
    url = (f"https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF43718/datos/"
           f"{ini:%Y-%m-%d}/{fin:%Y-%m-%d}")
    r = pedir_json(url, {"Bmx-Token": token, "Accept": "application/json"})
    serie = []
    for d in r["bmx"]["series"][0].get("datos", []):
        try:
            dd, mm, aa = d["fecha"].split("/")
            serie.append([f"{aa}-{mm}-{dd}", float(d["dato"].replace(",", ""))])
        except (ValueError, KeyError):
            continue
    if not serie:
        raise ValueError("Banxico no devolvió el tipo de cambio")
    return {"ok": True, "actualizado": ahora(), "serie": serie, "ultimo": serie[-1][1], "fecha": serie[-1][0]}


# ---------- Metaculus ----------
def _escala(x, sc):
    """Convierte la posición interna (0 a 1) de Metaculus al valor real de la pregunta."""
    lo, hi, z = sc["range_min"], sc["range_max"], sc.get("zero_point")
    if z is None:
        return lo + (hi - lo) * x
    r = (hi - z) / (lo - z)
    return lo + (hi - lo) * (r ** x - 1) / (r - 1)


def _ultimo(q):
    ag = (q.get("aggregations") or {}).get("recency_weighted") or {}
    return ag.get("latest") or {}


def metaculus(token):
    if not token:
        raise ValueError("falta el secreto METACULUS_TOKEN")
    h = {"Authorization": f"Token {token}"}
    base = "https://www.metaculus.com/api/posts/{}/?with_cp=true"
    out = {"ok": True, "actualizado": ahora()}
    q = pedir_json(base.format(3479), h)["question"]
    lt = _ultimo(q)
    if lt.get("centers"):
        fecha = lambda x: datetime.fromtimestamp(_escala(x, q["scaling"]), timezone.utc).strftime("%Y-%m-%d")
        out["agi"] = {"mediana": fecha(lt["centers"][0]), "q1": fecha(lt["interval_lower_bounds"][0]),
                      "q3": fecha(lt["interval_upper_bounds"][0]), "pronosticadores": lt.get("forecaster_count")}
    anio = datetime.now(timezone.utc).year + 1
    post = pedir_json(base.format(24021), h)
    for sq in (post.get("group_of_questions") or {}).get("questions", []):
        if str(sq.get("label")) == str(anio):
            lt = _ultimo(sq)
            if lt.get("centers"):
                out["recesion"] = {"anio": anio, "prob": lt["centers"][0], "pronosticadores": lt.get("forecaster_count")}
    if "agi" not in out and "recesion" not in out:
        raise ValueError("Metaculus no devolvió pronósticos (¿llave sin acceso?)")
    return out


# ---------- Polymarket ----------
def _polymarket_buscar(texto, patron):
    r = pedir_json("https://gamma-api.polymarket.com/public-search?" + urllib.parse.urlencode(
        {"q": texto, "limit_per_type": 10, "events_status": "active"}))
    for e in r.get("events", []):
        for m in e.get("markets", []):
            if m.get("closed") or not re.fullmatch(patron, (m.get("question") or "").strip(), re.I):
                continue
            precios = json.loads(m.get("outcomePrices") or "[]")
            if precios:
                return {"prob": float(precios[0]), "pregunta": m.get("question"), "slug": m.get("slug")}
    return None


def polymarket():
    anio = datetime.now(timezone.utc).year
    out = {"ok": True, "actualizado": ahora()}
    rec = _polymarket_buscar(f"US recession by end of {anio + 1}", rf"US recession by end of {anio + 1}\??")
    if rec:
        out["recesion"] = dict(rec, anio=anio + 1)
    agi = _polymarket_buscar("OpenAI announces AGI", rf"OpenAI announces it has achieved AGI before {anio + 2}\??")
    if agi:
        out["agi"] = dict(agi, anio=anio + 2)
    if len(out) == 2:
        raise ValueError("Polymarket: no encontré los mercados")
    return out


# ---------- armado ----------
def leer_previo(url):
    if not url:
        return {}
    try:
        return pedir_json(url + ("&" if "?" in url else "?") + "t=" + str(int(datetime.now().timestamp())))
    except Exception:
        return {}


def con_historia(nuevo, previo, campo, clave_hist):
    """Agrega el valor nuevo a la serie horaria guardada en data.json."""
    serie = list((previo or {}).get(clave_hist) or [])
    if nuevo.get(campo) is not None:
        serie.append([nuevo["actualizado"], nuevo[campo]])
    nuevo[clave_hist] = serie[-HIST_MAX:]
    return nuevo


def correr(nombre, fn, previo):
    try:
        return fn()
    except Exception as e:
        msg = e.read().decode("utf-8", "replace")[:200] if isinstance(e, urllib.error.HTTPError) else ""
        error = f"{type(e).__name__}: {e} {msg}".strip()[:300]
        print(f"[{nombre}] falló: {error}", file=sys.stderr)
        viejo = dict(previo.get(nombre) or {})
        viejo["ok"] = False
        viejo["error"] = error
        viejo["intento"] = ahora()
        return viejo


def diario(nombre, fn, previo, horas=20, requiere=None):
    """Fuentes anuales o mensuales: se consultan como máximo una vez cada `horas`."""
    viejo = previo.get(nombre) or {}
    try:
        t = datetime.fromisoformat(str(viejo.get("actualizado", "")).replace("Z", "+00:00"))
        if viejo.get("ok") and not viejo.get("parcial") and (not requiere or requiere in viejo) and (datetime.now(timezone.utc) - t).total_seconds() < horas * 3600:
            return viejo
    except ValueError:
        pass
    return correr(nombre, fn, previo)


def main():
    salida = sys.argv[1] if len(sys.argv) > 1 else "data.json"
    previo = leer_previo(os.environ.get("PREV_URL", "").strip())
    zona = os.environ.get("ELECTRICITYMAPS_ZONE", "").strip() or "MX"

    datos = {
        "generado": ahora(),
        "trends": correr("trends", lambda: google_trends("MX"), previo),
        "electricity": correr("electricity", lambda: electricity_maps(
            zona, os.environ.get("ELECTRICITYMAPS_TOKEN", "").strip()), previo),
        "opensky": correr("opensky", lambda: con_historia(
            opensky(os.environ.get("OPENSKY_CLIENT_ID", "").strip(),
                    os.environ.get("OPENSKY_CLIENT_SECRET", "").strip()),
            previo.get("opensky"), "mexico", "historia"), previo),
        "wikipedia": correr("wikipedia", wikipedia, previo),
        "gdelt": correr("gdelt", gdelt, previo),
        "sismos": correr("sismos", sismos, previo),
        "openalex": correr("openalex", openalex, previo),
        "metaculus": correr("metaculus", lambda: metaculus(os.environ.get("METACULUS_TOKEN", "").strip()), previo),
        "polymarket": correr("polymarket", polymarket, previo),
        "banxico": correr("banxico", lambda: banxico(os.environ.get("BANXICO_TOKEN", "").strip()), previo),
    }
    # Monitor v2: fuentes de las escenas (todas con dato real)
    import datos_v2 as v2
    bx = os.environ.get("BANXICO_TOKEN", "").strip()
    oak = os.environ.get("OPENALEX_API_KEY", "").strip()
    datos.update({
        "acnur": diario("acnur", lambda: v2.acnur(pedir_json), previo),
        "migrantes": diario("migrantes", lambda: v2.banco_mundial(pedir_json, "SM.POP.TOTL"), previo, requiere="anio"),
        "turistas": diario("turistas", lambda: v2.banco_mundial(pedir_json, "ST.INT.ARVL"), previo, requiere="anio"),
        "remesas": diario("remesas", lambda: v2.remesas(pedir_json, bx), previo),
        "co2": diario("co2", lambda: v2.co2(pedir), previo),
        "gistemp": diario("gistemp", lambda: v2.gistemp(pedir), previo),
        "gistemp_malla": diario("gistemp_malla", lambda: v2.gistemp_malla(pedir), previo),
        "wiki_idiomas": diario("wiki_idiomas", lambda: v2.wiki_idiomas(pedir_json), previo, horas=3, requiere="parcial"),
        "trends_paises": correr("trends_paises", lambda: v2.trends_paises(pedir), previo),
        "openalex_subcampos": diario("openalex_subcampos", lambda: v2.openalex_subcampos(pedir_json, oak), previo),
    })
    # Si OpenSky falló, conserva su serie vieja tal cual.
    with open(salida, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, indent=1)
    estados = {k: v.get("ok") for k, v in datos.items() if isinstance(v, dict)}
    print("Listo:", json.dumps(estados))
    t, e, o = datos["trends"], datos["electricity"], datos["opensky"]
    print("Trends:", ", ".join(f'{x["tema"]} ({x["trafico"]})' for x in (t.get("temas") or [])[:5]))
    print("Electricity Maps:", e.get("zona"), e.get("intensidad"), "gCO2eq/kWh;", len(e.get("historia") or []), "horas;", "renovable", e.get("renovable_pct"))
    w, g, q, oa, bx = (datos[k] for k in ("wikipedia", "gdelt", "sismos", "openalex", "banxico"))
    print("Wikipedia:", w.get("dia"), ", ".join(f'{x["titulo"]} ({x["vistas"]})' for x in (w.get("articulos") or [])[:5]))
    print("GDELT volumen:", (g.get("volumen") or [])[-3:], "tono:", (g.get("tono") or [])[-2:])
    print("Sismos:", q.get("total"), "en 7 días;", q.get("ultimas_24h"), "en 24 h; mayor", q.get("mayor"))
    print("OpenAlex:", oa.get("por_anio"))
    print("Banxico FIX:", bx.get("fecha"), bx.get("ultimo"), len(bx.get("serie") or []), "días")
    print("Metaculus:", datos["metaculus"].get("agi"), datos["metaculus"].get("recesion"), datos["metaculus"].get("error", ""))
    print("Polymarket:", datos["polymarket"].get("agi"), datos["polymarket"].get("recesion"))
    for k in ("acnur", "migrantes", "turistas", "remesas", "co2", "gistemp", "gistemp_malla", "wiki_idiomas", "trends_paises", "openalex_subcampos"):
        x = datos[k]
        print(f"v2 {k}:", "OK" if x.get("ok") else "FALLÓ " + str(x.get("error")), json.dumps(
            {kk: vv for kk, vv in x.items() if kk not in ("flujos", "internos", "anual", "historia", "meses", "decimas")}, ensure_ascii=False)[:600])
    print("v2 aviones en muestra:", len(o.get("muestra") or []), "· sismos con coordenadas:", len(q.get("puntos") or []))
    print("OpenSky: México", o.get("mexico"), "· mundo", o.get("mundo"), "· con llave", o.get("con_llave"), "·", len(o.get("historia") or []), "puntos")


if __name__ == "__main__":
    main()

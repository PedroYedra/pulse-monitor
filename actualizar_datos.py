#!/usr/bin/env python3
"""Junta los datos en vivo del Monitor de Tec World Pulse y escribe data.json.

Lo corre GitHub Actions cada hora. Solo usa la biblioteca estándar de Python.

Fuentes:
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

UA = "TecWorldPulseMonitor/1.0 (uso no comercial)"
HIST_MAX = 24  # puntos horarios que se guardan para las gráficas


def ahora():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def pedir(url, headers=None, data=None, timeout=40):
    h = {"User-Agent": UA}
    h.update(headers or {})
    req = urllib.request.Request(url, headers=h, data=data)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def pedir_json(url, headers=None, data=None):
    return json.loads(pedir(url, headers, data).decode("utf-8"))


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
    except Exception as e:  # el total mundial es opcional
        out["aviso_mundo"] = str(e)[:200]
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
    }
    # Si OpenSky falló, conserva su serie vieja tal cual.
    with open(salida, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, indent=1)
    estados = {k: v.get("ok") for k, v in datos.items() if isinstance(v, dict)}
    print("Listo:", json.dumps(estados))
    t, e, o = datos["trends"], datos["electricity"], datos["opensky"]
    print("Trends:", ", ".join(f'{x["tema"]} ({x["trafico"]})' for x in (t.get("temas") or [])[:5]))
    print("Electricity Maps:", e.get("zona"), e.get("intensidad"), "gCO2eq/kWh;", len(e.get("historia") or []), "horas;", "renovable", e.get("renovable_pct"))
    print("OpenSky: México", o.get("mexico"), "· mundo", o.get("mundo"), "· con llave", o.get("con_llave"), "·", len(o.get("historia") or []), "puntos")


if __name__ == "__main__":
    main()

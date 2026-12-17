#!/usr/bin/env python3
"""Empaqueta el Monitor: mete el logo y los íconos dentro del HTML.

Uso: python build.py [salida.html]   (por omisión _site/index.html)
"""
import base64
import pathlib
import sys

AQUI = pathlib.Path(__file__).resolve().parent


def b64(ruta):
    return "data:image/png;base64," + base64.b64encode(ruta.read_bytes()).decode()


def main():
    salida = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / "_site" / "index.html"
    html = (AQUI / "monitor.src.html").read_text(encoding="utf-8")
    html = html.replace("{{LOGO}}", b64(AQUI / "assets" / "tec-logo-calado.png"))
    for k in ("cur", "neg", "con", "mov", "pla", "inv"):
        html = html.replace("{{ICON_%s}}" % k, b64(AQUI / "assets" / "icons" / f"{k}.png"))
    assert "{{" not in html, "quedó un marcador sin reemplazar"
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(html, encoding="utf-8")
    for extra in ("mundo.mp4", "mundo-poster.jpg"):  # video del mundo, junto a la página
        (salida.parent / extra).write_bytes((AQUI / "assets" / extra).read_bytes())
    # Versión 2 (diseño con escenas): se copia tal cual a /v2/, junto a la versión actual
    import shutil
    v2 = AQUI / "v2"
    if v2.is_dir():
        shutil.copytree(v2, salida.parent / "v2", dirs_exist_ok=True)
    print("Escrito", salida)


if __name__ == "__main__":
    main()

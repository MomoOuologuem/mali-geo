"""Utiliser les données de mali-geo en Python (sans dépendance).
Use the mali-geo data from Python (no dependencies).

    python mali_geo.py                # lit ../../data/mali-admin.json
    python mali_geo.py --online       # télécharge le fichier depuis GitHub
"""

import json
import sys
import unicodedata
from pathlib import Path
from urllib.request import urlopen

DATA_URL = "https://raw.githubusercontent.com/MomoOuologuem/mali-geo/main/data/mali-admin.json"
LOCAL_FILE = Path(__file__).resolve().parents[2] / "data" / "mali-admin.json"


def load(online: bool = False) -> dict:
    if online:
        with urlopen(DATA_URL) as response:
            return json.load(response)
    return json.loads(LOCAL_FILE.read_text(encoding="utf-8"))


def normalize(text: str) -> str:
    """Comme normalize() en TypeScript : "Ségou" -> "segou", "N'Tillit" -> "ntillit"."""
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if unicodedata.category(c) != "Mn").lower()
    text = text.replace("'", "").replace("’", "").replace("`", "")
    return " ".join("".join(c if c.isalnum() else " " for c in text).split())


def _matches(query: str, item: dict) -> bool:
    q = normalize(query)
    return any(normalize(n) == q for n in [item["name"], *item.get("aliases", [])])


def get_region(data: dict, code_or_name: str) -> dict | None:
    for r in data["regions"]:
        if r["code"] == code_or_name or _matches(code_or_name, r):
            return r
    return None


def get_cercles(data: dict, region: str) -> list[dict]:
    r = get_region(data, region)
    return r["cercles"] if r else []


def get_communes(data: dict, region: str, cercle: str | None = None) -> list[dict]:
    r = get_region(data, region)
    if not r:
        return []
    if cercle is None:
        return [*r.get("communes", []), *(c for ce in r["cercles"] for c in ce.get("communes", []))]
    for ce in r["cercles"]:
        if ce["code"] == cercle or _matches(cercle, ce):
            return ce.get("communes", [])
    return []


if __name__ == "__main__":
    data = load(online="--online" in sys.argv)
    print(len(data["regions"]), "régions (avec Bamako)")
    print(sum(len(r["cercles"]) for r in data["regions"]), "cercles")
    print("Ségou :", get_region(data, "segou")["code"])
    print("Cercles de Gao :", ", ".join(c["name"] for c in get_cercles(data, "Gao")))
    print("Communes de Bamako :", ", ".join(c["name"] for c in get_communes(data, "Bamako")))

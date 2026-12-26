"""Producir un índice público mínimo del canal, sin claves de YouTube."""
import datetime as dt
import json
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

CANAL = "UC7LbuVPc-cIc6lLT0dtv2FQ"
FUENTE = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CANAL
NS = {"a": "http://www.w3.org/2005/Atom", "y": "http://www.youtube.com/xml/schemas/2015"}


def leer(xml, ahora):
    if not xml or len(xml) > 2_000_000 or b"<!DOCTYPE" in xml.upper():
        raise ValueError("Respuesta no válida")
    feed = ET.fromstring(xml)
    if feed.findtext("a:author/a:uri", "", NS) != "https://www.youtube.com/channel/" + CANAL:
        raise ValueError("El canal no coincide")
    items = {}
    for e in feed.findall("a:entry", NS):
        video = e.findtext("y:videoId", "", NS)
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video) or e.findtext("y:channelId", "", NS) != CANAL:
            raise ValueError("Identidad de video no válida")
        url = e.find("a:link", NS).get("href")
        corto = url == "https://www.youtube.com/shorts/" + video
        if not corto and url != "https://www.youtube.com/watch?v=" + video:
            raise ValueError("Destino inesperado")
        fecha = dt.datetime.fromisoformat(e.findtext("a:published", "", NS)).astimezone(dt.timezone.utc)
        titulo = " ".join(e.findtext("a:title", "", NS).split())
        if fecha <= ahora and titulo and len(titulo) <= 240:
            items[video] = dict(id=video, titulo=titulo, corto=corto, fecha=fecha.isoformat())
    if len(items) < 4:
        raise ValueError("Feed vacío o parcial. Se conserva la última versión")
    return dict(canal=CANAL, videos=sorted(items.values(), key=lambda v: v["fecha"], reverse=True)[:15])


def obtener():
    for intento in range(3):
        try:
            req = urllib.request.Request(FUENTE, headers={"User-Agent": "AreaDeLucha/1.0 (+https://www.areadelucha.com/)"})
            with urllib.request.urlopen(req, timeout=15) as r:
                if r.status != 200 or r.url != FUENTE:
                    raise ValueError("La fuente cambió de dirección")
                return leer(r.read(2_000_001), dt.datetime.now(dt.timezone.utc))
        except (OSError, ET.ParseError, ValueError):
            if intento == 2:
                raise
            time.sleep(5 * (intento + 1))


if __name__ == "__main__":
    sys.stdout.buffer.write((json.dumps(obtener(), ensure_ascii=False, indent=2) + "\n").encode("utf-8"))

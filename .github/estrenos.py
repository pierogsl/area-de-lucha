"""Índice de publicaciones públicas de Área de Lucha. Solo se escribe JSON en stdout."""
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse as urls
import urllib.request
import xml.etree.ElementTree as ET

CANAL = "UC7LbuVPc-cIc6lLT0dtv2FQ"
FUENTE = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CANAL
NS = {"a": "http://www.w3.org/2005/Atom", "y": "http://www.youtube.com/xml/schemas/2015",
      "m": "http://search.yahoo.com/mrss/"}
UTC = dt.timezone.utc
ID = re.compile(r"[A-Za-z0-9_-]{11}")
ARCHIVO = Path(__file__).with_name("momentos.json")


def instante(t):
    fecha = dt.datetime.fromisoformat(t)
    if not fecha.tzinfo:
        raise ValueError("Falta zona horaria")
    return fecha.astimezone(UTC)


def huella(red, texto):
    if red == "instagram":
        texto = " ".join(unicodedata.normalize("NFC", texto).split())
    return hashlib.sha256((red + "\n" + texto).encode()).hexdigest()


def valido(par, largos):
    return (isinstance(par, (tuple, list)) and len(par) == 2 and isinstance(par[0], str)
            and ID.fullmatch(par[0]) and type(par[1]) is int and 0 <= par[1] < largos.get(par[0], 0))


def validar(c):
    if c.get("canal") != CANAL or not c.get("largos"):
        raise ValueError("Catálogo inesperado")
    for ident, segundos in c["largos"].items():
        if not ID.fullmatch(ident) or type(segundos) is not int or not 0 < segundos <= 86400:
            raise ValueError("Duración no válida")
    for red in ("shorts", "programados"):
        for clave, par in c[red].items():
            if not re.fullmatch("[a-f0-9]{64}", clave) or not valido(par[:2], c["largos"]):
                raise ValueError("Revisar la referencia de montaje")
            if red == "programados" and (len(par) != 3 or not 0 < len(par[2]) <= 140):
                raise ValueError("Falta nombre editorial")
    for clave, f in c["reels"].items():
        if not (ID.fullmatch(clave) and valido([f["largo"], f["segundo"]], c["largos"])
                and 0 < len(f["titulo"].strip()) <= 140 and instante(f["fecha"])):
            raise ValueError("Reel sin confirmar")
    return c


def segundos(valor):
    if re.fullmatch(r"\d{1,5}", valor):
        return int(valor)
    m = re.fullmatch(r"(?:(\d{1,2})h)?(?:(\d{1,4})m)?(?:(\d{1,5})s)?", valor)
    if valor and m:
        h, mm, s = (int(x or 0) for x in m.groups())
        if (not h or mm < 60) and (not (h or mm) or s < 60):
            return 3600*h + 60*mm + s
    return None


def explicito(texto):
    """Solo enlaces completos y únicos, nunca el título o un capítulo aproximado."""
    destinos, marcas = set(), set()
    for token in re.findall(r'https://[^\s<>"\x00-\x1f]+', texto):
        try:
            url = urls.urlsplit(token.rstrip(").,;!]}"))
            q = urls.parse_qs(url.query, keep_blank_values=True, max_num_fields=35)
        except ValueError:
            return False
        if url.netloc == "youtu.be" and "v" not in q:
            ident = url.path[1:]
        elif url.netloc in ("www.youtube.com", "youtube.com", "m.youtube.com") and url.path == "/watch":
            if len(q.get("v", [])) != 1:
                return False
            ident = q["v"][0]
        else:
            continue
        if not ID.fullmatch(ident):
            return False
        destinos.add(ident)
        t = q.get("t", []) + q.get("start", [])
        if not t:
            continue
        if len(t) != 1 or url.fragment or segundos(t[0]) is None:
            return False
        marcas.add((ident, segundos(t[0])))
    if len(marcas) > 1 or len(destinos) > 1:
        return False
    return next(iter(marcas), None)


def decidir(red, codigo, texto, c):
    referencia = (c["shorts"].get(huella(red, codigo)) if red == "youtube" else
                  c["programados"].get(huella(red, texto)))
    publicacion = explicito(texto)
    if publicacion is False or (referencia and publicacion and tuple(referencia[:2]) != publicacion):
        return None
    par = referencia[:2] if referencia else publicacion
    if not valido(par, c["largos"]) or codigo == par[0]:
        return None
    return par[0], par[1]


def leer(xml, ahora, c):
    if not xml or len(xml) > 2_000_000 or b"<!DOCTYPE" in xml.upper():
        raise ValueError("Respuesta no válida")
    feed = ET.fromstring(xml)
    if feed.findtext("a:author/a:uri", "", NS) != "https://www.youtube.com/channel/" + CANAL:
        raise ValueError("El canal no coincide")
    items, relaciones = {}, {}
    for e in feed.findall("a:entry", NS):
        video = e.findtext("y:videoId", "", NS)
        if not ID.fullmatch(video) or e.findtext("y:channelId", "", NS) != CANAL or video in items:
            raise ValueError("Identidad de video no válida")
        enlace = e.find("a:link", NS)
        url = enlace.get("href") if enlace is not None else None
        corto = url == "https://www.youtube.com/shorts/" + video
        if not corto and url != "https://www.youtube.com/watch?v=" + video:
            raise ValueError("Destino inesperado")
        fecha = instante(e.findtext("a:published", "", NS))
        titulo = " ".join(e.findtext("a:title", "", NS).split())
        if fecha <= ahora and titulo and len(titulo) <= 240:
            items[video] = dict(id=video, titulo=titulo, corto=corto, fecha=fecha.isoformat())
            if corto:
                texto = e.findtext("m:group/m:description", "", NS)
                par = decidir("youtube", video, texto, c)
                if par:
                    relaciones[video] = dict(red="youtube", id=video, titulo=titulo[:140],
                                             fecha=fecha.isoformat(), largo=par[0], segundo=par[1])
    if len(items) < 4:
        raise ValueError("Feed incompleto. Se conserva la última versión")
    return sorted(items.values(), key=lambda v: v["fecha"], reverse=True)[:15], relaciones


def obtener(ahora, c):
    for intento in range(3):
        try:
            req = urllib.request.Request(FUENTE, headers={"User-Agent": "AreaDeLucha/1.0 (+https://www.areadelucha.com/)"})
            with urllib.request.urlopen(req, timeout=15) as r:
                if r.status != 200 or r.url != FUENTE:
                    raise ValueError("La fuente cambió de dirección")
                return leer(r.read(2_000_001), ahora, c)
        except (OSError, ET.ParseError, ValueError):
            if intento == 2:
                raise
            time.sleep(5 * (intento + 1))


class SinRedireccion(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def meta(ruta, campos, token, facebook, **extras):
    host = "graph.facebook.com" if facebook else "graph.instagram.com"
    endpoint = "https://" + host + "/v27.0/" + ruta + "?" + urls.urlencode(dict(fields=campos, **extras))
    req = urllib.request.Request(endpoint, headers={"Authorization": "Bearer " + token})
    with urllib.request.build_opener(SinRedireccion).open(req, timeout=12) as r:
        if r.status != 200 or r.url != endpoint:
            raise ValueError("Respuesta inesperada")
        respuesta = json.loads(r.read(2_000_000))
        if "error" in respuesta:
            raise ValueError("Meta no confirmó la consulta")
        return respuesta


def leer_instagram(c, ahora, token, cuenta):
    # El acceso de Facebook Login está restringido a la cuenta profesional indicada.
    fb = bool(cuenta)
    if fb and not re.fullmatch(r"[0-9]{5,30}", cuenta):
        raise ValueError("ID inválido")
    perfil = meta(cuenta or "me", "id,username" if fb else "user_id,username", token, fb)
    if "data" in perfil:
        if not isinstance(perfil["data"], list) or len(perfil["data"]) != 1:
            raise ValueError("Cuenta ambigua")
        perfil = perfil["data"][0]
    ident_cuenta = str(perfil.get("id" if fb else "user_id", ""))
    if (perfil.get("username") != "areadelucha" or not re.fullmatch(r"[0-9]{5,30}", ident_cuenta)
            or fb and ident_cuenta != cuenta):
        raise ValueError("Otra cuenta")
    base = "id,username,permalink,timestamp,media_type"
    campos = base + ",caption,is_shared_to_feed" + (",media_product_type" if fb else "")
    filas = []
    try:
        datos = meta(ident_cuenta + "/media", campos, token, fb, limit=100)
    except urllib.error.HTTPError as e:
        if fb or e.code != 400:
            raise
        # Algunas modalidades de Instagram Login no exponen el pie de foto.
        datos = meta(ident_cuenta + "/media", base, token, fb, limit=100)
        print("::warning::Meta no expone la descripción. Continuar con las constancias editoriales.", file=sys.stderr)
        return None
    if not isinstance(datos.get("data"), list):
        raise ValueError("Sin lista de medios")
    pendientes = 0
    for item in datos["data"]:
        if item.get("username") != "areadelucha" or item.get("media_type") != "VIDEO":
            continue
        enlace = re.fullmatch(r"https://(?:www\.)?instagram\.com/(?:areadelucha/)?reel/([A-Za-z0-9_-]{11})/?", item.get("permalink", ""))
        if not enlace or item.get("media_product_type", "REELS") != "REELS":
            continue
        ident = enlace[1]
        if ident in c["reels"]:
            continue
        fecha = instante(item["timestamp"])
        texto = item.get("caption") or ""
        if fecha > ahora or fecha < instante(c["desde"]):
            continue
        ref = c["programados"].get(huella("instagram", texto))
        par = decidir("instagram", ident, texto, c)
        # Las pruebas y las publicaciones sin distribución confirmada quedan fuera.
        if not par or item.get("is_shared_to_feed") is not True or item.get("trial_params"):
            pendientes += 1
            continue
        titulo = ref[2] if ref else "Reel de Área de Lucha · " + fecha.astimezone(dt.timezone(dt.timedelta(hours=-3))).strftime("%d/%m/%Y")
        filas.append(dict(red="instagram", id=ident, largo=par[0], segundo=par[1],
                          fecha=fecha.isoformat(), titulo=titulo))
    if datos["data"] and not any("caption" in item for item in datos["data"]):
        print("::warning::Sin descripciones disponibles. Se mantienen los Reels anteriores.", file=sys.stderr)
        return None
    print("Instagram · verificados", len(filas), "a revisar", pendientes, file=sys.stderr)
    return filas


def combinar(videos, youtube, instagram, previo, c, ahora):
    vigentes = {v["id"] for v in videos}
    cortos = {v["id"] for v in videos if v["corto"]}
    tabla = {}
    if previo.get("canal") == CANAL:
        for f in previo.get("momentos", []):
            red = f["red"]
            if red not in ("instagram", "youtube") or not ID.fullmatch(f["id"]):
                continue
            if red == "youtube" and (f["id"] in vigentes or instante(f["fecha"]) >= instante(videos[-1]["fecha"])):
                continue
            if red == "instagram" and instagram is not None and instante(f["fecha"]) >= instante(c["desde"]):
                continue
            tabla[(red, f["id"])] = {k:f[k] for k in ("red","id","fecha","titulo","largo","segundo")}
    for f in [*youtube.values(), *(instagram or [])]:
        tabla[(f["red"], f["id"])] = f
    for codigo, info in c["reels"].items():
        tabla[("instagram", codigo)] = dict(red="instagram", id=codigo, fecha=instante(info["fecha"]).isoformat(),
            titulo=info["titulo"], largo=info["largo"], segundo=info["segundo"])
    no_usar = set(c.get("retirados", []))
    salida = [f for f in tabla.values() if valido((f["largo"], f["segundo"]), c["largos"])
              and f["largo"] not in cortos and f["id"] not in no_usar and f["largo"] not in no_usar
              and instante(f["fecha"]) <= ahora and f["titulo"].strip() and len(f["titulo"]) <= 140]
    salida.sort(key=lambda f: (f["fecha"], f["red"], f["id"]), reverse=True)
    return dict(canal=CANAL, videos=videos, momentos=salida[:250])


def main():
    ahora = dt.datetime.now(UTC)
    c = validar(json.loads(ARCHIVO.read_text(encoding="utf-8")))
    previo = json.loads(Path(sys.argv[1]).read_bytes()) if len(sys.argv) == 2 else {}
    if previo and previo.get("canal") != CANAL:
        raise ValueError("Índice previo ajeno")
    videos, youtube = obtener(ahora, c)
    print("Shorts cotejados", len(youtube), "en revisión",
          sum(v["corto"] and v["id"] not in youtube for v in videos), file=sys.stderr)
    token = os.environ.get("ADL_IG_TOKEN")
    filas = None
    if token:
        try:
            filas = leer_instagram(c, ahora, token, os.environ.get("ADL_IG_ID"))
        except Exception:
            print("::warning::Meta no confirmó la lectura de Área de Lucha. Se conserva el último índice.", file=sys.stderr)
    else:
        print("Instagram · listado editorial sin conexión directa a Meta.", file=sys.stderr)
    out = combinar(videos, youtube, filas, previo, c, ahora)
    payload = (json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
    if len(payload) > 128000:
        raise ValueError("El índice supera el tamaño admisible")
    sys.stdout.buffer.write(payload)


if __name__ == "__main__":
    main()

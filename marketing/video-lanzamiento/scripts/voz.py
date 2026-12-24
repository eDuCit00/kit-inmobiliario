"""Genera la voz en off y los tiempos por palabra.

Uso: uv run --with edge-tts python scripts/voz.py [dalia|jorge]
Escribe public/voz/<voz>/<escena>.wav y src/data/voz-<voz>.json (segundos relativos a cada frase).
"""
import asyncio
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import edge_tts

RAIZ = Path(__file__).resolve().parent.parent
VOCES = {"dalia": "es-MX-DaliaNeural", "jorge": "es-MX-JorgeNeural"}
# (escena, texto, ritmo, tono)
GUION = [
    ("gancho", "¿Sigues mandando quince fotos sueltas por WhatsApp?", "+14%", "+4Hz"),
    ("visto", "Tu cliente ve tres, se pierde... y te deja en visto.", "+12%", "+0Hz"),
    ("canva", "Y tú, peleando con Canva a medianoche.", "+12%", "+0Hz"),
    ("datos", "¿Y el precio? Ni idea.", "+10%", "+2Hz"),
    ("sube", "Mejor haz esto: sube seis fotos a Vitri.", "+10%", "+2Hz"),
    ("ficha", "En treinta segundos tienes una ficha web así de elegante.", "+12%", "+2Hz"),
    ("whatsapp", "Con tu botón de WhatsApp, para que te escriban directo.", "+14%", "+0Hz"),
    ("ia", "La IA te escribe los textos.", "+10%", "+2Hz"),
    ("flyers", "Y descargas tus flyers, listos para publicar.", "+12%", "+0Hz"),
    ("cierre", "Pruébalo gratis con tu próxima propiedad. Link en el perfil.", "+8%", "+4Hz"),
]


async def frase(voz: str, escena: str, texto: str, ritmo: str, tono: str, tmp: Path) -> dict:
    audio, palabras = bytearray(), []
    com = edge_tts.Communicate(texto, VOCES[voz], rate=ritmo, pitch=tono, boundary="WordBoundary")
    async for parte in com.stream():
        if parte["type"] == "audio":
            audio += parte["data"]
        elif parte["type"] == "WordBoundary":
            ini = parte["offset"] / 1e7
            palabras.append([parte["text"], ini, ini + parte["duration"] / 1e7])
    crudo = tmp / f"{escena}.mp3"
    crudo.write_bytes(audio)
    # El servicio devuelve las palabras sin puntuación: se recupera del guion para los subtítulos.
    con_signos = texto.replace("...", "…").split()
    assert len(con_signos) == len(palabras), escena
    for p, signo in zip(palabras, con_signos):
        p[0] = signo
    # Recorta el silencio que añade el servicio al principio y al final.
    ini = max(0.0, palabras[0][1] - 0.04)
    dur = palabras[-1][2] + 0.18 - ini
    salida = RAIZ / "public" / "voz" / voz / f"{escena}.wav"
    salida.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(crudo), "-ss", f"{ini:.3f}", "-t", f"{dur:.3f}",
         "-af", f"highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,afade=t=out:st={dur - 0.06:.3f}:d=0.06",
         "-ar", "48000", "-ac", "1", str(salida)], check=True)
    return {"escena": escena, "duracion": round(dur, 3),
            "palabras": [{"texto": t, "ini": round(a - ini, 3), "fin": round(b - ini, 3)} for t, a, b in palabras]}


async def main() -> None:
    voz = sys.argv[1] if len(sys.argv) > 1 else "dalia"
    with tempfile.TemporaryDirectory() as t:
        datos = await asyncio.gather(*(frase(voz, *g, Path(t)) for g in GUION))
    (RAIZ / "src" / "data" / f"voz-{voz}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=2), "utf-8")
    for d in datos:
        print(voz, d["escena"], d["duracion"], " ".join(p["texto"] for p in d["palabras"]))
    print(voz, "total", round(sum(d["duracion"] for d in datos), 2))


asyncio.run(main())

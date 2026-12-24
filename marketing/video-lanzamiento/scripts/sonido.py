"""Sintetiza música y efectos propios (sin muestras de terceros).

Uso: uv run --with numpy python scripts/sonido.py
La música cambia de tensa a cálida justo cuando empieza la escena "sube" de cada voz.
"""
import json
import wave
from pathlib import Path

import numpy as np

SR = 48000
RAIZ = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(d * SR)) / SR


def guardar(ruta, x, pico):
    x = x / (np.abs(x).max() + 1e-9) * pico
    ruta.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(1 if x.ndim == 1 else 2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def filtro(x, bajo=None, alto=None):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    h = np.ones_like(f)
    if alto:
        h /= 1 + (f / alto) ** 4
    if bajo:
        h *= 1 - 1 / (1 + (f / bajo) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * h, len(x))


def ruido(d):
    return rng.standard_normal(int(d * SR))


def poner(pista, x, seg, g=1.0):
    i = int(seg * SR)
    if 0 <= i < len(pista):
        n = min(len(x), len(pista) - i)
        pista[i:i + n] += x[:n] * g


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


def bombo():
    a = t(0.28)
    return np.sin(2 * np.pi * (48 * a + 7 * (1 - np.exp(-a * 32)))) * np.exp(-a * 13)


def palma():
    a = t(0.18)
    return filtro(ruido(0.18), 900, 5000) * np.exp(-a * 26)


def platillo():
    a = t(0.06)
    return filtro(ruido(0.06), 6500) * np.exp(-a * 75)


def tecla(n, d=1.1):
    a, f = t(d), midi(n)
    x = np.sin(2 * np.pi * f * a + 1.1 * np.exp(-a * 7) * np.sin(4 * np.pi * f * a))
    return x * np.exp(-a * 3.4) * np.minimum(1, a / 0.004)


def bajo(n, d):
    a, f = t(d), midi(n)
    x = np.sin(2 * np.pi * f * a) + 0.35 * np.sin(4 * np.pi * f * a)
    return x * np.minimum(1, a / 0.006) * np.minimum(1, (d - a) / 0.04)


def musica(giro, total):
    pista = np.zeros(int(total * SR))
    # Problema: pulso grave y reloj, con cuadrícula que termina exactamente en el giro.
    paso = giro / round(giro / 0.25)
    for i in range(round(giro / paso)):
        s = i * paso
        if s > giro - 0.38:
            break
        poner(pista, bajo(33 if (i // 16) % 2 == 0 else 34, paso * 0.8), s, 0.42)
        poner(pista, platillo(), s, 0.5 if i % 2 else 0.25)
        if i % 4 == 0:
            poner(pista, bombo(), s, 0.8)
    a = t(giro - 0.35)
    poner(pista, (np.sin(2 * np.pi * midi(57) * a) + np.sin(2 * np.pi * midi(58) * a)) * (a / a[-1]) ** 2, 0, 0.13)
    # Solución: Fmaj7 - G - Em7 - Am7 a 112 bpm.
    n = 60 / 112
    acordes = [(41, [65, 69, 72, 76]), (43, [67, 71, 74, 79]), (40, [64, 67, 71, 74]), (45, [64, 69, 72, 79])]
    compas = 0
    while giro + compas * 4 * n < total:
        s0 = giro + compas * 4 * n
        raiz, notas = acordes[compas % 4]
        for golpe in (0, 1.5, 3):
            for nota in notas:
                poner(pista, tecla(nota), s0 + golpe * n, 0.17)
        for k, i in enumerate([0, 2, 1, 3, 2, 3, 1, 2]):
            poner(pista, tecla(notas[i] + 12, 0.5), s0 + k * n / 2, 0.10)
        for b in (0, 1.5, 2, 3.5):
            poner(pista, bajo(raiz, n * 0.45), s0 + b * n, 0.5)
        for b in range(4):
            poner(pista, bombo(), s0 + b * n, 0.75)
            poner(pista, platillo(), s0 + (b + 0.5) * n, 0.45)
        poner(pista, palma(), s0 + n, 0.5)
        poner(pista, palma(), s0 + 3 * n, 0.5)
        compas += 1
    cola = int(0.9 * SR)
    pista[-cola:] *= np.linspace(1, 0, cola)
    return np.tanh(pista * 0.9)


pausas = json.loads((RAIZ / "src/data/pausas.json").read_text("utf-8"))
for voz in ("dalia", "jorge"):
    frases = json.loads((RAIZ / f"src/data/voz-{voz}.json").read_text("utf-8"))
    s, giro = pausas["inicio"], 0.0
    for i, f in enumerate(frases):
        if f["escena"] == "sube":
            giro = s
        s += f["duracion"]
        if i == len(frases) - 1:
            s += pausas["final"]
        elif frases[i + 1]["escena"] == "sube":
            s += pausas["antesDeSolucion"]
        else:
            s += pausas["entreEscenas"]
    guardar(RAIZ / f"public/musica-{voz}.wav", musica(giro, s), 0.8)
    print(voz, "giro", round(giro, 2), "total", round(s, 2))

sfx = RAIZ / "public/sfx"
a = t(0.12)
guardar(sfx / "golpe.wav", np.sin(2 * np.pi * (95 * a + 5 * (1 - np.exp(-a * 60)))) * np.exp(-a * 34) + 0.25 * filtro(ruido(0.12), 1500, 7000) * np.exp(-a * 90), 0.8)
a = t(0.42)
barrido = sum(filtro(ruido(0.42), c, c * 2) * np.exp(-((a - p) / 0.07) ** 2) for c, p in ((500, .1), (1100, .17), (2200, .24), (3800, .3)))
guardar(sfx / "barrido.wav", barrido, 0.6)
a = t(0.05)
guardar(sfx / "clic.wav", filtro(ruido(0.05), 1800, 8000) * np.exp(-a * 160) + 0.5 * np.sin(2 * np.pi * 1700 * a) * np.exp(-a * 140), 0.6)
a = t(0.9)
guardar(sfx / "campana.wav", sum(g * np.sin(2 * np.pi * f * a) * np.exp(-a * k) for f, g, k in ((1318.5, 1, 6), (1975.5, .6, 8), (2637, .3, 11))) * np.minimum(1, a / 0.003), 0.55)
a = t(0.16)
guardar(sfx / "burbuja.wav", np.sin(2 * np.pi * (420 * a + 1900 * a ** 2)) * np.exp(-a * 22) * np.minimum(1, a / 0.004), 0.6)
teclas = np.zeros(int(1.5 * SR))
s = 0.0
while s < 1.42:
    a = t(0.03)
    poner(teclas, filtro(ruido(0.03), 1200, 6000) * np.exp(-a * 210), s, rng.uniform(.5, 1))
    s += rng.uniform(.045, .085)
guardar(sfx / "teclado.wav", teclas, 0.45)

#!/usr/bin/env python3
"""Pinta, queima e assenta todos os azulejos do jogo: cenas, bichos, ornatos, ícones e imagem de compartilhamento.

    python3 ferramentas/gerar_arte.py              # tudo
    python3 ferramentas/gerar_arte.py m03 cabeca   # só alguns

Precisa de Python com Pillow e numpy, e de Node com Playwright (o Chromium passa o desenho para PNG).
O resultado vai para img/arte/ (webp) e img/ (ícones e og.png) e fica no repositório: o CI não refaz as imagens.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI / "arte"))
from assentar import assentar, figura, ornamento  # noqa: E402
from bichos import FIGURAS  # noqa: E402
from cenas import CENAS, abertura  # noqa: E402
from objetos import OBJETOS  # noqa: E402
from ornato import ORNATOS, rodape_painel  # noqa: E402
from poses import POSES  # noqa: E402
from pincel import contorno, g, mancha, monte_retrato, recorte, svg  # noqa: E402

RAIZ = AQUI.parent
IMG = RAIZ / "img"
ARTE = IMG / "arte"
ESC = 2


def medalhao(nome):
    """Retrato de fala: um azulejo de 240 x 240 com o bicho inteiro ou a cabeça, sobre um chão pintado."""
    if nome in POSES:
        bicho = POSES[nome]()
    else:
        w, h, fn = FIGURAS[nome]
        k = {"centipede": 1, "caco": .84, "ouri": .8}[nome]
        bicho = g(fn(), (240 - w * k) / 2, 0 if nome == "centipede" else 226 - h * k, k)
    fundo = mancha([(7, 7), (233, 7), (233, 233), (7, 233)], .05, False)
    chao = monte_retrato()
    dentro = recorte([(8, 8), (232, 8), (232, 232), (8, 232)], chao + bicho, False)
    return fundo + dentro + contorno([(7, 7), (233, 7), (233, 233), (7, 233)], 5, .95, False) + contorno([(15, 15), (225, 15), (225, 225), (15, 225)], 1.8, .7, False)


def main():
    pedidos = set(sys.argv[1:])
    quer = lambda n: not pedidos or n in pedidos
    tarefas = {}  # nome: (largura, altura, desenho, tipo)
    tarefas["abertura"] = (1440, 648, abertura, "painel")
    for n, fn in CENAS.items():
        tarefas[n] = (1440, 576, lambda fn=fn: fn() + rodape_painel(), "painel")
    for n in ("segmento", "pata", "cauda", "cabeca", "caco", "ouri"):
        tarefas[n] = (*FIGURAS[n], "bicho")
    for n in ("centipede", "caco", "ouri", *POSES):
        tarefas[f"fala-{n}"] = (240, 240, lambda n=n: medalhao(n), "bicho")
    tarefas |= OBJETOS
    for n, (w, h, fn) in ORNATOS.items():
        tarefas[n] = (w, h, fn, {"parede": "parede", "parede-cena": "painel"}.get(n, "ornato"))
    tarefas = {n: v for n, v in tarefas.items() if quer(n)}
    ARTE.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for n, (w, h, fn, tipo) in tarefas.items():
            (tmp / f"{n}.svg").write_text(svg(w, h, fn(), tipo != "bicho"), encoding="utf-8")
        subprocess.run(["node", str(AQUI / "arte/render.js"), str(ESC), str(tmp)], check=True)
        for k, (n, (w, h, fn, tipo)) in enumerate(tarefas.items()):
            im = Image.open(tmp / f"{n}.png")
            semente = sum(map(ord, n))
            if tipo == "painel":
                out = assentar(im, 72, ESC, semente, lascas=0).resize((w * 3 // 2, h * 3 // 2), Image.LANCZOS)
            elif tipo == "parede":
                out = assentar(im, 72, ESC, semente, lascas=0, claro=True)
            elif tipo == "bicho":
                out = figura(im, ESC, semente)
            elif tipo == "ornato":
                out = ornamento(im, ESC, semente, vazado=n in ("placa", "prateleira", "elo", "elo-quebrado"))
                if n == "prateleira":  # a outra metade é o espelho desta: as pontas sempre casam
                    meia, out = out, Image.new("RGBA", (out.width * 2, out.height))
                    out.paste(meia, (0, 0)); out.paste(ImageOps.mirror(meia), (meia.width, 0))
                if n == "placa":  # a mesma placa em barro: o esmalte quebrou
                    a = np.asarray(out)[..., 3:].astype(float) / 255
                    Image.fromarray((np.array([250, 238, 230]) * (1 - a) + np.array([163, 71, 42]) * a).astype("uint8")).save(ARTE / "placa-barro.webp", quality=84)
            else:
                out = assentar(im, max(w, h), ESC, semente, rejunte=False, lascas=0)
            out.save(ARTE / f"{n}.webp", quality=84, method=6)
            print(n, out.size, (ARTE / f"{n}.webp").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()

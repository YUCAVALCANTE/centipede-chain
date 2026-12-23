"""Assenta os azulejos: recebe a pintura em tons de cinza (a carga de tinta) e devolve o painel pronto.

1. a tinta escorre um pouco e granula, e acumula na borda de cada aguada;
2. a carga vira azul-cobalto (esmalte, aguada, cobalto, azul-escuro);
3. o painel é cortado em peças: cada uma assentada com um desvio mínimo, um tom de esmalte e um brilho próprios;
4. algumas peças têm lasca na quina, onde aparece o barro.
"""
import numpy as np
from PIL import Image, ImageFilter

RAMPA = [(0.0, (247, 246, 240)), (.18, (206, 219, 238)), (.42, (118, 156, 212)), (.68, (45, 92, 176)), (.86, (24, 58, 134)), (1.0, (13, 34, 86))]
BARRO = (178, 98, 62)
REJUNTE = np.array([214, 209, 196], np.uint8)
REJUNTE_CLARO = np.array([232, 229, 220], np.uint8)  # na parede lisa, onde há texto por cima


def ruido(w, h, escala, r):
    a = r.integers(0, 256, (max(2, int(h / escala) + 2), max(2, int(w / escala) + 2)), dtype=np.uint8)
    return np.asarray(Image.fromarray(a).resize((w, h), Image.BICUBIC), dtype=np.float32) / 255 - .5


def rampa():
    xs = np.array([p[0] for p in RAMPA]) * 255
    return np.stack([np.interp(np.arange(256), xs, [p[1][c] for p in RAMPA]) for c in range(3)], 1).round().astype(np.uint8)


def pintar(img, esc=2, semente=1, tremor=1.0):
    """Tinta de verdade: devolve (RGB, alfa) a partir do desenho em cinza."""
    r = np.random.default_rng(semente)
    alfa = img.getchannel("A") if img.mode == "RGBA" else None
    base = Image.new("L", img.size, 255)
    base.paste(img.convert("L"), mask=alfa)
    w, h = img.size
    # a pincelada treme: desloca os pontos por um ruído lento
    dx = ruido(w, h, 26 * esc, r) * 3.2 * esc + ruido(w, h, 7 * esc, r) * 1.3 * esc
    dy = ruido(w, h, 26 * esc, r) * 3.2 * esc + ruido(w, h, 7 * esc, r) * 1.3 * esc
    yy, xx = np.mgrid[0:h, 0:w]
    ix = np.clip(xx + dx * tremor, 0, w - 1).astype(np.int32)
    iy = np.clip(yy + dy * tremor, 0, h - 1).astype(np.int32)
    b = np.asarray(base)[iy, ix]
    A = np.asarray(alfa)[iy, ix] if alfa is not None else None
    borr = np.asarray(Image.fromarray(b).filter(ImageFilter.GaussianBlur(5 * esc)), dtype=np.float32)
    d = 255 - b.astype(np.float32)
    borda = np.clip((255 - borr) - d, -60, 60)  # perto da beirada a tinta se junta
    gran = ruido(w, h, 42 * esc, r) * .34 + ruido(w, h, 11 * esc, r) * .22 + ruido(w, h, 2.2 * esc, r) * .16
    pinc = ruido(w, h, 3 * esc, r)[:, :] * .10
    d = d - borda * .34
    d = d * (1 + (gran + pinc) * np.clip(1.15 - d / 330, .25, 1))
    d = np.clip(d, 0, 255).astype(np.uint8)
    return rampa()[d], A


def assentar(img, lado, esc=2, semente=1, rejunte=True, lascas=.05, claro=False):
    """Painel de azulejos quadrados de `lado` (em unidades do desenho)."""
    rgb, _ = pintar(img, esc, semente)
    r = np.random.default_rng(semente + 7)
    L = lado * esc
    h, w = rgb.shape[:2]
    out = rgb.copy()
    # vidrado: um brilho por peça, igual para todas e com força diferente
    yy, xx = np.mgrid[0:L, 0:L].astype(np.float32) / L
    brilho = np.clip(1 - np.hypot(xx - .3, yy - .22) / .8, 0, 1) ** 2
    quina = np.clip((np.maximum(np.abs(xx - .5), np.abs(yy - .5)) - .44) / .06, 0, 1)
    for ty in range(0, h, L):
        for tx in range(0, w, L):
            ox, oy = r.integers(-1, 2, 2) * (esc // 2)
            y0, x0 = min(max(ty + oy, 0), max(0, h - L)), min(max(tx + ox, 0), max(0, w - L))
            p = rgb[y0:y0 + L, x0:x0 + L].astype(np.float32)
            ph, pw = p.shape[:2]
            tom = r.uniform(.965, 1.012)
            quente = r.uniform(-3, 2)
            p = p * tom + np.array([quente * .3, 0, quente]) + brilho[:ph, :pw, None] * r.uniform(3, 11) - quina[:ph, :pw, None] * 12
            if r.random() < lascas:
                cx, cy, raio = r.choice([0, 1]), r.choice([0, 1]), r.uniform(.05, .11)
                ang = np.arctan2(yy - cy, xx - cx)
                m = np.hypot(xx - cx, yy - cy) < raio * (1 + .3 * np.sin(ang * 7 + r.uniform(0, 6)))
                p[m[:ph, :pw]] = np.array(BARRO) + r.uniform(-10, 10)
            fy, fx = min(L, h - ty), min(L, w - tx)
            out[ty:ty + fy, tx:tx + fx] = np.clip(p, 0, 255).astype(np.uint8)[:fy, :fx]
    if rejunte:
        g = max(1, round(esc * .9))
        cor = REJUNTE_CLARO if claro else REJUNTE
        for y in range(0, h + 1, L):
            out[max(0, y - g):y + g] = cor
        for x in range(0, w + 1, L):
            out[:, max(0, x - g):x + g] = cor
    return Image.fromarray(out)


def ornamento(img, esc=2, semente=1, vazado=False):
    """Peça de moldura, que se repete lado a lado: sem tremor nas emendas. vazado = só a tinta, com o esmalte transparente."""
    rgb, _ = pintar(img, esc, semente, tremor=0)
    if not vazado:
        return Image.fromarray(rgb)
    a = np.clip((247 - rgb[..., 0].astype(np.float32)) / 160, 0, 1) * 255
    return Image.fromarray(np.dstack([rgb, a.astype(np.uint8)]), "RGBA")


def figura(img, esc=2, semente=1):
    """Bicho ou enfeite solto, com transparência, na mesma tinta (o rejunte passa por cima dele no jogo)."""
    rgb, a = pintar(img, esc, semente)
    return Image.fromarray(np.dstack([rgb, a]), "RGBA")

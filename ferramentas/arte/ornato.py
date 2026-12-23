"""Peças de parede e de interface pintadas à mão: azulejo liso, cercadura, friso, placa de resposta, vidrado dos botões."""
import math
from pincel import *  # noqa: F401,F403


def parede():
    """Quatro por quatro azulejos lisos: o fundo de todas as telas (só o esmalte, uma aguada quase invisível)."""
    r = random.Random(4)
    return "".join(mancha([(r.uniform(0, 280), r.uniform(0, 280)) for _ in range(4)], .04, op=.5) for _ in range(5))


def folha(x, y, a, t=1.0, d=.62):
    c, n = math.cos(a), math.sin(a)
    q = lambda u, v: (x + (u * c - v * n) * t, y + (u * n + v * c) * t)
    return mancha([q(0, 0), q(7, -5), q(17, 0), q(7, 5)], d) + traco([q(1, 0), q(15, 0)], 1.2 * t, .95)


def cercadura():
    """Moldura em nove partes (144 x 144, fatia de 48): cantoneira com palmeta e barra de folhas que se repete."""
    L = 144
    s = mancha([(0, 0), (L, 0), (L, L), (0, L)], .03, False)
    barra = ""
    # barra de cima, de 48 a 96; depois gira para os outros lados
    for k in range(-1, 4):  # sobra dos dois lados: o recorte faz a ponta direita casar com a esquerda
        x = 48 + k * 24
        barra += traco([(x, 24), (x + 6, 17), (x + 12, 24), (x + 18, 31), (x + 24, 24)], 2.6, .9, ponta=1)
        barra += folha(x + 6, 18, -2.2, .8) + folha(x + 8, 19, -.7, .8, .4) + folha(x + 18, 30, .9, .8) + folha(x + 16, 30, 2.4, .8, .4)
    barra = recorte([(48, 0), (96, 0), (96, 48), (48, 48)], barra, False)
    canto = mancha([(3, 3), (46, 3), (46, 46), (3, 46)], .8, False)
    for a in range(4):
        c, n = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2)
        canto += mancha([(24, 24), (24 + 9 * c - 6 * n, 24 + 9 * n + 6 * c), (24 + 16 * c, 24 + 16 * n), (24 + 9 * c + 6 * n, 24 + 9 * n - 6 * c)], .02)
        d = a * math.pi / 2 + math.pi / 4
        canto += mancha([(24 + 13 * math.cos(d) + 2.6 * math.cos(k * 1.57), 24 + 13 * math.sin(d) + 2.6 * math.sin(k * 1.57)) for k in range(4)], .1)
    canto += mancha([(21, 24), (24, 21), (27, 24), (24, 27)], .9)
    # os fios têm a mesma largura nos quatro lados, para o canto fechar igual em toda volta
    fio = lambda m, w, d, a, b: mancha([(a, m - w / 2), (b, m - w / 2), (b, m + w / 2), (a, m + w / 2)], d, False)
    for a in range(4):
        lado = barra + fio(9, 1.6, .7, 46, 98) + fio(39, 1.6, .7, 46, 98)
        s += f'<g transform="rotate({a * 90} 72 72)">{lado}</g>'
    for a in range(4):
        s += f'<g transform="rotate({a * 90} 72 72)">{canto + fio(3.4, 4.2, .95, 1.3, L - 1.3) + fio(44.5, 3.4, .95, 43, L - 43)}</g>'
    return s + mancha([(47, 47), (97, 47), (97, 97), (47, 97)], 0, False)


def placa(d=.8, dentro=0.0, seed=1):
    """Placa de resposta (nove partes, 96 x 96, fatia de 16): dois traços de pincel em volta do esmalte."""
    L = 96
    s = mancha([(2, 2), (L - 2, 2), (L - 2, L - 2), (2, L - 2)], dentro, False)
    s += contorno([(4, 5), (L - 4, 4), (L - 5, L - 4), (4, L - 5)], 3.6, d, False) + contorno([(10, 10.5), (L - 10, 10), (L - 10.5, L - 10), (10, L - 10.5)], 1.3, d * .7, False)
    return s


def vidrado(d=.72):
    """Esmalte azul inteiro, com aguadas: o corpo dos botões e das faixas."""
    r = random.Random(int(d * 100))
    s = mancha([(-20, -20), (500, -20), (500, 164), (-20, 164)], d, False)
    return s + "".join(mancha([(x, y), (x + r.uniform(60, 150), y - 8), (x + r.uniform(120, 220), y + 6), (x + 60, y + r.uniform(12, 24))], d + r.uniform(-.08, .1), op=.6)
                       for x, y in ((r.uniform(-30, 420), r.uniform(0, 144)) for _ in range(14)))


def friso():
    """Barra pintada que se repete na horizontal (144 x 36)."""
    s = mancha([(-4, 0), (148, 0), (148, 36), (-4, 36)], .84, False)
    for k in range(3):
        x = k * 48
        s += traco([(x, 18), (x + 12, 8), (x + 24, 18), (x + 36, 28), (x + 48, 18)], 2.8, .02, ponta=.8)
        s += folha(x + 12, 9, 1.2, .9, .08) + folha(x + 36, 27, -1.9, .9, .08) + mancha([(x + 21, 18), (x + 24, 14), (x + 27, 18), (x + 24, 22)], .02)
    return s + traco([(-4, 3), (148, 3)], 1.6, .1, False, ponta=1) + traco([(-4, 33), (148, 33)], 1.6, .1, False, ponta=1)


def rodape_painel():
    """Barra pintada que fecha o painel embaixo: a cena termina numa moldura, como nos painéis de igreja e estação."""
    y = 540
    s = mancha([(-10, y), (1450, y), (1450, 580), (-10, 580)], .84, False)
    for k in range(30):
        x = k * 48
        s += traco([(x, y + 18), (x + 12, y + 9), (x + 24, y + 18), (x + 36, y + 27), (x + 48, y + 18)], 2.8, .02, ponta=.8)
        s += folha(x + 12, y + 10, 1.2, .9, .08) + folha(x + 36, y + 26, -1.9, .9, .08)
    return s + "".join(traco([(-10, y + a), (1450, y + a)], 2.4, d, False, ponta=1) for a, d in ((0, .97), (4, .06), (32, .06)))


def risco():
    """O desenho passado a carvão, antes da tinta: só pontinhos, como no papel furado dos azulejadores."""
    s = mancha([(0, 0), (144, 0), (144, 144), (0, 144)], .04, False)
    ponto = lambda x, y, r=1.7: mancha([(x + r * math.cos(k * 1.57), y + r * math.sin(k * 1.57)) for k in range(4)], .5)
    for a in range(48):
        t = a * math.pi / 24
        r = 26 + 26 * abs(math.cos(2 * t))
        s += ponto(72 + r * math.cos(t), 72 + r * math.sin(t))
    for a in range(16):
        s += ponto(72 + 12 * math.cos(a * math.pi / 8), 72 + 12 * math.sin(a * math.pi / 8))
    for cx, cy in ((0, 0), (144, 0), (144, 144), (0, 144)):
        s += "".join(ponto(cx + 40 * math.cos(k * math.pi / 14), cy + 40 * math.sin(k * math.pi / 14)) for k in range(28))
    return s


def prateleira():
    """Tábua da oficina onde os blocos ficam apoiados (96 x 40), repetida na horizontal."""
    s = mancha([(-4, 0), (100, 0), (100, 16), (-4, 16)], .3, False) + mancha([(-4, 16), (100, 16), (100, 26), (-4, 26)], .72, False)
    s += mancha([(36, 26), (60, 26), (56, 38), (48, 40), (40, 38)], .5, False) + contorno([(36, 26), (60, 26), (56, 38), (40, 38)], 2, .9, False)
    s += "".join(traco([(-4, y), (100, y)], w, .95, False, ponta=1) for y, w in ((1.5, 2.6), (16, 1.8), (25.5, 2.8)))
    return s + traco([(12, 7), (40, 9), (74, 6)], 1.4, .55) + traco([(30, 12), (62, 13)], 1.2, .5)


def elo(quebrado=False):
    """Elo de corrente (72 x 40), deitado, pintado com dois traços; quebrado = partido ao meio, com as pontas tortas."""
    p = [(8, 20), (12, 9), (26, 6), (46, 6), (60, 9), (64, 20), (60, 31), (46, 34), (26, 34), (12, 31)]
    if not quebrado:
        return contorno(p, 9, .9) + contorno(p, 2.2, .35)
    s = traco([(30, 5), (16, 7), (7, 20), (16, 33), (26, 35)], 9, .9, ponta=.5) + traco([(44, 8), (58, 7), (66, 20), (57, 34), (40, 32)], 9, .9, ponta=.5)
    return s + traco([(33, 14), (37, 10)], 3, .8) + traco([(34, 28), (38, 32)], 3, .8) + traco([(35, 20), (38, 21)], 3, .8)


ORNATOS = {"prateleira": (96, 40, prateleira), "elo": (72, 40, elo), "elo-quebrado": (72, 40, lambda: elo(True)), "risco": (144, 144, risco), "parede": (288, 288, parede), "cercadura": (144, 144, cercadura), "placa": (96, 96, placa), "placa-escolhida": (96, 96, lambda: placa(.95, .16)),
           "vidrado": (480, 144, vidrado), "vidrado-escuro": (480, 144, lambda: vidrado(.9)), "friso": (144, 36, friso)}

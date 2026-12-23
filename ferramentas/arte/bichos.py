"""Os bichos do Centipede.chain, pintados no azulejo.

Centipede: lacraia-gigante (Scolopendra), vista de lado: placas dorsais que se sobrepõem, uma faixa escura atrás de cada
placa, um par de patas por segmento, antenas de contas, quatro olhinhos simples e as forcípulas embaixo da cabeça.
Caco: caracol-de-jardim (Cornu aspersum). Mestre Ouri: ouriço-cacheiro (Erinaceus europaeus).
"""
import math
from pincel import *  # noqa: F401,F403

MARCAS = [
    [[(-6, -6), (6, 6)], [(6, -6), (-6, 6)]], [[(0, -7), (0, 7)], [(-7, 0), (7, 0)]],
    [[(-6, 5), (0, -6), (6, 5), (-6, 5)]], [[(-7, 0), (-3, -5), (1, 0), (4, 5), (7, 0)]],
]


def segmento():
    """Um segmento (96 x 84), cabeça para a direita. O eixo do corpo passa em y = 42."""
    placa = [(12, 50), (10, 36), (18, 22), (36, 14), (60, 15), (78, 24), (84, 40), (82, 52), (48, 57)]
    s = forma([(18, 48), (80, 48), (78, 63), (50, 68), (22, 64)], .10, 2.4)           # lado mole, claro
    s += traco([(34, 54), (36, 64)], 2, .55) + traco([(60, 54), (61, 65)], 2, .55)
    s += forma(placa, .34, 3.4)
    s += recorte(placa, mancha([(8, 10), (27, 10), (22, 34), (27, 60), (6, 60)], .80)            # faixa escura de trás
                 + mancha([(30, 42), (90, 40), (90, 62), (30, 62)], .50, op=.8)
                 + mancha([(38, 20), (62, 19), (70, 26), (40, 28)], .04, op=.9))                # luz no lombo
    s += contorno(placa, 3.2, .97)
    s += traco([(30, 17), (25, 34), (30, 55)], 2.2, .9)
    s += hachura(36, 44, 78, 55, 7, -62, 1.8, .75)
    return s


def pata():
    """Pata (64 x 84): nasce em (12, 14), arqueia para fora, dobra no joelho e desce fina até a garra."""
    coxa = [(6, 10), (16, 5), (31, 8), (39, 17), (34, 25), (22, 22), (9, 21)]
    canela = [(33, 14), (41, 16), (45, 33), (45, 47), (38, 48), (35, 32), (31, 22)]
    s = forma(canela, .52, 2.4) + forma(coxa, .30, 2.6)
    s += traco([(41, 45), (43, 58), (49, 70), (56, 78)], 5.4, .96, ponta=.12)
    return s + traco([(12, 11), (24, 10), (32, 14)], 2, .04)


def cauda():
    """Último segmento com o par de patas comprido que fica para trás (150 x 84); emenda em x = 138, eixo y = 42."""
    s = ""
    for dy, k in ((-3, .45), (9, .62)):
        s += forma([(80, 44 + dy), (62, 33 + dy), (44, 33 + dy), (42, 41 + dy), (60, 45 + dy), (76, 54 + dy)], k, 2.4)
        s += forma([(46, 32 + dy), (30, 36 + dy), (20, 45 + dy), (24, 50 + dy), (36, 45 + dy), (47, 41 + dy)], k + .1, 2.2)
        s += traco([(24, 46 + dy), (13, 54 + dy), (4, 66 + dy)], 5, .95, ponta=.12)
    s += forma([(72, 50), (134, 50), (130, 64), (100, 68), (76, 62)], .10, 2.4)
    p = [(68, 48), (68, 32), (80, 19), (104, 13), (128, 17), (140, 34), (140, 52), (100, 57)]
    s += forma(p, .34, 3.2) + recorte(p, mancha([(60, 10), (84, 10), (80, 34), (84, 60), (60, 62)], .8) + mancha([(86, 42), (146, 40), (146, 62), (86, 62)], .5, op=.8) + mancha([(94, 20), (116, 18), (126, 25), (98, 28)], .04, op=.9))
    return s + contorno(p, 3.2, .97) + traco([(86, 17), (81, 34), (86, 55)], 2.2, .9)


def _antena(pts, w, d, conta):
    s = traco(pts, w, d, ponta=.2)
    for x, y in suave(pts, 8)[3:-3:3]:
        s += mancha([(x - 1.4, y - 1.4), (x + 1.4, y - 1.4), (x + 1.4, y + 1.4), (x - 1.4, y + 1.4)], conta)
    return s


def cabeca(olho=True, antenas=True):
    """Cabeça (200 x 150), virada para a direita; emenda no corpo em x = 26, eixo y = 92.
    A cápsula é baixa e arredondada, como um botão; as forcípulas são duas foices que nascem embaixo do primeiro segmento."""
    s = _antena([(108, 76), (124, 48), (150, 28), (176, 26), (194, 38)], 5, .62, .2) if antenas else ""
    # forcípula do outro lado
    s += forma([(86, 112), (102, 122), (120, 123), (133, 113), (138, 101), (142, 114), (133, 126), (114, 130), (92, 126)], .42, 2.4)
    # primeiro segmento, mais curto e largo que os outros: é dele que saem as forcípulas
    s += forma([(24, 98), (78, 98), (84, 112), (56, 121), (28, 114)], .12, 2.4)
    p = [(16, 100), (13, 86), (20, 71), (38, 62), (60, 62), (76, 70), (82, 88), (79, 102), (48, 107)]
    s += forma(p, .34, 3.4) + recorte(p, mancha([(6, 56), (32, 56), (27, 84), (32, 112), (4, 112)], .8) + mancha([(34, 92), (90, 90), (90, 112), (34, 112)], .5, op=.8) + mancha([(41, 68), (60, 67), (68, 73), (42, 76)], .04, op=.9))
    s += contorno(p, 3.2, .97) + traco([(35, 64), (30, 84), (35, 106)], 2.2, .9)
    # cápsula da cabeça
    c = [(70, 88), (74, 74), (88, 67), (106, 68), (121, 77), (126, 89), (120, 99), (104, 103), (84, 102), (72, 98)]
    s += forma(c, .26, 3.4) + recorte(c, mancha([(66, 94), (100, 92), (130, 88), (130, 110), (66, 110)], .5, op=.85) + mancha([(82, 73), (96, 71), (102, 75), (84, 79)], .02))
    s += contorno(c, 3.4, .98)
    # forcípula de cá: base grossa e foice escura, separada da cabeça
    f_ = [(52, 104), (68, 108), (84, 118), (100, 122), (114, 117), (122, 105), (127, 119), (119, 132), (101, 138), (80, 133), (60, 122)]
    s += forma(f_, .36, 3) + recorte(f_, mancha([(95, 100), (134, 96), (134, 142), (93, 142)], .94)) + contorno(f_, 3, .97)
    s += traco([(79, 114), (74, 122), (77, 131)], 2.2, .92)
    # quatro olhos simples juntos, como nas lacraias de verdade; o maior tem o brilho
    if olho:
        for x, y, r in ((109, 84, 5.4), (117.5, 82, 2.6), (118.5, 89, 2.6), (112, 93.5, 2.4)):
            s += mancha([(x + (r + 1.5) * math.cos(k * math.pi / 4), y + (r + 1.5) * math.sin(k * math.pi / 4)) for k in range(8)], .05)
            s += mancha([(x + r * math.cos(k * math.pi / 4), y + r * math.sin(k * math.pi / 4)) for k in range(8)], 1)
        s += mancha([(106.5, 80.5), (110, 80.5), (110, 83.5), (106.5, 83.5)], 0)
    return s + _antena([(98, 70), (108, 38), (130, 14), (158, 5), (182, 12)], 6, .94, .08) if antenas else s


def retrato_centipede():
    """Retrato (240 x 240): a cabeça e os primeiros segmentos, entrando pela esquerda da moldura."""
    s = "".join(g(pata(), x, 128, 1.0) for x in (-36, 18, 72))
    for x in (-111, -54, 3):
        s += g(segmento(), x, 74, .96)
    s += g(cabeca(), 54, 36, .84)
    return g(s + "".join(g(pata(), x, 134, 1.0) for x in (-62, -8, 46)), 40, 34, .84)


def concha():
    """A concha do Caco, no lugar em que ela fica no desenho inteiro (240 x 200)."""
    # concha: globosa, com a boca virada para a frente, espiral deslocada e faixas
    con = [(40, 142), (28, 112), (34, 76), (62, 46), (100, 36), (138, 50), (158, 82), (160, 118), (148, 148), (112, 158), (70, 157)]
    s = forma(con, .30, 3.8)
    cx, cy = 88, 96
    faixas = ""
    esp = [(cx + (2 + 3.62 * t) * math.cos(-t - .3) * 1.05, cy + (2 + 3.62 * t) * math.sin(-t - .3) * .96) for t in [k * .22 for k in range(74)]]
    dentro = [(x * .0 + cx + (x - cx) * .86, cy + (y - cy) * .86) for x, y in esp]
    faixas += traco(dentro[8:], 9, .62, ponta=.12)
    faixas += "".join(traco([(cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + (r0 + 9) * math.cos(a + .1), cy + (r0 + 9) * math.sin(a + .1))], 2, .72)
                      for r0, n in ((52, 26), (32, 17)) for a in [k * 2 * math.pi / n for k in range(n)])
    faixas += mancha([(30, 130), (90, 146), (160, 120), (156, 164), (60, 166)], .62, op=.6)
    faixas += mancha([(70, 48), (104, 42), (118, 52), (84, 58)], 0, op=.85)
    s += recorte(con, faixas) + traco(esp, 3.6, .96, ponta=.35) + contorno(con, 3.6, .98)
    s += traco([(150, 92), (164, 116), (152, 150)], 5.4, .95)                             # lábio da concha
    return s


def palpos(x, y):
    """Os dois tentáculos de baixo, curtos, com que o caracol apalpa o chão: saem da frente da cabeça, por trás do corpo."""
    dedo = [(-14, -4), (2, -4.5), (9, -3), (11.5, 0), (9, 3), (2, 4.5), (-14, 4)]
    return "".join(g(forma(dedo, d, 2), x + dx, y + dy, 1, rot=a) for dx, dy, d, a in ((3, -5, .34, 26), (-3, 5, .16, 44)))


def caracol():
    """Caco (240 x 200), virado para a direita."""
    s = ""
    pe = [(14, 176), (40, 160), (84, 150), (130, 146), (164, 132), (184, 108), (204, 98), (222, 106), (226, 124), (214, 148), (200, 168), (178, 178), (100, 181), (40, 181)]
    s += traco([(204, 100), (210, 74), (222, 54)], 6, .5, ponta=.5)                    # tentáculo de trás
    s += mancha([(217, 50), (223, 45), (228, 51), (223, 57)], .9)
    s += palpos(222, 134) + forma(pe, .16, 3.4)
    s += recorte(pe, mancha([(10, 170), (100, 168), (190, 164), (214, 150), (210, 190), (10, 190)], .5, op=.8)
                 + "".join(traco([(196 - k * 13, 128 + k * 3.4), (190 - k * 13, 137 + k * 3.2)], 2.2, .55) for k in range(12))
                 + "".join(traco([(214 - k * 9, 120 + k * 5), (208 - k * 9, 128 + k * 5)], 2, .5) for k in range(6)))
    s += contorno(pe, 3.2, .96)
    s += "".join(traco([(34 + k * 15, 174), (40 + k * 15, 180)], 2, .8) for k in range(11))
    # tentáculos da frente, com os olhos na ponta, e os dois de baixo
    s += traco([(192, 104), (190, 74), (196, 44)], 7, .32, ponta=.55) + traco([(189, 103), (187, 74), (193, 46)], 2.4, .95, ponta=.4)
    s += mancha([(190, 40), (196, 34), (203, 40), (197, 47)], 1) + mancha([(194, 37), (197, 37), (197, 40), (194, 40)], 0)
    s += traco([(222, 130), (214, 136), (204, 137)], 2, .9)
    return s + concha()


def _pata_ourico(x, d):
    """Pata curta de ouriço: perna e pé comprido numa forma só, com as garras na ponta."""
    p = [(x, 158), (x + 20, 158), (x + 20, 173), (x + 27, 179), (x + 34, 184), (x + 32, 190), (x + 14, 191), (x + 1, 189), (x - 2, 176)]
    s = forma(p, d, 2.8) + recorte(p, mancha([(x - 6, 150), (x + 26, 150), (x + 26, 170), (x - 6, 172)], min(1, d + .18), op=.7))
    return s + "".join(traco([(x + 20 + j * 5.5, 180 + j * 1.5), (x + 26 + j * 5.5, 184 + j), (x + 28 + j * 5.5, 191)], 2.6, .96, ponta=.3) for j in range(3))


def ourico(rosto=0):
    """Mestre Ouri (260 x 200), virado para a direita. rosto = giro da cabeça em graus (negativo levanta o focinho)."""
    vira = lambda x: g(g(x, -172, -122), 172, 122, 1, rot=rosto) if rosto else x
    s = ""
    # as duas patas do lado de lá, na sombra da barriga
    s += _pata_ourico(104, .34) + _pata_ourico(178, .34)
    corpo = [(30, 150), (28, 106), (52, 62), (102, 38), (150, 46), (184, 78), (196, 116), (190, 150), (150, 172), (80, 174), (44, 168)]
    s += forma(corpo, .55, 3)
    cara = [(168, 84), (190, 90), (212, 110), (236, 128), (246, 136), (240, 146), (216, 152), (186, 160), (166, 150), (156, 118)]
    # as duas patas de cá saem de baixo do corpo; o pelo da barriga cobre a raiz delas
    s += _pata_ourico(60, .14) + _pata_ourico(138, .14)
    s += vira(forma(cara, .10, 3.2))
    # barriga de pelo claro
    bar = [(56, 152), (100, 144), (150, 144), (180, 152), (160, 176), (90, 178), (62, 172)]
    s += forma(bar, .10, 2.4) + "".join(traco([(66 + k * 10, 152 + (k % 3) * 5), (62 + k * 10, 164 + (k % 3) * 4)], 1.8, .5) for k in range(11))
    # espinhos em camadas, da borda para dentro, todos deitados para trás
    r = random.Random(4)
    for camada in range(7):
        for k in range(26):
            t = k / 25
            a = math.pi * (1.02 + .98 * t) if camada < 6 else math.pi * (1.1 + .85 * t)
            rx, ry = 84 - camada * 11, 74 - camada * 9.5
            x = 112 + rx * math.cos(a) + r.uniform(-3, 3)
            y = 122 + ry * math.sin(a) + r.uniform(-3, 3) + (22 if t < .08 and camada < 3 else 0)
            ang = a * .62 + math.pi * .44 + r.uniform(-.12, .12)
            L = 27 - camada
            ux, uy = -abs(math.cos(ang - .2)) * .9, math.sin(a) * .72 + .08
            m = math.hypot(ux, uy)
            ux, uy = ux / m, uy / m
            s += traco([(x, y), (x + ux * L * .5, y + uy * L * .5 - 1), (x + ux * L, y + uy * L)], 4.6, .95 if (k + camada) % 3 else .78, ponta=.12)
            s += traco([(x + ux * 3, y + uy * 3), (x + ux * L * .55, y + uy * L * .55)], 1.5, .06)
    for k in range(9):  # espinhos que descem atrás e no lombo baixo
        y = 104 + k * 6.5
        s += traco([(46 + k * 1.5, y), (30 + k, y + 5), (16 + k * 1.6, y + 9)], 4.4, .95, ponta=.12)
    for k in range(46):  # flanco: espinhos deitados até a barriga
        x, y = 52 + (k % 12) * 9.6 + r.uniform(-3, 3), 124 + (k // 12) * 8 + r.uniform(-2, 2)
        s += traco([(x + 12, y), (x, y + 2), (x - 13, y + 6)], 4.4, .95 if k % 3 else .8, ponta=.12)
        s += traco([(x + 8, y), (x - 2, y + 2)], 1.4, .06)
    # franja da testa
    for k in range(9):
        s += traco([(176 - k * 1.2, 86 + k * 5.5), (166 - k * 1.6, 82 + k * 6), (152 - k, 80 + k * 6.6)], 4, .95, ponta=.12)
    # orelha, pelo da cara, olho, focinho
    r_ = ""
    r_ += forma([(166, 100), (168, 84), (180, 78), (190, 90), (186, 104)], .3, 2.6) + mancha([(172, 98), (174, 88), (181, 85), (184, 94), (181, 102)], .72)
    r_ += ''.join(traco([(164 + k * 5, 104 - abs(k - 2) * 2), (160 + k * 5, 96 - abs(k - 2) * 3), (154 + k * 5, 90 - abs(k - 2) * 2)], 3, .95, ponta=.12) for k in range(3))
    r_ += "".join(traco([(176 + k * 7, 122 + (k % 2) * 8), (168 + k * 7, 128 + (k % 2) * 8)], 1.8, .5) for k in range(6))
    r_ += "".join(traco([(172 + k * 9, 144 + (k % 2) * 4), (164 + k * 9, 148 + (k % 2) * 4)], 1.8, .5) for k in range(5))
    r_ += mancha([(204, 116), (210, 111), (217, 115), (216, 123), (208, 125), (203, 121)], 1) + mancha([(208, 115), (212, 115), (212, 118), (208, 118)], 0)
    r_ += traco([(199, 111), (207, 106), (216, 108)], 2.2, .85)
    r_ += mancha([(236, 126), (246, 124), (252, 131), (247, 140), (238, 138)], 1) + mancha([(241, 127), (246, 127), (245, 130), (241, 130)], .1)
    r_ += traco([(238, 144), (224, 146), (210, 143)], 2.2, .9)
    r_ += "".join(traco([(230, 138), (222 - k * 3, 133 + k * 6), (212 - k * 3, 130 + k * 9)], 1.1, .6) for k in range(3))
    s += vira(r_)
    return s


FIGURAS = {
    "segmento": (96, 84, segmento), "pata": (64, 84, pata), "cauda": (150, 84, cauda), "cabeca": (200, 150, cabeca),
    "centipede": (240, 240, retrato_centipede), "caco": (240, 200, caracol), "ouri": (260, 200, ourico),
}

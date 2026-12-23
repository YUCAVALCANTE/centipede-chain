"""Objetos das bancadas e das conquistas: as casas da rua, o terreno da rede, a comporta do moinho, a carta e as 13 peças
de conquista. Cada um é pintado como o resto da parede; as camadas soltas (água, tábua, jorro) se movem no jogo."""
from cenas import cipreste, janela, livro_aberto, monte, nuvem, oliveira, parede, passaros, porta, roda, telhado, tufo
from ornato import folha
from pincel import *  # noqa: F401,F403


# ---------- as casas da rua (150 x 166, com folga em cima para a chaminé) ----------
def _chamine(x, y, alto=30):
    s = mancha([(x, y), (x + 15, y), (x + 15, y - alto), (x, y - alto)], .1, False) + mancha([(x + 9, y), (x + 15, y), (x + 15, y - alto), (x + 9, y - alto)], .42, False)
    return s + contorno([(x, y), (x + 15, y), (x + 15, y - alto), (x, y - alto)], 2.4, .95, False) + traco([(x - 4, y - alto), (x + 19, y - alto)], 5, .95, False, ponta=.8)


def _fumaca(x, y):
    return traco([(x, y), (x + 6, y - 7), (x + 1, y - 13), (x + 9, y - 21)], 3.4, .45, ponta=.3)


def casa_rua(tipo, acesa):
    """Três casas diferentes. Acesa = a notícia chegou: janelas claras, fumaça na chaminé e a porta aberta com o livro."""
    s = mancha([(6, 140), (40, 135), (110, 135), (146, 141), (110, 147), (40, 147)], .3, op=.7)
    if tipo == 1:
        s += _chamine(98, 50, 28) + (_fumaca(104, 16) if acesa else "")
        s += parede(24, 140, 104, 62) + telhado(24, 78, 104, 40, 10, seed=1)
        s += janela(84, 122, 22, 24, luz=acesa)
        px, py, pw, ph = 38, 140, 28, 46
    elif tipo == 2:
        s += _chamine(46, 40, 26) + (_fumaca(52, 8) if acesa else "")
        s += parede(30, 140, 90, 78) + telhado(30, 62, 90, 34, 11, seed=2)
        s += janela(44, 96, 17, 18, luz=acesa) + janela(88, 96, 17, 18, luz=acesa) + janela(40, 130, 16, 18, luz=acesa)
        px, py, pw, ph = 76, 140, 28, 38
    else:
        s += parede(14, 140, 70, 50) + telhado(14, 90, 70, 26, 8, seed=4) + _chamine(24, 76, 24) + (_fumaca(30, 46) if acesa else "")
        s += parede(80, 140, 50, 84) + telhado(80, 56, 50, 34, 9, seed=3)
        s += janela(96, 88, 17, 20, luz=acesa) + janela(27, 126, 16, 18, luz=acesa)
        px, py, pw, ph = 91, 140, 27, 40
    s += porta(px, py, pw, ph, d=.06 if acesa else .78)
    if acesa:
        s += livro_aberto(px + pw / 2, py - 5, .2, False)
    return g(s + tufo(14, 144, .5) + tufo(134, 145, .55), 0, 16)


def tabuas():
    """Duas tábuas pregadas em cruz: a casa saiu do ar."""
    s = ""
    for a, b in (((22, 72), (126, 124)), ((24, 126), (128, 70))):
        dx, dy = b[0] - a[0], b[1] - a[1]
        m = math.hypot(dx, dy)
        nx, ny = -dy / m * 8, dx / m * 8
        p = [(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)]
        s += mancha(p, .14, False) + traco([(a[0] + 4, a[1] - 1), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2), (b[0] - 6, b[1] + 1)], 1.8, .6) + contorno(p, 3, .96, False)
        for q in (a, b):
            cx, cy = q[0] + dx / m * (10 if q is a else -10), q[1] + dy / m * (10 if q is a else -10)
            s += mancha([(cx - 2.6, cy), (cx, cy - 2.6), (cx + 2.6, cy), (cx, cy + 2.6)], .95)
    return s


def _horta(x, y, w, h):
    """Um canteiro visto do alto: a terra com o contorno, os sulcos e uma fila de brotos em cada um."""
    p = [(x + 8, y), (x + w, y + 2), (x + w - 7, y + h), (x, y + h - 2)]
    s = forma(p, .3, 2.2, linha=.75, curva=False)
    n = max(2, round(h / 14))
    for k in range(n):
        yy = y + (k + .62) * h / n
        s += traco([(x + 8, yy + 3), (x + w * .5, yy + 4), (x + w - 8, yy + 3)], 2.4, .55)
        for j in range(int(w // 14)):
            xx = x + 13 + j * 13.5 - k * 1.5
            s += traco([(xx, yy + 3), (xx - 1, yy - 1), (xx - 5, yy - 5)], 2.4, .9, ponta=.4) + traco([(xx, yy + 3), (xx + 1, yy - 1), (xx + 5, yy - 5)], 2.4, .9, ponta=.4)
    return s


def terreno(empe=False):
    """O chão da vila visto do alto, onde passam os caminhos entre as casas. As árvores e as hortas foram postas uma a uma
    nos vãos que casas, placas e caminhos deixam livres: deitado (640 x 440) no computador, em pé (300 x 580) no celular."""
    w, h = (300, 580) if empe else (640, 440)
    s = mancha([(-10, -10), (w + 10, -10), (w + 10, h + 10), (-10, h + 10)], .13, False)
    if empe:
        pastos = ((80, 6, 130), (60, 240, 150), (-30, 420, 120), (150, 440, 150))
        s += "".join(mancha([(x, y), (x + a * .5, y - 16), (x + a, y - 4), (x + a * .9, y + 44), (x + a * .3, y + 54)], .22, op=.5) for x, y, a in pastos)
        s += cipreste(146, 80, 52) + cipreste(166, 84, 38) + oliveira(138, 338, .4, 3) + _horta(12, 502, 50, 32) + cipreste(282, 262, 46)
        return s + tufo(24, 150, .5) + tufo(272, 440, .5) + tufo(24, 290, .5) + tufo(150, 430, .5) + tufo(122, 190, .45)
    pastos = ((90, 10, 180), (110, 180, 130), (260, 180, 140), (430, 210, 110), (440, 8, 190), (120, 380, 200), (330, 390, 180))
    s += "".join(mancha([(x, y), (x + a * .5, y - 18), (x + a, y - 4), (x + a * .9, y + 40), (x + a * .3, y + 50)], .22, op=.5) for x, y, a in pastos)
    s += cipreste(160, 76, 58) + cipreste(180, 80, 42) + oliveira(326, 82, .5, 3) + oliveira(500, 78, .54, 6) + oliveira(590, 74, .46, 2)
    s += _horta(128, 200, 78, 46) + oliveira(326, 238, .5, 4) + _horta(440, 222, 58, 42) + cipreste(614, 296, 48)
    s += _horta(150, 394, 66, 30) + cipreste(336, 428, 44) + cipreste(318, 430, 34) + oliveira(478, 432, .38, 5)
    return s + "".join(tufo(x, y, .5) for x, y in ((30, 34), (420, 36), (26, 230), (300, 262), (372, 420), (20, 420), (606, 330), (290, 412)))


# ---------- a comporta do moinho em corte (300 x 170): fundo, água, tábua que sobe, jorro e a frente ----------
CX, BASE = 176, 146  # lugar da tábua e fundo do canal


def comporta_fundo():
    s = mancha([(-5, -5), (305, -5), (305, 175), (-5, 175)], .05, False)
    s += mancha([(-10, 40), (60, 26), (130, 38), (230, 22), (310, 36), (310, 150), (-10, 150)], .14) + traco([(-10, 40), (60, 26), (130, 38), (230, 22), (310, 36)], 2, .5)
    s += cipreste(262, 58, 44) + cipreste(280, 62, 34) + oliveira(230, 62, .34, 5)
    # margem de pedra do canal de baixo
    s += mancha([(190, 62), (310, 60), (310, 112), (190, 112)], .3, False) + "".join(traco([(190, y), (308, y)], 1.8, .6) for y in (64, 80, 96)) + "".join(traco([(x, y), (x, y + 14)], 1.6, .6, False) for y in (65, 81, 97) for x in range(202 + (y % 3) * 8, 306, 26))
    return s + mancha([(-5, BASE - 8), (305, BASE - 8), (305, 175), (-5, 175)], .3, False)


def comporta_agua():
    """Uma coluna de água com a onda em cima (176 x 130): o jogo desliza conforme a leitura."""
    s = mancha([(-4, 5), (30, 2), (62, 6), (96, 2), (130, 6), (180, 3), (180, 134), (-4, 134)], .46)
    r = random.Random(3)
    s += "".join(traco([(x, y), (x + 10, y - 3), (x + 22, y + 2), (x + 34, y - 1)], 2.4, d) for x, y, d in ((r.uniform(-4, 146), r.uniform(14, 126), r.choice((.05, .75, .8))) for _ in range(26)))
    return s + traco([(-4, 5), (30, 2), (62, 6), (96, 2), (130, 6), (180, 3)], 3.4, .94, ponta=1)


def comporta_tabua():
    """A tábua da comporta com a haste (40 x 150)."""
    p = [(6, 62), (34, 62), (34, 148), (6, 148)]
    s = traco([(20, 64), (20, 32)], 6, .95, False, ponta=.9) + traco([(6, 33), (34, 33)], 6, .95, False, ponta=.8)
    s += mancha(p, .72, False) + "".join(traco([(6, y), (34, y)], 2.2, .96, False) for y in (84, 105, 127)) + "".join(traco([(10, y), (28, y + 1)], 1.6, .3) for y in (72, 94, 116, 137))
    return s + contorno(p, 3, .97, False)


def comporta_jorro():
    """A água que passa por baixo da tábua levantada e corre no canal (130 x 60)."""
    p = [(0, 18), (24, 16), (52, 26), (90, 24), (134, 28), (134, 62), (0, 62)]
    s = mancha(p, .44) + traco([(0, 18), (24, 16), (52, 26), (90, 24), (134, 28)], 3.2, .94, ponta=1)
    s += "".join(traco([(4 + k * 22, 34 + (k % 2) * 10), (16 + k * 22, 29 + (k % 2) * 10), (28 + k * 22, 35 + (k % 2) * 10)], 3, .04 if k % 2 else .85) for k in range(5))
    return s + "".join(mancha([(x, y), (x + 4, y - 7), (x + 7, y), (x + 3, y + 3)], .5) for x, y in ((30, 10), (44, 13), (58, 17)))


def comporta_frente():
    """O que fica na frente da água: os montantes, a trave, o fundo de pedra e a régua."""
    s = ""
    for x in (CX - 27, CX + 17):
        p = [(x, BASE + 4), (x + 10, BASE + 4), (x + 10, 30), (x, 30)]
        s += mancha(p, .08, False) + mancha([(x + 6, BASE + 4), (x + 10, BASE + 4), (x + 10, 30), (x + 6, 30)], .4, False) + contorno(p, 2.6, .96, False)
    p = [(CX - 34, 34), (CX + 34, 34), (CX + 34, 22), (CX - 34, 22)]
    s += mancha(p, .3, False) + contorno(p, 2.8, .96, False)
    f = [(-6, BASE), (306, BASE), (306, 176), (-6, 176)]
    s += mancha(f, .2, False) + "".join(contorno([(x, BASE + 3), (x + 32, BASE + 3), (x + 32, BASE + 21), (x, BASE + 21)], 2, .75, False) for x in range(-14, 300, 37)) + traco([(-6, BASE), (306, BASE)], 3.6, .96, False, ponta=1)
    q = [(18, BASE - 1), (36, BASE - 1), (36, 34), (18, 34)]
    s += mancha(q, .01, False) + contorno(q, 2.4, .96, False)
    for k in range(11):
        y = BASE - 1 - k * 10
        s += traco([(18, y), (30 if k % 5 == 0 else 25, y)], 2.4 if k % 5 == 0 else 1.7, .95, False, ponta=.9)
    return s


def barco():
    """O barco de quem está trabalhando no canal: há gente ali embaixo (90 x 72)."""
    c = [(4, 34), (20, 38), (64, 38), (84, 30), (74, 52), (20, 52)]
    s = traco([(58, 40), (76, 2)], 3.6, .92, False, ponta=.8) + "".join(traco([(76, 3), (70 + j * 5, -8 + abs(j - 2) * 2)], 2, .92) for j in range(5))
    s += forma([(28, 38), (28, 20), (50, 20), (50, 38)], .1, 2.4, curva=False) + traco([(28, 28), (50, 28)], 2, .7) + traco([(39, 20), (39, 38)], 2, .7)
    return g(s + forma(c, .56, 3) + traco([(12, 42), (76, 41)], 2, .95) + traco([(18, 47), (70, 47)], 1.8, .2), 0, 14)


def bandeirinhas():
    s = traco([(0, 4), (50, 16), (100, 5), (150, 16), (200, 4)], 2.2, .9, ponta=.9)
    for k in range(9):
        x = 8 + k * 21
        y = 5 + 9 * abs(math.sin(x / 100 * math.pi))
        p = [(x, y), (x + 15, y + 1), (x + 15, y + 20), (x + 7.5, y + 14), (x, y + 20)]
        s += mancha(p, .74 if k % 2 else .16, False) + contorno(p, 1.8, .94, False)
    return s


# ---------- a carta com lacre ----------
def lacre():
    """O lacre de quem assina (96 x 96): bolacha de cera com a flor da vila e a fita."""
    s = forma([(30, 58), (22, 94), (36, 86), (46, 95), (50, 60)], .3, 2.6, curva=False) + forma([(50, 60), (54, 95), (64, 86), (78, 93), (68, 58)], .44, 2.6, curva=False)
    b = [(48 + (36 + 3.2 * math.sin(k * 2.6)) * math.cos(k * math.pi / 9), 42 + (35 + 3.2 * math.cos(k * 3.1)) * math.sin(k * math.pi / 9)) for k in range(18)]
    s += forma(b, .8, 3.2) + contorno([(48 + 25 * math.cos(k * math.pi / 8), 42 + 25 * math.sin(k * math.pi / 8)) for k in range(16)], 2.4, .1)
    return s + "".join(folha(48 + 3 * math.cos(a), 42 + 3 * math.sin(a), a, 1.05, .06) for a in [k * math.pi / 3 for k in range(6)])


def _roda(cx, cy, rx, ry, n=16, fase=0):
    return [(cx + rx * math.cos(fase + k * 2 * math.pi / n), cy + ry * math.sin(fase + k * 2 * math.pi / n)) for k in range(n)]


def _marca_rosa():
    """Rosa: a flor aberta, com o miolo enrolado e duas folhas."""
    s = "".join(folha(48, 44, a, 1.45, .1) for a in (.5, 2.6)) + "".join(mancha(_roda(48 + 10 * math.cos(a), 39 + 10 * math.sin(a), 9, 8, 8), .08) + contorno(_roda(48 + 10 * math.cos(a), 39 + 10 * math.sin(a), 9, 8, 8), 1.8, .9) for a in [k * 2 * math.pi / 5 - 1.57 for k in range(5)])
    return s + mancha(_roda(48, 39, 9, 9, 10), .06) + traco([(48 + (1 + t * .62) * math.cos(t * .72), 39 + (1 + t * .62) * math.sin(t * .72)) for t in range(15)], 2.4, .92, ponta=.5)


def _marca_bento():
    """Bento: a laranja do armazém dele, com o cabinho e as folhas."""
    s = mancha(_roda(48, 47, 16, 15), .08) + contorno(_roda(48, 47, 16, 15), 2, .9) + mancha([(52, 36), (63, 44), (58, 58), (46, 61), (56, 50)], .4)
    return s + "".join(mancha(_roda(x, y, 1.3, 1.3, 6), .8) for x, y in ((41, 44), (46, 52), (39, 52), (48, 42))) + traco([(48, 33), (49, 26), (53, 21)], 3, .06) + folha(50, 28, -.35, 1.15, .06) + folha(47, 29, -2.7, 1.0, .06)


def _marca_lina():
    """Lina: uma andorinha de asas abertas."""
    s = mancha([(28, 27), (42, 34), (49, 40), (58, 30), (71, 24), (62, 39), (54, 48), (61, 63), (51, 55), (44, 65), (45, 50), (36, 42)], .05) + mancha([(43, 37), (45, 30), (51, 28), (57, 31), (55, 38)], .05)
    return s + traco([(31, 29), (43, 37), (48, 44)], 1.8, .85) + traco([(68, 27), (57, 37), (51, 45)], 1.8, .85) + mancha(_roda(50, 32, 1.6, 1.6, 6), .95)


def _marca_associacao():
    """Associação: a ponte que ela conserta, sobre a água."""
    s = forma([(24, 50), (24, 40), (36, 32), (48, 29), (60, 32), (72, 40), (72, 50), (62, 50), (57, 42), (48, 39), (39, 42), (34, 50)], .06, 2, curva=False)
    s += "".join(traco([(x, y), (x + dx, y + 7)], 1.6, .8) for x, y, dx in ((36, 34, 3), (48, 30, 0), (60, 34, -3)))
    return s + "".join(traco([(26 + d, y), (36 + d, y - 3), (46 + d, y), (56 + d, y - 3), (66 + d, y)], 2.6, .06, ponta=.6) for d, y in ((0, 57), (4, 64)))


def _marca_camara():
    """Câmara: a torre do sino, de onde saem as decisões da vila."""
    s = forma([(38, 62), (38, 38), (58, 38), (58, 62)], .06, 2, curva=False) + forma([(34, 38), (48, 24), (62, 38)], .1, 2, curva=False) + mancha([(43, 52), (44, 44), (48, 41), (52, 44), (53, 52)], .85)
    return s + traco([(33, 63), (63, 63)], 3, .06, False, ponta=.8)


def lacre_de(quem):
    """O lacre de cada morador: a borda da cera, a fita e o desenho gravado mudam com o dono."""
    fitas = {
        "rosa": [[(32, 60), (20, 92), (33, 85), (42, 95), (49, 62)], [(48, 62), (56, 95), (64, 85), (77, 92), (64, 60)]],
        "bento": [[(39, 66), (37, 95), (48, 87), (59, 95), (57, 66)]],
        "lina": [[(40, 66), (22, 84), (30, 93), (50, 70)], [(47, 70), (66, 93), (74, 84), (56, 66)]],
        "associacao": [[(34, 62), (24, 90), (34, 86), (41, 95), (50, 64)], [(46, 64), (55, 95), (62, 86), (72, 90), (62, 62)]],
        "camara": [[(22, 56), (10, 86), (23, 82), (30, 92), (42, 64)], [(42, 66), (41, 96), (48, 89), (55, 96), (54, 66)], [(54, 64), (66, 92), (73, 82), (86, 86), (74, 56)]],
    }[quem]
    borda, curva = {
        "rosa": (lambda: [(48 + (35 + 4 * (k % 2)) * math.cos(k * math.pi / 10), 41 + (34 + 4 * (k % 2)) * math.sin(k * math.pi / 10)) for k in range(20)], True),
        "bento": (lambda: _roda(48, 43, 39, 38, 8, math.pi / 8), False),
        "lina": (lambda: [(48, 80), (24, 67), (11, 44), (15, 16), (32, 9), (48, 12), (64, 9), (81, 16), (85, 44), (72, 67)], True),
        "associacao": (lambda: _roda(48, 43, 41, 39, 6, 0), False),
        "camara": (lambda: [(48 + (39 if k % 2 else 32) * math.cos(k * math.pi / 8), 42 + (39 if k % 2 else 32) * math.sin(k * math.pi / 8)) for k in range(16)], False),
    }[quem]
    b = borda()
    s = "".join(forma(p, .28 + .16 * (k % 2), 2.6, curva=False) for k, p in enumerate(fitas)) + forma(b, .8, 3.2, curva=curva)
    s += contorno([(48 + (x - 48) * .84, 42 + (y - 42) * .84) for x, y in b], 1.8, .12, curva)
    return s + {"rosa": _marca_rosa, "bento": _marca_bento, "lina": _marca_lina, "associacao": _marca_associacao, "camara": _marca_camara}[quem]()


# ---------- conquistas: uma peça com o objeto que dá o nome (144 x 144) ----------
def _peca(miolo):
    s = mancha([(6, 6), (138, 6), (138, 138), (6, 138)], .03, False)
    s += contorno([(6, 6), (138, 6), (138, 138), (6, 138)], 4, .92, False) + contorno([(13, 13), (131, 13), (131, 131), (13, 131)], 1.6, .7, False)
    for a in range(4):
        s += f'<g transform="rotate({a * 90} 72 72)">' + mancha([(14, 14), (38, 14), (14, 38)], .72, False) + folha(16, 16, .78, 1.1, .05) + "</g>"
    return s + miolo


def _chave():
    s = contorno([(46 + 17 * math.cos(k * math.pi / 5), 72 + 17 * math.sin(k * math.pi / 5)) for k in range(10)], 8, .9)
    return s + traco([(63, 72), (116, 72)], 8, .9, False, ponta=.9) + traco([(100, 72), (100, 90)], 7, .9, False, ponta=.9) + traco([(113, 72), (113, 86)], 7, .9, False, ponta=.9) + traco([(66, 69), (108, 69)], 1.8, .15)


def _sino():
    b = [(38, 98), (50, 86), (54, 58), (64, 42), (80, 42), (90, 58), (94, 86), (106, 98)]
    s = traco([(40, 32), (104, 32)], 7, .92, False, ponta=.8) + traco([(72, 32), (72, 44)], 6, .92, False, ponta=.9)
    s += mancha([(65, 100), (79, 100), (79, 112), (65, 112)], .92) + forma(b, .56, 3.4) + recorte(b, mancha([(80, 40), (110, 40), (110, 100), (88, 100)], .84, op=.8) + traco([(60, 56), (56, 86)], 4, .06))
    return s + traco([(36, 99), (108, 99)], 5, .95, False, ponta=.8) + traco([(52, 84), (92, 84)], 2.2, .12, False)


def _arco():
    s = "".join(forma([(x, 114), (x + 18, 114), (x + 18, 74), (x, 74)], .1, 2.6, curva=False) + mancha([(x + 11, 114), (x + 18, 114), (x + 18, 74), (x + 11, 74)], .4, False) for x in (32, 94))
    for k in range(7):  # aduelas
        a0, a1 = math.pi * (1 + k / 7), math.pi * (1 + (k + 1) / 7)
        p = [(72 + 40 * math.cos(a0), 74 + 40 * math.sin(a0)), (72 + 40 * math.cos(a1), 74 + 40 * math.sin(a1)), (72 + 22 * math.cos(a1), 74 + 22 * math.sin(a1)), (72 + 22 * math.cos(a0), 74 + 22 * math.sin(a0))]
        s += mancha(p, .74 if k == 3 else .12 + .22 * (k % 2), False) + contorno(p, 2.4, .95, False)
    return s + traco([(24, 115), (120, 115)], 4.6, .95, False, ponta=.8)


def _lupa():
    s = traco([(88, 88), (114, 114)], 11, .92, False, ponta=.9)
    c = [(66 + 31 * math.cos(k * math.pi / 8), 64 + 31 * math.sin(k * math.pi / 8)) for k in range(16)]
    return s + mancha(c, .04) + "".join(folha(66 + 4 * math.cos(a), 64 + 4 * math.sin(a), a, 1.15, .78 if k % 2 else .5) for k, a in enumerate([j * math.pi / 4 for j in range(8)])) + contorno(c, 6.4, .93)


def _vizinhas():
    return g(casa_rua(1, True), 14, 36, .5) + g(casa_rua(2, True), 62, 36, .5) + traco([(24, 117), (120, 117)], 3.6, .9, False)


def _moedas():
    s = ""
    for x, y, n in ((44, 108, 3), (76, 108, 6)):
        for k in range(n):
            yy = y - k * 9
            p = [(x - 4, yy), (x + 13, yy + 6), (x + 30, yy), (x + 30, yy - 7), (x + 13, yy - 12), (x - 4, yy - 7)]
            s += forma(p, .12 + .3 * (k % 2), 2.4)
    return s + forma([(40 + 13 * math.cos(k * math.pi / 5), 54 + 13 * math.sin(k * math.pi / 5)) for k in range(10)], .1, 3) + mancha([(40, 46), (46, 54), (40, 62), (34, 54)], .85, False) + traco([(26, 116), (118, 116)], 4, .92, False, ponta=.8)


def _barca():
    s = forma([(30, 84), (44, 104), (100, 104), (116, 80), (92, 87), (52, 87)], .56, 3.2) + traco([(42, 95), (106, 94)], 2.2, .1)
    s += traco([(72, 86), (72, 30)], 5, .93, False, ponta=.8)
    v = [(48, 40), (96, 40), (102, 58), (96, 78), (50, 78), (56, 58)]
    s += forma(v, .04, 3) + recorte(v, mancha([(84, 36), (106, 36), (106, 80), (80, 80)], .3)) + mancha([(74, 46), (84, 59), (74, 72), (64, 59)], .8, False)
    return s + "".join(traco([(24 + k * 26, 113 + (k % 2) * 4), (36 + k * 26, 108 + (k % 2) * 4), (48 + k * 26, 114 + (k % 2) * 4)], 3.2, .6) for k in range(4))


def _parecer():
    p = [(44, 30), (98, 26), (102, 104), (92, 114), (46, 112), (40, 98)]
    s = forma(p, .03, 3.2) + "".join(traco([(52, y), (78 + (k % 3) * 6, y - 1)], 2.6, .75) for k, y in enumerate((42, 52, 62, 72)))
    return s + g(lacre(), 70, 72, .42)


def _inteiro():
    p = [(38, 38), (106, 38), (106, 106), (38, 106)]
    s = mancha(p, .1, False) + "".join(folha(72 + 5 * math.cos(a), 72 + 5 * math.sin(a), a, 1.8, .8) for a in [math.pi / 4 + k * math.pi / 2 for k in range(4)]) + "".join(folha(72 + 5 * math.cos(a), 72 + 5 * math.sin(a), a, 1.4, .46) for a in [k * math.pi / 2 for k in range(4)])
    return s + contorno(p, 5, .95, False) + mancha([(67, 72), (72, 67), (77, 72), (72, 77)], .02)


def _forno():
    p = [(30, 114), (30, 76), (42, 48), (72, 36), (102, 48), (114, 76), (114, 114)]
    s = traco([(72, 38), (72, 24)], 12, .7, False, ponta=.9) + forma(p, .14, 3.4) + recorte(p, "".join(traco([(28, y), (116, y)], 1.8, .55, False) for y in (60, 74, 88, 102)) + "".join(traco([(x + (j % 2) * 9, y), (x + (j % 2) * 9, y + 14)], 1.6, .5, False) for j, y in enumerate((46, 60, 74, 88, 102)) for x in range(34, 114, 18)))
    b = [(52, 114), (52, 88), (62, 76), (82, 76), (92, 88), (92, 114)]
    s += forma(b, .92, 3)
    return s + mancha([(58, 113), (60, 98), (67, 104), (72, 86), (78, 103), (85, 96), (87, 113)], .24) + mancha([(66, 113), (69, 104), (73, 98), (77, 106), (79, 113)], .02) + traco([(24, 115), (120, 115)], 4.4, .95, False, ponta=.8)


def _ampulheta():
    s = traco([(42, 30), (102, 30)], 8, .93, False, ponta=.8) + traco([(42, 114), (102, 114)], 8, .93, False, ponta=.8)
    v = [(50, 34), (94, 34), (92, 52), (76, 72), (92, 92), (94, 110), (50, 110), (52, 92), (68, 72), (52, 52)]
    s += forma(v, .04, 3) + mancha([(58, 52), (86, 52), (73, 68), (71, 68)], .66) + mancha([(56, 108), (62, 98), (72, 90), (82, 98), (88, 108)], .66)
    return s + traco([(72, 66), (72, 92)], 2.4, .7, False, ponta=.8) + "".join(traco([(x, 34), (x, 110)], 4, .9, False, ponta=.9) for x in (45, 99))


CONQUISTAS = {
    "mundo-01": lambda: livro_aberto(72, 100, .82) + traco([(24, 113), (120, 113)], 4, .9, False), "mundo-02": _lupa, "mundo-03": _arco, "mundo-04": _vizinhas, "mundo-05": _sino,
    "mundo-06": _chave, "mundo-07": _moedas, "mundo-08": lambda: roda(72, 74, 34, 8), "mundo-09": _barca, "mundo-10": _parecer,
    "sem-lasca": _inteiro, "boa-previsao": _forno, "memoria": _ampulheta,
}
OBJETOS = {f"casa-{t}{'-acesa' if a else ''}": (150, 166, lambda t=t, a=a: casa_rua(t, a), "bicho") for t in (1, 2, 3) for a in (False, True)}
OBJETOS |= {
    "tabuas": (150, 166, lambda: g(tabuas(), 0, 20), "bicho"), "terreno": (640, 440, terreno, "peca"), "terreno-pe": (300, 580, lambda: terreno(True), "peca"),
    "comporta": (300, 170, comporta_fundo, "peca"), "comporta-agua": (176, 130, comporta_agua, "bicho"), "comporta-tabua": (40, 150, comporta_tabua, "bicho"),
    "comporta-jorro": (130, 60, comporta_jorro, "bicho"), "comporta-frente": (300, 170, comporta_frente, "bicho"), "barco": (90, 72, barco, "bicho"), "bandeirinhas": (200, 40, bandeirinhas, "bicho"),
    "lacre": (96, 96, lacre, "bicho"), **{f"lacre-{q}": (96, 96, lambda q=q: lacre_de(q), "bicho") for q in ("rosa", "bento", "lina", "associacao", "camara")},
    # três céus para as telas largas, com nuvens e bandos próprios
    "ceu": (720, 330, lambda: nuvem(540, 76, 1.1) + nuvem(170, 129, .85) + nuvem(424, 294, .7) + g(passaros(0, 0, 6), 290, 178, 1.35) + g(passaros(0, 0, 3), 70, 246, 1.1), "bicho"),
    "ceu-1": (720, 330, lambda: nuvem(190, 85, 1.1) + nuvem(560, 170, .9) + g(passaros(3, 0, 4), 400, 60, 1.3) + g(passaros(5, 0, 5), 90, 230, 1.15), "bicho"),
    "ceu-2": (720, 330, lambda: nuvem(360, 72, 1.05) + nuvem(120, 216, .75) + nuvem(590, 262, .8) + g(passaros(7, 0, 3), 540, 110, 1.3) + g(passaros(9, 0, 4), 250, 205, 1.25), "bicho"),
}
OBJETOS |= {f"conq-{n}": (144, 144, lambda fn=fn: _peca(fn()), "bicho") for n, fn in CONQUISTAS.items()}

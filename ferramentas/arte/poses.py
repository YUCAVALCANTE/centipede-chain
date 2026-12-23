"""As poses dos três bichos nos retratos de fala (240 x 240), usadas conforme o momento da lição.

feliz: a pessoa acertou. susto: errou ou se surpreendeu. olha: o bicho examina uma peça, nas bancadas.
Cada pose é o que o animal faz de verdade: a lacraia ergue a frente do corpo, enrola-se em espiral para se proteger e
tateia com as antenas; o caracol estica o pescoço, recolhe-se na concha e baixa a cabeça; o ouriço levanta o focinho,
encolhe-se e fareja o chão.
"""
from bichos import _antena, cabeca, cauda, concha, ourico, palpos, pata, segmento
from ornato import folha
from pincel import *  # noqa: F401,F403


def poe(s, cx, cy, x, y, k=1, rot=0, espelho=False):
    """Põe o desenho com o ponto (cx, cy) dele em (x, y), girado e em escala."""
    return g(g(s, -cx, -cy), x, y, k, espelho, rot)


def _corpo(pontos, k, cab, giro_cab, k_cab=None, patas=True, antes=""):
    """Lacraia por um caminho: um segmento em cada ponto, virado para o seguinte, e a cabeça no fim."""
    todos = pontos + [cab]
    ang = [math.degrees(math.atan2(todos[i + 1][1] - todos[i][1], todos[i + 1][0] - todos[i][0])) for i in range(len(pontos))]
    longe = "".join(poe(pata(), 12, 14, x + 14 * k * math.cos(math.radians(a)), y + 14 * k * math.sin(math.radians(a)), k * .95, a - 10) for (x, y), a in zip(pontos, ang)) if patas else ""
    meio = "".join(poe(segmento(), 48, 42, x, y, k, a) for (x, y), a in zip(pontos, ang))
    perto = "".join(poe(pata(), 12, 14, x - 20 * k * math.sin(math.radians(a)) - 8 * k, y + 20 * k * math.cos(math.radians(a)), k, a) for (x, y), a in zip(pontos, ang)) if patas else ""
    return antes + longe + meio + poe(cabeca(), 26, 92, *cab, k_cab or k * .96, giro_cab) + perto


def peca_no_chao(x, y, lado=66, giro=-4):
    """Uma peça de azulejo em pé, encostada no próprio calço."""
    p = [(0, 0), (66, 0), (66, 66), (0, 66)]
    s = mancha([(60, 60), (86, 66), (70, 70), (40, 70)], .5) + forma(p, .03, 3.4, curva=False)
    s += "".join(folha(33 + 4 * math.cos(a), 33 + 4 * math.sin(a), a, 1.25, .8 if k % 2 else .45) for k, a in enumerate([j * math.pi / 4 for j in range(8)]))
    return poe(s + contorno([(5, 5), (61, 5), (61, 61), (5, 61)], 1.6, .7, False), 33, 66, x, y, lado / 66, giro)


def centipede_feliz():
    return _corpo([(-6, 172), (28, 172), (60, 163), (82, 140), (90, 110)], .62, (95, 90), -12, .62)


def _achata(s, cx, cy, x, y, kx, ky, rot=0):
    """Como o poe, com larguras diferentes na horizontal e na vertical: kx negativo vira o desenho para a esquerda."""
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f}) scale({kx:.3f} {ky:.3f}) translate({-cx} {-cy})">{s}</g>'


def centipede_susto():
    """Enrolada no chão, vista de lado: o corpo dá a volta por trás, a cauda sobra à esquerda e a cabeça descansa por cima da roda."""
    k, n = .46, 17

    def volta(i):
        t = i / n
        a = math.radians(150 - 392 * t)
        dentro = max(0, t - .72) / .28
        return 130 + (55 - 17 * dentro) * math.cos(a), 162 + (31 - 11 * dentro) * math.sin(a) - 30 * dentro ** 1.2, math.sin(a)
    pts = [volta(i) for i in range(n + 1)]
    sombra = mancha([(18, 196), (60, 180), (130, 176), (206, 182), (228, 198), (196, 217), (120, 224), (48, 218)], .5, op=.75)
    itens = []
    for i in range(n):
        (x, y, z), (u, v, _) = pts[i], pts[i + 1]
        dx, dy = u - x, v - y
        lado = -1 if dx < 0 else 1
        larg = k * max(.62, min(1, abs(dx) / (math.hypot(dx, dy) or 1)))
        rot = math.degrees(math.atan2(dy * lado, abs(dx))) * .55
        a = math.radians(150 - 392 * i / n)  # cada par de patas aponta para fora da roda, também atrás e dos lados
        s = "" if i > 13 else poe(pata(), 12, 14, x + 7 * math.cos(a), y + 8 * math.sin(a) + 3, .42 if math.sin(a) > .3 else .34, math.degrees(math.atan2(math.sin(a) * (.8 if math.sin(a) > 0 else .5), math.cos(a))) - 56)
        itens.append((y if i <= 12 else 900 + i, s + _achata(segmento(), 48, 42, x, y, larg * lado, k, rot)))
    x, y, _ = pts[0]
    itens.append((y - 1, _achata(cauda(), 138, 42, x - 4, y - 1, .43, .43, -6)))
    x, y, _ = pts[n]
    halo = mancha([(x - 9, y - 18), (x + 22, y - 19), (x + 50, y - 13), (x + 58, y), (x + 57, y + 17), (x + 40, y + 27), (x + 18, y + 22), (x - 7, y + 12)], 0)
    # as antenas nascem na testa e passam por cima da roda, com um fio de esmalte em volta para não se perderem nela
    fios = [[(x + 44, y - 10), (x + 52, y - 30), (x + 66, y - 50), (x + 84, y - 60)], [(x + 38, y - 13), (x + 41, y - 36), (x + 37, y - 58), (x + 24, y - 74)]]
    antenas = "".join(traco(q, 8, 0, ponta=.6) for q in fios) + "".join(_antena(q, w, d, c) for q, w, d, c in zip(fios, (3.6, 4.2), (.7, .95), (.2, .08)))
    itens.append((999, halo + _achata(cabeca(antenas=False), 26, 92, x, y, .56, .56, 8) + antenas))
    return sombra + "".join(s for _, s in sorted(itens, key=lambda q: q[0]))


def centipede_olha():
    sombra = mancha([(-10, 206), (50, 201), (112, 204), (130, 210), (60, 217), (-10, 216)], .55, op=.8)
    return sombra + peca_no_chao(192, 212) + _corpo([(-14, 160), (22, 155), (56, 161)], .72, (80, 170), 6, .58)


def _pe(pe, faixas=True):
    s = forma(pe, .16, 3.4)
    y = max(p[1] for p in pe)
    return s + recorte(pe, mancha([(0, y - 14), (110, y - 16), (240, y - 20), (240, y + 10), (0, y + 10)], .5, op=.8)) + contorno(pe, 3.2, .96)


def _tentaculo(a, b, c, w=7, olho=True):
    s = traco([a, b, c], w, .32, ponta=.55) + traco([(a[0] - 3, a[1]), (b[0] - 3, b[1]), (c[0] - 3, c[1] + 2)], 2.4, .95, ponta=.4)
    if olho:
        x, y = c
        s += mancha([(x - 6, y - 1), (x, y - 7), (x + 7, y - 1), (x + 1, y + 6)], 1) + mancha([(x - 2, y - 4), (x + 1, y - 4), (x + 1, y - 1), (x - 2, y - 1)], 0)
    return s


def _pregas(x, y, dx, dy, n):
    return "".join(traco([(x + k * dx, y + k * dy), (x - 6 + k * dx, y + 9 + k * dy)], 2.2, .55) for k in range(n))


def caco_feliz():
    """De pescoço esticado para cima, com os olhos bem altos."""
    pe = [(10, 178), (40, 162), (84, 152), (128, 148), (156, 132), (168, 100), (172, 66), (186, 50), (206, 52), (212, 70), (204, 104), (200, 142), (188, 168), (166, 180), (100, 183), (40, 183)]
    s = _tentaculo((196, 54), (208, 30), (228, 12), 6) + palpos(210, 82) + _pe(pe) + _pregas(190, 92, -2.5, 13, 6)
    s += _tentaculo((182, 54), (178, 26), (186, -4)) + traco([(207, 66), (201, 74), (190, 76)], 2.2, .9)
    return poe(s + poe(concha(), 100, 158, 100, 158, 1, -6), 120, 182, 116, 218, .84)


def caco_susto():
    """Recolhido: só a testa e as pontas dos olhos ficam para fora da concha."""
    pe = [(70, 178), (100, 160), (140, 150), (170, 142), (194, 142), (207, 154), (202, 171), (180, 181), (110, 183)]
    s = _tentaculo((198, 148), (206, 136), (218, 128), 6) + palpos(205, 163) + _pe(pe) + _pregas(188, 156, -9, 2, 4) + _tentaculo((188, 146), (189, 130), (196, 116))
    return poe(s + poe(concha(), 100, 158, 104, 170, 1.04, 7), 120, 182, 124, 218, .9)


def caco_olha():
    """De cabeça baixa, com os olhos esticados para a peça."""
    pe = [(6, 178), (34, 162), (80, 152), (124, 148), (150, 146), (172, 138), (190, 142), (198, 156), (192, 172), (174, 181), (100, 183), (36, 183)]
    s = _tentaculo((186, 146), (200, 130), (212, 112), 6) + palpos(196, 162) + _pe(pe) + _pregas(178, 150, -11, 2, 6) + _tentaculo((174, 142), (182, 122), (194, 104))
    return peca_no_chao(204, 216, 52) + poe(s + concha(), 120, 182, 96, 218, .72)


def ouri_feliz():
    return poe(ourico(-15), 130, 188, 122, 226, .8)


def ouri_susto():
    """Em meia bola: os espinhos em pé para todos os lados, e só a ponta do focinho e as unhas escapam embaixo."""
    r = random.Random(11)
    cx, cy = 118, 206
    s = mancha([(14, 208), (70, 200), (170, 200), (226, 208), (200, 219), (120, 223), (40, 219)], .55, op=.8)
    corpo = [(cx + 74 * math.cos(a), cy - 96 * math.sin(a)) for a in [math.pi * j / 10 for j in range(11)]] + [(cx - 40, cy + 6), (cx + 40, cy + 6)]
    s += forma(corpo, .62, 3)
    for camada in range(8):
        n = 30 - camada * 2
        for j in range(n):
            a = math.pi * (j + .5 * (camada % 2)) / (n - 1) + r.uniform(-.04, .04)
            if a > math.pi:
                continue
            q = 1 - camada * .115
            x, y = cx + 74 * q * math.cos(a), cy - 96 * q * math.sin(a)
            b = a + r.uniform(-.16, .16)
            L = 31 - camada * 1.4
            s += traco([(x, y), (x + L * .5 * math.cos(b), y - L * .5 * math.sin(b)), (x + L * math.cos(b), y - L * math.sin(b))], 4.8, .95 if (j + camada) % 3 else .78, ponta=.1)
            s += traco([(x + 4 * math.cos(b), y - 4 * math.sin(b)), (x + L * .55 * math.cos(b), y - L * .55 * math.sin(b))], 1.5, .05)
    for j in range(34):  # o miolo da bola, com espinhos deitados até o chão
        x, y = 84 + (j % 9) * 8 + r.uniform(-3, 3), 170 + (j // 9) * 10 + r.uniform(-2, 2)
        b = math.pi / 2 + (118 - x) * .012 + r.uniform(-.2, .2)
        s += traco([(x, y + 8), (x + 10 * math.cos(b), y + 8 - 10 * math.sin(b)), (x + 22 * math.cos(b), y + 8 - 22 * math.sin(b))], 4.6, .95 if j % 3 else .78, ponta=.12) + traco([(x + 2 * math.cos(b), y + 6), (x + 12 * math.cos(b), y + 8 - 12 * math.sin(b))], 1.4, .05)
    # a cara recolhida: testa de espinhos por cima, olho apertado e o focinho para o chão
    cara = [(146, 176), (164, 170), (182, 180), (196, 196), (203, 207), (194, 214), (172, 213), (150, 208), (140, 194)]
    s += forma(cara, .10, 3) + mancha([(194, 201), (202, 200), (207, 207), (202, 214), (194, 211)], 1) + mancha([(198, 203), (201, 203), (201, 205), (198, 205)], .1)
    s += traco([(168, 192), (175, 196), (183, 194)], 3.2, .96, ponta=.4) + "".join(traco([(156 + j * 6, 200 + j % 2 * 4), (150 + j * 6, 206 + j % 2 * 3)], 1.8, .5) for j in range(5))
    for j in range(9):
        x, y = 138 + j * 5.6, 180 - 9 * math.sin(j / 8 * math.pi) + j * .8
        s += traco([(x, y + 6), (x + 5, y - 8), (x + 9 + j, y - 21 + j * 1.6)], 4.8, .95, ponta=.12) + traco([(x + 1, y + 3), (x + 5, y - 7)], 1.5, .05)
    # unhas das patas dobradas
    for x in (84, 124):
        s += forma([(x, 206), (x + 14, 203), (x + 27, 209), (x + 25, 217), (x + 4, 217)], .24, 2.6) + "".join(traco([(x + 14 + j * 6, 209), (x + 18 + j * 6, 218)], 2.6, .95, ponta=.3) for j in range(3))
    return s


def ouri_olha():
    return peca_no_chao(208, 222, 46) + poe(ourico(14), 130, 188, 92, 226, .7)


POSES = {f"{b}-{p}": globals()[f"{b}_{p}"] for b in ("centipede", "caco", "ouri") for p in ("feliz", "susto", "olha")}

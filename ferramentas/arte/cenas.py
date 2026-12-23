"""Os dez lugares da vila e a paisagem de abertura, pintados como painéis de azulejo.

Cada lugar é um painel de 20 x 8 azulejos (1440 x 576); no celular aparece o miolo de 10 x 8 (x de 360 a 1080), por isso
o assunto fica sempre no meio. A luz vem da esquerda: paredes claras à esquerda, sombra e hachura à direita.
"""
import math
from pincel import *  # noqa: F401,F403

W, H = 1440, 576


# ---------- natureza ----------
def ceu(y=330, seed=1):
    r = random.Random(seed)
    s = "".join(mancha([(r.uniform(-60, W), yy), (r.uniform(300, W), yy - 7), (r.uniform(700, W + 80), yy + 4), (r.uniform(300, W), yy + 13)], r.uniform(.05, .13), op=.8)
                for yy in range(24, y, 25))
    return s


NUVENS = [
    [(-124, 14), (-100, -8), (-66, -12), (-44, -38), (0, -48), (34, -30), (62, -34), (90, -12), (128, 0), (136, 14), (40, 20), (-60, 20)],
    [(-132, 16), (-112, -2), (-74, -8), (-40, -20), (0, -16), (26, -34), (64, -46), (94, -24), (112, -4), (134, 6), (130, 18), (30, 20), (-70, 21)],
    [(-90, 15), (-84, -10), (-58, -22), (-34, -46), (-4, -40), (22, -58), (56, -42), (66, -18), (92, -8), (98, 12), (40, 20), (-40, 20)],
    [(-142, 12), (-118, 0), (-82, -4), (-58, -22), (-24, -18), (6, -26), (44, -12), (76, -18), (108, -4), (146, 4), (140, 15), (60, 18), (-60, 18)],
]


def nuvem(x, y, k=1):
    """Nuvem de pincel: contorno inteiro, copa irregular sem volutas e sombra em pinceladas por dentro. São quatro
    silhuetas; o lugar em que ela fica escolhe a dela, e assim duas vizinhas não saem iguais."""
    p = NUVENS[int(x // 10 + y) % 4]
    s = mancha(p, 0) + recorte(p, mancha([(-140, 6), (-40, 0), (30, -8), (150, -4), (150, 40), (-140, 40)], .13)
                              + "".join(traco([(a, b), (a + c * .5, b + 3), (a + c, b - 1)], 4, .26) for a, b, c in ((-96, 9, 70), (-10, 4, 84), (40, -10, 66), (-46, -10, 40), (70, 10, 50))))
    return g(s + contorno(p, 2.6, .55), x, y, k)


def passaros(x, y, n=4):
    """Bando de andorinhas em formação solta: cada uma com tamanho e altura próprios."""
    r = random.Random(x)
    s = ""
    for i in range(n):
        k = r.uniform(.7, 1.25)
        px, py = x + i * 46 + r.uniform(-8, 8), y + abs(i - n // 2) * 17 + r.uniform(-5, 5)
        s += g(traco([(-17, -5), (-8, -9), (0, 0)], 3, .82, ponta=.1) + traco([(0, 0), (9, -11), (20, -8)], 3, .82, ponta=.1) + traco([(-2, 0), (4, 3)], 3.4, .85), px, py, k)
    return s


def monte(pts, d=.2, w=2.6, linha=.7, riscos=26, seed=2):
    """Monte que desce até a beirada; pts é a linha da crista, da esquerda para a direita."""
    r = random.Random(seed)
    c = suave(pts)
    area = c + [(pts[-1][0], H + 30), (pts[0][0], H + 30)]
    s = mancha(area, 0, False) + mancha(area, d, False)
    dentro = ""
    for _ in range(riscos):
        x, y = c[r.randrange(len(c))]
        y += r.uniform(8, 120)
        dentro += traco([(x, y), (x + r.uniform(16, 34), y + r.uniform(1, 7)), (x + r.uniform(40, 74), y + r.uniform(6, 18))], 2, d + .26)
    # sombra do lado direito das ondulações
    for k in range(len(c) - 14, 0, -13):
        x, y = c[k]
        x2, y2 = c[k + 9]
        if y2 > y + 3:
            dentro += "".join(traco([(x - 6 - j * 7, y + 9 + j * 9), ((x + x2) / 2 - j * 6, (y + y2) / 2 + 9 + j * 9), (x2 - j * 5, y2 + 9 + j * 9)], 4.6 - j * .6, d + .2) for j in range(4))
    return s + recorte(area, dentro, False) + traco(c[::4] + [c[-1]], w, linha, ponta=.5)


def cipreste(x, y, h=120):
    p = [(x, y - h), (x + h * .10, y - h * .6), (x + h * .13, y - h * .25), (x + h * .06, y - 4), (x - h * .06, y - 4), (x - h * .13, y - h * .25), (x - h * .09, y - h * .62)]
    s = mancha([(x - h * .2, y + 2), (x, y - 3), (x + h * .28, y + 1), (x + h * .1, y + 6)], .5, op=.7) + traco([(x, y + 3), (x, y - h * .1)], 7, .95) + forma(p, .55, 2.6)
    s += recorte(p, mancha([(x + 2, y - h), (x + h * .2, y - h * .5), (x + h * .15, y), (x + 3, y)], .84)
                 + "".join(traco([(x - h * .11 + (k % 5) * h * .05, y - h * .1 - k * h * .055), (x - h * .10 + (k % 5) * h * .05, y - h * .2 - k * h * .055)], 2, .95 if k % 2 else .12) for k in range(15)))
    return s + contorno(p, 2.6, .97)


def oliveira(x, y, k=1, seed=1):
    """Árvore de copa em tufos: massas de folha com pinceladas, tronco torcido."""
    r = random.Random(seed)
    s = mancha([(-46, 3), (0, -3), (56, 2), (30, 9), (-20, 9)], .5, op=.7)
    s += forma([(-22, 4), (-9, -4), (-6, -26), (-16, -48), (-4, -44), (0, -60), (6, -46), (18, -54), (8, -26), (11, -4), (24, 4), (6, 2)], .5, 2.6)
    s += traco([(-2, -4), (0, -26), (-6, -42)], 2, .95)
    tufos = [(-44, -70, 30), (-16, -96, 34), (22, -92, 32), (46, -66, 27), (2, -66, 32)]
    for tx, ty, R0 in tufos:
        p = [(tx + R0 * (1 + r.uniform(-.16, .16)) * math.cos(a) * 1.12, ty + R0 * (1 + r.uniform(-.16, .16)) * math.sin(a) * .8) for a in [i * math.pi / 5 for i in range(10)]]
        s += mancha(p, 0) + mancha(p, .32) + recorte(p, mancha([(tx - R0, ty + 4), (tx + R0 * 1.3, ty - 6), (tx + R0 * 1.3, ty + R0), (tx - R0, ty + R0)], .62))
        for _ in range(17):
            a, q = r.uniform(0, 6.28), r.uniform(.1, 1.06)
            fx, fy = tx + R0 * 1.12 * q * math.cos(a), ty + R0 * .8 * q * math.sin(a)
            s += traco([(fx - 5, fy + 3), (fx, fy - 1), (fx + 6, fy - 2)], 4, .92 if fy > ty - 3 else .55, ponta=.1)
    return g(s, x, y, k)


def tufo(x, y, k=1):
    return "".join(traco([(x + i * 4 * k, y), (x + (i * 5 - 2) * k, y - 9 * k), (x + i * 9 * k, y - (20 - abs(i) * 4) * k)], 3 * k, .85, ponta=.1) for i in range(-2, 3))


def relva(x0, x1, y0, y1, n=30, seed=3, d=.6):
    r = random.Random(seed)
    s = ""
    for _ in range(n):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        s += tufo(x, y, r.uniform(.45, .8)) if r.random() < .4 else traco([(x, y), (x + 16, y + 2), (x + 34, y)], 2.2, d)
    return s


def caminho_chao(pts_e, pts_d):
    p = suave(pts_e) + suave(pts_d)[::-1]
    s = mancha(p, 0, False) + mancha(p, .05, False) + traco(suave(pts_e)[::3], 2.6, .7, ponta=.4) + traco(suave(pts_d)[::3], 2.6, .7, ponta=.4)
    return s


def agua(x0, y0, x1, y1, d=.38, n=40, seed=5):
    r = random.Random(seed)
    p = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    s = mancha(p, 0, False) + mancha(p, d, False)
    dentro = ""
    for _ in range(n):
        x, y = r.uniform(x0, x1), r.uniform(y0 + 4, y1)
        c = r.uniform(20, 60) * (.6 + (y - y0) / (y1 - y0 + 1))
        dentro += traco([(x, y), (x + c * .3, y - 4), (x + c * .6, y + 2), (x + c, y - 2)], 2.8, r.choice([.05, .7, .8]))
    return s + recorte(p, dentro, False)


# ---------- construção ----------
def telhado(x, y, w, h, beiral=12, d=.52, seed=1):
    """Telhado de quatro águas visto de frente, com fiadas de telha."""
    p = [(x - beiral, y), (x + w * .16, y - h), (x + w * .84, y - h), (x + w + beiral, y)]
    s = mancha(p, 0, False) + mancha(p, d, False)
    dentro = mancha([(x + w * .62, y - h), (x + w + beiral, y - h), (x + w + beiral, y), (x + w * .72, y)], min(.9, d + .28), False, op=.7)
    n = max(5, int(w / 13))
    for k in range(n + 1):
        t = k / n
        dentro += traco([(x + w * (.16 + .68 * t), y - h), (x + (w + 2 * beiral) * t - beiral, y)], 2.4, .93, False, ponta=.5)
    for j in range(1, max(2, int(h / 14))):
        yy = y - h + j * 14
        for k in range(n):
            t = (k + .5) / n
            q = (yy - (y - h)) / h
            xx = (x + w * (.16 + .68 * t)) * (1 - q) + (x + (w + 2 * beiral) * t - beiral) * q
            dentro += traco([(xx - 4, yy - 1), (xx, yy + 3), (xx + 4, yy - 1)], 2, .93)
    s += recorte(p, dentro, False) + contorno(p, 3, .97, False)
    # beiral: fiada de telhas em meia-cana
    for k in range(n):
        t0 = x - beiral + (w + 2 * beiral) * k / n
        t1 = x - beiral + (w + 2 * beiral) * (k + 1) / n
        s += traco([(t0, y), ((t0 + t1) / 2, y + 6), (t1, y)], 2.8, .95)
    return s


def janela(x, y, w=26, h=36, arco=False, luz=False):
    p = [(x, y), (x + w, y), (x + w, y - h), (x, y - h)] if not arco else [(x, y), (x + w, y), (x + w, y - h * .72), (x + w * .8, y - h * .94), (x + w / 2, y - h), (x + w * .2, y - h * .94), (x, y - h * .72)]
    m = 5
    s = mancha([(x - m, y + m), (x + w + m, y + m), (x + w + m, y - h - m), (x - m, y - h - m)], .22, False) if not arco else ""
    s += mancha(p, .06 if luz else .86, False) + contorno(p, 2.6, .96, False)
    s += traco([(x + w / 2, y), (x + w / 2, y - h)], 2.2, .9 if luz else .1, False, ponta=.7) + traco([(x, y - h * .5), (x + w, y - h * .5)], 2.2, .9 if luz else .1, False, ponta=.7)
    s += traco([(x - m - 2, y + m), (x + w + m + 2, y + m)], 4, .92, False, ponta=.7)
    return s


def porta(x, y, w=38, h=72, d=.72, arco=True):
    p = [(x, y), (x, y - h * .7), (x + w * .16, y - h * .92), (x + w / 2, y - h), (x + w * .84, y - h * .92), (x + w, y - h * .7), (x + w, y)] if arco else [(x, y), (x, y - h), (x + w, y - h), (x + w, y)]
    fora = [(x + (a - x - w / 2) * 1.24 + w / 2, y + (b - y) * 1.09) for a, b in p]
    s = mancha(fora, .12, False) + contorno(fora, 2.4, .85, False) + mancha(p, d, False)
    s += recorte(p, "".join(traco([(x + w * k / 4, y), (x + w * k / 4, y - h)], 2, .97, False, ponta=.7) for k in range(1, 4)) + mancha([(x + w * .6, y), (x + w, y), (x + w, y - h), (x + w * .6, y - h)], .9, False, op=.5), False)
    return s + contorno(p, 2.8, .97, False) + mancha([(x + w * .72, y - h * .42), (x + w * .8, y - h * .46), (x + w * .84, y - h * .40), (x + w * .76, y - h * .36)], 0)


def parede(x, y, w, h, d=.03, lado=0, barra=True):
    """Parede caiada; lado > 0 desenha a face em sombra à direita."""
    p = [(x, y), (x + w, y), (x + w, y - h), (x, y - h)]
    s = mancha(p, 0, False) + mancha(p, d, False)
    dentro = mancha([(x + w * .78, y), (x + w, y), (x + w, y - h), (x + w * .86, y - h)], .2, False, op=.8) + mancha([(x, y - h), (x + w, y - h), (x + w, y - h + 15), (x, y - h + 11)], .36, False, op=.8)
    if barra:
        dentro += mancha([(x, y), (x + w, y), (x + w, y - min(20, h * .2)), (x, y - min(20, h * .2))], .5, False)
    s += recorte(p, dentro, False) + contorno(p, 3, .95, False)
    if lado:
        q = [(x + w, y), (x + w + lado, y - lado * .22), (x + w + lado, y - h - lado * .02), (x + w, y - h)]
        s += mancha(q, 0, False) + mancha(q, .34, False) + recorte(q, hachura(x + w - 10, y - h, x + w + lado + 60, y + 6, 9, -62, 2, .62), False) + contorno(q, 2.8, .95, False)
    return s


def casa(x, y, w=150, h=96, th=52, jan=2, por=True, lado=0, livro=False, seed=1, chamine=False):
    s = ""
    if chamine:
        s += forma([(x + w * .7, y - h - th - 16), (x + w * .7 + 20, y - h - th - 16), (x + w * .7 + 20, y - h - th * .4), (x + w * .7, y - h - th * .4)], .16, 2.6, curva=False)
        s += traco([(x + w * .7 - 4, y - h - th - 16), (x + w * .7 + 24, y - h - th - 16)], 5, .95, False)
    s += parede(x, y, w, h, lado=lado)
    px = x + w * .12
    if por:
        s += porta(px, y, w * .22, h * .72)
    for k in range(jan):
        s += janela(x + w * (.48 + .25 * k), y - h * .32, w * .14, h * .36)
    s += telhado(x, y - h, w + lado * .6, th, seed=seed)
    if livro:
        s += livro_aberto(x + w * .68, y - h * .30, .5)
    return s


def torre(x, y, w=80, h=230, sino=True):
    s = parede(x, y, w, h, lado=w * .3)
    for k in range(6):
        for q in (x + 2, ):
            s += mancha([(q, y - 26 - k * 30), (q + 14 - (k % 2) * 5, y - 26 - k * 30), (q + 14 - (k % 2) * 5, y - 40 - k * 30), (q, y - 40 - k * 30)], .3, False)
    s += ''.join(traco([(x + 24 + (k * 17) % int(w * .45), y - 30 - k * 14), (x + 24 + (k * 17) % int(w * .45) + 12, y - 30 - k * 14), (x + 24 + (k * 17) % int(w * .45) + 12, y - 24 - k * 14)], 1.8, .5, False) for k in range(int(h * .5 / 14)))
    s += traco([(x - 6, y - h * .68), (x + w * 1.32, y - h * .69)], 5, .92, False)
    p = [(x + w * .22, y - h * .72), (x + w * .22, y - h * .86), (x + w * .5, y - h * .95), (x + w * .78, y - h * .86), (x + w * .78, y - h * .72)]
    s += mancha(p, .12) + contorno(p, 2.8, .97)
    if sino:
        cx, by = x + w * .5, y - h * .755
        s += recorte(p, traco([(cx - w * .3, by - w * .37), (cx + w * .3, by - w * .37)], 4, .95, False))
        s += mancha([(cx - w * .17, by), (cx - w * .12, by - w * .08), (cx - w * .1, by - w * .24), (cx, by - w * .33), (cx + w * .1, by - w * .24), (cx + w * .12, by - w * .08), (cx + w * .17, by)], .88)
        s += mancha([(cx - 2.6, by), (cx + 2.6, by), (cx + 2.6, by + 5), (cx - 2.6, by + 5)], .95) + traco([(cx - w * .05, by - w * .22), (cx - w * .06, by - w * .08)], 2, .1)
    q = [(x - 10, y - h), (x + w * .52, y - h - w * .92), (x + w * 1.36, y - h - 4)]
    s += forma(q, .55, 3.2, curva=False) + recorte(q, mancha([(x + w * .52, y - h - w), (x + w * 1.5, y - h - w), (x + w * 1.5, y), (x + w * .8, y - h)], .84, False)
              + "".join(traco([(x + w * .52, y - h - w * .92), (x - 10 + k * w * .19, y - h)], 2, .95, False) for k in range(8)), False)
    s += contorno(q, 3, .97, False) + traco([(x + w * .52, y - h - w * .92), (x + w * .52, y - h - w * 1.3)], 4, .95) + traco([(x + w * .52 - 2, y - h - w * 1.24), (x + w * .52 + 24, y - h - w * 1.18)], 6, .95)
    return s


def livro_aberto(x, y, k=1, linhas=True):
    e = [(0, 0), (-24, -9), (-58, -6), (-60, -52), (-26, -56), (0, -46)]
    d_ = [(0, 0), (24, -9), (58, -6), (60, -52), (26, -56), (0, -46)]
    s = mancha([(-66, 4), (0, 10), (66, 4), (62, -10), (-62, -10)], .85, False)
    for p, dd in ((e, .02), (d_, .14)):
        s += forma(p, dd, 3.4)
    s += traco([(0, 2), (0, -46)], 3.6, .95)
    if linhas:
        for j in range(4):
            for lado in (-1, 1):
                s += traco([(lado * 10, -40 + j * 9), (lado * 30, -47 + j * 9), (lado * 50, -44 + j * 9)], 2.6, .72)
    return g(s, x, y, k)


def jarro(x, y, k=1, d=.4):
    p = [(-14, 0), (-22, -22), (-24, -42), (-12, -58), (-12, -70), (12, -70), (12, -58), (24, -42), (22, -22), (14, 0)]
    s = forma(p, d, 3) + recorte(p, mancha([(6, -80), (30, -80), (30, 4), (2, 4)], .7, op=.8) + traco([(-26, -34), (0, -29), (26, -34)], 4, .95) + traco([(-26, -44), (0, -39), (26, -44)], 2.4, .95) + mancha([(-14, -52), (-6, -54), (-8, -38), (-16, -36)], 0))
    return g(s + contorno(p, 3, .97) + traco([(-14, -70), (0, -73), (14, -70)], 4, .97), x, y, k)


def muro(x0, x1, y, h=46):
    p = [(x0, y), (x1, y), (x1, y - h), (x0, y - h)]
    s = mancha(p, 0, False) + mancha(p, .1, False)
    r = random.Random(int(x0))
    dentro = ""
    for j in range(3):
        x = x0 - r.uniform(0, 30)
        while x < x1:
            c = r.uniform(26, 50)
            dentro += contorno([(x, y - j * h / 3), (x + c, y - j * h / 3), (x + c, y - (j + 1) * h / 3), (x, y - (j + 1) * h / 3)], 1.8, .5, False)
            x += c
    return s + recorte(p, dentro, False) + traco([(x0, y - h), ((x0 + x1) / 2, y - h - 2), (x1, y - h)], 5, .93, ponta=.6) + traco([(x0, y), (x1, y)], 2.6, .9, ponta=.6)


def calcada(y0, seed=4, d=.08):
    """Chão de pedra até a beirada, com pedras maiores perto de quem olha."""
    r = random.Random(seed)
    s = mancha([(-10, y0), (W + 10, y0), (W + 10, H + 10), (-10, H + 10)], 0, False) + mancha([(-10, y0), (W + 10, y0), (W + 10, H + 10), (-10, H + 10)], d, False)
    y, h = y0, 11
    while y < H:
        x = -r.uniform(0, 60)
        while x < W:
            c = h * r.uniform(2.4, 4)
            if h < 34 and r.random() < .16:
                s += mancha([(x + 3, y + 2), (x + c - 3, y + 2), (x + c - 4, y + h - 2), (x + 4, y + h - 2)], .26, op=.8)
            s += traco([(x + c, y + 1), (x + c + r.uniform(-4, 4), y + h)], 2, .5) if r.random() < .8 else ""
            x += c
        s += traco([(-10, y), (W * .3, y + r.uniform(-2, 2)), (W * .7, y + r.uniform(-2, 2)), (W + 10, y)], 2.2, .55, ponta=.8)
        y += h
        h *= 1.3
    return s


# ---------- os dez lugares ----------
def c01():  # Ledger: a Casa do Livro
    s = ceu(seed=1) + nuvem(250, 110, .9) + nuvem(1130, 86, 1.1) + passaros(840, 96)
    s += monte([(-20, 330), (180, 270), (420, 318), (700, 262), (980, 316), (1220, 256), (1460, 318)], .16, linha=.5)
    s += monte([(-20, 400), (300, 372), (760, 392), (1200, 366), (1460, 398)], .3, seed=5)
    s += cipreste(306, 420, 150) + cipreste(356, 428, 116) + casa(60, 430, 170, 96, 50, chamine=True) + casa(1150, 430, 180, 100, 52, seed=3)
    s += oliveira(1096, 440, 1.05, 4)
    s += calcada(430)
    # a casa: alpendre com colunas e o livro no púlpito
    s += parede(470, 452, 420, 188, lado=70) + telhado(470, 264, 470, 84, 16)
    s += "".join(janela(500 + k * 0, 360, 44, 62) for k in range(1)) + janela(816, 360, 44, 62)
    p = [(596, 452), (596, 336), (616, 304), (680, 288), (744, 304), (764, 336), (764, 452)]
    s += mancha(p, .8, False) + contorno(p, 4, .97, False) + contorno([(x + (6 if x > 680 else -6 if x < 680 else 0) * 2, y - (9 if y < 452 else 0)) for x, y in p], 2.6, .85, False)
    s += recorte(p, mancha([(600, 452), (640, 330), (720, 330), (760, 452)], .52, op=.8), False)
    s += forma([(662, 462), (698, 462), (692, 402), (668, 402)], .3, 3, curva=False) + forma([(640, 470), (720, 470), (708, 458), (652, 458)], .42, 3, curva=False)
    s += livro_aberto(680, 408, 1.05)
    s += jarro(566, 474, .8) + jarro(806, 476, .92, .5)
    s += relva(20, 420, 470, 560, 5, 2) + tufo(1010, 470) + tufo(420, 462, .9)
    return s


def forno(x, y, k=1):
    cup = [(-92, 0), (-96, -60), (-70, -118), (0, -142), (70, -118), (96, -60), (92, 0)]
    s = forma([(-18, -130), (-14, -186), (14, -186), (18, -130)], .3, 3, curva=False) + traco([(-20, -186), (20, -186)], 6, .95, False)
    s += forma(cup, .2, 3.6) + recorte(cup, mancha([(24, -150), (110, -110), (110, 10), (50, 10)], .46, op=.85) + "".join(traco([(-100, -j * 20), (0, -j * 20 - 8), (100, -j * 20)], 2, .55) for j in range(1, 7))
                                       + "".join(traco([(-84 + i * 28 + (j % 2) * 14, -j * 20 - 6), (-84 + i * 28 + (j % 2) * 14, -j * 20 - 26)], 1.8, .5) for i in range(7) for j in range(6)))
    boca = [(-34, 0), (-36, -34), (-20, -58), (0, -64), (20, -58), (36, -34), (34, 0)]
    s += mancha(boca, .95) + contorno([(a * 1.24, b * 1.14) for a, b in boca], 3, .92)
    s += mancha([(-24, 0), (-22, -14), (-14, -24), (-12, -14), (-4, -40), (4, -22), (10, -30), (14, -14), (22, -20), (24, 0)], .3) + mancha([(-14, 0), (-10, -10), (-3, -26), (3, -11), (9, -16), (14, 0)], .04) + traco([(-28, -2), (0, -5), (28, -2)], 6, .7)
    return g(s + contorno(cup, 3.4, .97), x, y, k)


def azulejo_solto(x, y, L, m, d=.05, rot=0):
    """Peça avulsa com motivo (m de 0 a 3)."""
    q = L / 2
    s = forma([(-q, -q), (q, -q), (q, q), (-q, q)], d, 2.8, curva=False)
    if m == 0:
        for a in range(4):
            c, n = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2)
            s += mancha([(0, 0), (q * .55 * c - q * .28 * n, q * .55 * n + q * .28 * c), (q * .86 * c, q * .86 * n), (q * .55 * c + q * .28 * n, q * .55 * n - q * .28 * c)], .72)
    elif m == 1:
        s += contorno([(0, -q * .8), (q * .8, 0), (0, q * .8), (-q * .8, 0)], 4, .85, False) + mancha([(0, -q * .4), (q * .4, 0), (0, q * .4), (-q * .4, 0)], .8, False)
    elif m == 2:
        for a in range(4):
            c, n = math.cos(a * math.pi / 2 + math.pi / 4), math.sin(a * math.pi / 2 + math.pi / 4)
            s += traco([(0, 0), (q * .5 * c - q * .2 * n, q * .5 * n + q * .2 * c), (q * 1.1 * c, q * 1.1 * n)], q * .22, .85)
        s += mancha([(q * .24 * math.cos(k), q * .24 * math.sin(k)) for k in range(6)], .9)
    else:
        for cx, cy in ((-q, -q), (q, -q), (q, q), (-q, q)):
            s += recorte([(-q, -q), (q, -q), (q, q), (-q, q)], contorno([(cx + q * .8 * math.cos(k * .785), cy + q * .8 * math.sin(k * .785)) for k in range(8)], 4, .82), False)
    return g(s, x, y, 1, rot=rot)


def c02():  # Fingerprint: a olaria, onde cada peça sai com a própria marca
    s = ceu(seed=2) + nuvem(130, 104, 1) + nuvem(980, 120, .8)
    s += monte([(-20, 300), (260, 340), (520, 286), (860, 340), (1160, 278), (1460, 330)], .16, linha=.5, seed=3)
    s += monte([(-20, 396), (420, 376), (900, 398), (1460, 372)], .3, seed=9)
    s += oliveira(140, 440, 1.2, 2) + oliveira(1310, 436, 1.25, 7) + cipreste(1200, 430, 140)
    s += calcada(434, 8)
    # fumaça
    s += "".join(traco([(502 + k * 14, 246 - k * 6), (528 + k * 16, 200 - k * 8), (500 + k * 22, 150 - k * 10), (548 + k * 24, 96 - k * 8), (540 + k * 30, 40)], 9 - k, .28) for k in range(3))
    s += forno(500, 456, 1.08)
    # telheiro com bancada e prateleiras de azulejo
    s += parede(640, 452, 330, 150, d=.18, lado=56)
    for j in range(2):
        for k in range(5):
            s += azulejo_solto(684 + k * 60, 340 + j * 58, 42, (k + j * 2) % 4)
        s += traco([(654, 366 + j * 58), (956, 366 + j * 58)], 7, .92, False, ponta=.8)
    s += telhado(640, 302, 380, 60, 18, seed=4)
    # mesa com a peça sendo carimbada
    s += forma([(724, 470), (948, 470), (962, 484), (710, 484)], .34, 3, curva=False) + "".join(forma([(x, 484), (x + 12, 484), (x + 10, 536), (x + 2, 536)], .6, 2.6, curva=False) for x in (728, 928))
    s += azulejo_solto(790, 452, 44, 2, rot=-3) + forma([(846, 470), (846, 448), (868, 442), (890, 448), (890, 470)], .6, 3) + traco([(868, 444), (868, 414)], 11, .9) + jarro(920, 471, .62)
    s += "".join(azulejo_solto(404 - k * 9, 530 - k * 13, 46, k % 4, rot=k * 4 - 6) for k in range(4)) + jarro(1060, 496, 1.05, .3) + jarro(1112, 512, .8, .55)
    return s


def c03():  # Blocks: o aqueduto, um arco apoiado no outro
    s = ceu(seed=3) + nuvem(210, 92, 1) + nuvem(760, 70, .9) + passaros(1040, 110, 5)
    s += monte([(-20, 300), (200, 250), (520, 322), (860, 270), (1180, 330), (1460, 260)], .16, linha=.5, seed=4)
    s += monte([(-20, 420), (360, 440), (720, 456), (1080, 440), (1460, 412)], .3, seed=6)
    s += oliveira(90, 440, 1, 3) + cipreste(1370, 440, 130)
    y1, L = 236, 144
    # tabuleiro com o canal de água
    corpo = [(-10, y1), (W + 10, y1), (W + 10, y1 + 34), (-10, y1 + 34)]
    for k in range(-1, 11):
        x = k * L - 20
        pil = [(x, y1 + 30), (x + 44, y1 + 30), (x + 48, 520), (x - 4, 520)]
        s += mancha(pil, 0, False) + mancha(pil, .1, False) + recorte(pil, mancha([(x + 26, y1), (x + 60, y1), (x + 60, 540), (x + 30, 540)], .4, False, op=.85)
              + "".join(traco([(x - 6, y1 + 56 + j * 26), (x + 52, y1 + 56 + j * 26)], 1.8, .55, False) for j in range(11)), False) + contorno(pil, 2.8, .93, False)
        arco = [(x + 44, y1 + 30), (x + 44, y1 + 120), (x + 52, y1 + 88), (x + 72, y1 + 62), (x + 94, y1 + 54), (x + 116, y1 + 62), (x + 136, y1 + 88), (x + L, y1 + 120), (x + L, y1 + 30)]
        s += mancha(arco, 0, False) + mancha(arco, .14, False)
        borda = suave(arco[1:-1])
        s += traco(borda[::4] + [borda[-1]], 3.4, .95, ponta=.7)
        for j in range(9):
            q = borda[j * (len(borda) - 1) // 8]
            dx, dy = q[0] - (x + 94), q[1] - (y1 + 122)
            m = math.hypot(dx, dy) or 1
            s += traco([q, (q[0] + dx / m * 18, q[1] + dy / m * 18)], 2, .8, False)
    s += mancha(corpo, 0, False) + mancha(corpo, .16, False) + "".join(traco([(k * 48 - 6, y1 + 3), (k * 48 - 6, y1 + 32)], 2, .6, False) for k in range(31))
    s += traco([(-10, y1 + 34), (W + 10, y1 + 34)], 3.4, .95, False, ponta=.9) + agua(-10, y1 - 13, W + 10, y1, .55, 26) + traco([(-10, y1 - 14), (W + 10, y1 - 14)], 3, .95, False, ponta=.9) + traco([(-10, y1), (W + 10, y1)], 3.4, .95, False, ponta=.9)
    s += monte([(-20, 500), (300, 520), (720, 504), (1160, 524), (1460, 500)], .24, riscos=30, seed=8) + relva(30, 1400, 520, 566, 26, 6)
    # tanque que recebe a água, com a bica
    s += forma([(600, 540), (612, 486), (842, 486), (854, 540)], .12, 3.4, curva=False) + agua(620, 478, 834, 492, .6, 8, 2) + contorno([(610, 476), (844, 476), (842, 492), (612, 492)], 3.2, .96, False)
    s += azulejo_solto(660, 516, 32, 2) + azulejo_solto(727, 516, 32, 0) + azulejo_solto(794, 516, 32, 1)
    return s


def c04():  # Copies: a rua das casas, cada uma com o seu livro na janela
    s = ceu(seed=4) + nuvem(150, 96, .8) + nuvem(1240, 78, 1)
    s += monte([(-20, 250), (300, 210), (700, 256), (1100, 200), (1460, 250)], .16, linha=.5, seed=7)
    s += torre(676, 330, 62, 170)
    for k, (x, y, w, h) in enumerate([(-30, 400, 170, 104), (150, 392, 150, 92), (1130, 392, 150, 96), (1290, 402, 180, 104)]):
        s += casa(x, y, w, h, 48, seed=k)
    s += calcada(398, 3)
    for k, (x, y, w, h) in enumerate([(300, 470, 176, 130), (514, 448, 164, 122), (764, 448, 164, 122), (966, 470, 178, 130)]):
        s += parede(x, y, w, h, lado=26) + porta(x + 20, y, 42, 88) + telhado(x, y - h, w + 18, 56, 13, seed=k)
        s += mancha([(x + 78, y - 42), (x + w - 14, y - 42), (x + w - 14, y - 100), (x + 78, y - 100)], .74, False) + contorno([(x + 78, y - 42), (x + w - 14, y - 42), (x + w - 14, y - 100), (x + 78, y - 100)], 3.2, .96, False)
        s += livro_aberto(x + 32 + w / 2, y - 48, .60) + traco([(x + 70, y - 40), (x + w - 6, y - 40)], 6, .94, False)
        s += jarro(x + 4 + w * .9, y + 6, .42)
    s += "".join(traco([(a, b), ((a + c) / 2, b + 26), (c, b)], 2.2, .85) for a, b, c in ((476, 356, 520), (928, 356, 972)))
    s += cipreste(720, 446, 128) + tufo(480, 486) + tufo(950, 486)
    return s


def banco(x, y, k=1):
    s = forma([(-54, -22), (54, -22), (58, -12), (-58, -12)], .2, 2.8, curva=False)
    return g(s + "".join(forma([(a, -12), (a + 12, -12), (a + 14, 6), (a - 2, 6)], .44, 2.4, curva=False) for a in (-46, 34)), x, y, k)


def c05():  # Agreement: a praça do coreto, onde a vila concorda
    s = ceu(seed=5) + nuvem(300, 74, .9) + nuvem(1120, 104, 1) + passaros(480, 120, 3)
    s += monte([(-20, 286), (320, 240), (760, 290), (1140, 236), (1460, 280)], .16, linha=.5, seed=2)
    for k, (x, w, h) in enumerate([(-40, 190, 130), (164, 170, 112), (1096, 170, 116), (1284, 200, 134)]):
        s += casa(x, 416, w, h, 54, seed=k, chamine=k % 2 == 0)
    s += oliveira(392, 424, 1.15, 5) + oliveira(1050, 424, 1.15, 6)
    s += calcada(412, 6)
    # coreto
    cx = 720
    base = [(cx - 170, 478), (cx + 170, 478), (cx + 150, 446), (cx - 150, 446)]
    s += forma([(cx - 150, 446), (cx + 150, 446), (cx + 120, 434), (cx - 120, 434)], .08, 3, curva=False)
    s += mancha([(cx - 140, 440), (cx - 130, 262), (cx + 130, 262), (cx + 140, 440)], .1, False)
    for x in (cx - 78, cx + 66):
        s += forma([(x, 440), (x + 12, 440), (x + 11, 262), (x + 1, 262)], .3, 2.2, curva=False)
    # a mesa com o livro no centro
    s += forma([(cx - 40, 440), (cx + 40, 440), (cx + 30, 398), (cx - 30, 398)], .4, 3, curva=False) + livro_aberto(cx, 396, .82)
    s += "".join(traco([(cx - 142 + k * 15, 444), (cx - 142 + k * 15, 408)], 2.8, .9, False) for k in range(20) if not 7 <= k <= 11)
    s += traco([(cx - 146, 408), (cx - 40, 408)], 5, .95, False, ponta=.8) + traco([(cx + 40, 408), (cx + 146, 408)], 5, .95, False, ponta=.8)
    for x in (cx - 146, cx - 44, cx + 32, cx + 134):
        s += forma([(x, 446), (x + 13, 446), (x + 12, 262), (x + 1, 262)], .08, 3, curva=False) + forma([(x - 5, 262), (x + 18, 262), (x + 14, 250), (x - 1, 250)], .4, 2.4, curva=False)
    s += forma(base, .2, 3.2, curva=False) + recorte(base, "".join(azulejo_solto(cx - 144 + k * 32, 463, 27, k % 4) for k in range(10)), False)
    cop = [(cx - 182, 254), (cx - 120, 204), (cx - 40, 172), (cx, 150), (cx + 40, 172), (cx + 120, 204), (cx + 182, 254)]
    s += forma(cop + [(cx, 262)], .5, 3.4) + recorte(cop, "".join(traco([(cx, 154), (cx - 180 + k * 45, 258)], 2.6, .95) for k in range(9)) + mancha([(cx + 40, 150), (cx + 200, 210), (cx + 190, 270), (cx + 70, 262)], .84, op=.7), False)
    s += "".join(traco([(cx - 180 + k * 30, 256), (cx - 165 + k * 30, 270), (cx - 150 + k * 30, 256)], 3, .95) for k in range(12)) + traco([(cx, 152), (cx, 118)], 5, .95) + mancha([(cx - 6, 116), (cx, 108), (cx + 6, 116), (cx, 124)], .95)
    s += banco(440, 512, 1.05) + banco(1000, 512, 1.05) + jarro(520, 488, .7) + jarro(920, 488, .7)
    return s


def chave(x, y, k=1, d=.55, rot=0):
    s = traco([(0, 0), (90, 0)], 15, d, False, ponta=.9) + contorno([(-4, -8), (96, -8), (96, 8), (-4, 8)], 2.8, .96, False)
    s += forma([(70, 6), (94, 6), (94, 38), (84, 38), (84, 26), (78, 26), (78, 34), (70, 34)], d, 2.6, curva=False)
    a = [(-34 + 34 * math.cos(t * .628), 30 * math.sin(t * .628)) for t in range(10)]
    s += forma(a, d, 3.2) + mancha([(-34 + (p[0] + 34) * .5, p[1] * .5) for p in a], 0) + contorno([(-34 + (p[0] + 34) * .5, p[1] * .5) for p in a], 2.6, .95)
    s += traco([(-54, -14), (-34, -24), (-14, -14)], 4, .06)
    return g(s, x, y, k, rot=rot)


def c06():  # Keys: a oficina do chaveiro, junto ao portão da vila
    s = ceu(seed=6) + nuvem(200, 88, 1) + nuvem(1050, 72, .9)
    s += monte([(-20, 320), (280, 264), (640, 320), (1000, 262), (1460, 318)], .16, linha=.5, seed=5)
    s += monte([(-20, 404), (700, 386), (1460, 400)], .28, seed=4) + cipreste(92, 430, 160) + cipreste(150, 440, 120) + oliveira(1330, 440, 1.3, 9)
    # muralha com o portão
    s += parede(860, 446, 300, 214, d=.06, lado=44)
    s += "".join(forma([(856 + k * 52, 236), (886 + k * 52, 236), (886 + k * 52, 208), (856 + k * 52, 208)], .12, 3, curva=False) for k in range(6)) + traco([(850, 240), (1206, 236)], 6, .93, False)
    s += "".join(contorno([(876 + (k * 61) % 250, 420 - (k * 37) % 170), (906 + (k * 61) % 250, 420 - (k * 37) % 170), (906 + (k * 61) % 250, 406 - (k * 37) % 170), (876 + (k * 61) % 250, 406 - (k * 37) % 170)], 1.8, .45, False) for k in range(9))
    s += porta(952, 446, 116, 160, .66)
    s += "".join(traco([(956, 446 - j * 34 - 20), (1064, 446 - j * 34 - 20)], 6, .96, False, ponta=.8) for j in range(4))
    s += forma([(1000, 372), (1022, 372), (1022, 400), (1000, 400)], .04, 3, curva=False) + mancha([(1008, 380), (1014, 380), (1014, 386), (1017, 395), (1005, 395), (1008, 386)], .95)
    s += calcada(438, 5)
    # oficina com a chave-placa
    s += parede(400, 454, 360, 176, lado=50) + telhado(400, 278, 400, 72, 16, seed=2)
    s += porta(428, 454, 66, 118)
    q = [(530, 420), (736, 420), (736, 316), (530, 316)]
    s += mancha(q, .78, False) + contorno(q, 3.6, .97, False)
    s += "".join(chave(570 + k * 48, 340, .36, .02, 90) for k in range(4)) + traco([(538, 326), (730, 326)], 4, .1, False)
    s += forma([(520, 426), (748, 426), (754, 442), (514, 442)], .2, 3, curva=False)
    s += traco([(400, 306), (318, 300)], 6, .95, False, ponta=.8) + traco([(336, 300), (336, 322)], 3, .9) + traco([(384, 304), (384, 322)], 3, .9)
    s += chave(346, 338, .95, .5)
    s += jarro(790, 480, .9) + banco(620, 508, 1.1) + tufo(860, 466)
    return s


def barraca(x, y, w, d=.6, itens=0):
    s = "".join(traco([(a, y), (a, y - 128)], 7, .92, False, ponta=.8) for a in (x + 8, x + w - 8))
    s += mancha([(x + 10, y - 40), (x + w - 10, y - 40), (x + w - 10, y - 116), (x + 10, y - 116)], .2, False)
    s += forma([(x, y - 48), (x + w, y - 48), (x + w - 6, y - 4), (x + 6, y - 4)], .16, 3, curva=False)
    s += recorte([(x, y - 48), (x + w, y - 48), (x + w - 6, y - 4), (x + 6, y - 4)], "".join(traco([(x + k * 17, y - 48), (x + k * 17, y - 4)], 2, .5, False) for k in range(int(w / 17) + 1)), False)
    n = 7
    for k in range(n):
        a, b = x - 14 + (w + 28) * k / n, x - 14 + (w + 28) * (k + 1) / n
        c, e_ = x + 8 + (w - 16) * k / n, x + 8 + (w - 16) * (k + 1) / n
        p = [(c, y - 168), (e_, y - 168), (b, y - 118), ((a + b) / 2, y - 106), (a, y - 118)]
        s += mancha(p, 0, False) + mancha(p, d if k % 2 == 0 else .02, False) + contorno(p, 2.6, .95, False)
    return s


def moeda(x, y, r=13, d=.1, m=0):
    p = [(x + r * math.cos(t * .785), y + r * .92 * math.sin(t * .785)) for t in range(8)]
    s = forma(p, d, 2.6) + contorno([(x + (a - x) * .68, y + (b - y) * .68) for a, b in p], 1.6, .7)
    return s + (traco([(x, y - r * .4), (x, y + r * .4)], 2.6, .9) if m % 2 else traco([(x - r * .3, y), (x + r * .3, y)], 2.6, .9))


def c07():  # Coins: a feira
    s = ceu(seed=7) + nuvem(260, 82, .9) + nuvem(880, 70, .8) + nuvem(1280, 112, .9)
    s += monte([(-20, 290), (340, 250), (760, 300), (1120, 244), (1460, 296)], .16, linha=.5, seed=6)
    for k, (x, w, h) in enumerate([(-20, 190, 120), (190, 170, 104), (1080, 170, 112), (1266, 200, 126)]):
        s += casa(x, 410, w, h, 50, seed=k)
    s += torre(590, 404, 56, 150, False) + oliveira(480, 412, 1, 8) + oliveira(880, 412, 1, 2)
    s += calcada(404, 9)
    # bandeirinhas
    s += traco([(330, 200), (720, 262), (1110, 200)], 2.6, .9, ponta=.8)
    for k in range(17):
        t = (k + .5) / 17
        x, y = 330 + 780 * t, 200 + 4 * 62 * t * (1 - t)
        s += forma([(x - 12, y), (x + 12, y), (x, y + 24)], .72 if k % 2 else .04, 2, curva=False)
    s += barraca(384, 470, 200) + barraca(620, 486, 220, .82) + barraca(876, 470, 200)
    for k in range(5):
        s += jarro(416 + k * 34, 424, .42, .2 + .1 * (k % 3)) + jarro(908 + k * 34, 424, .4, .5 - .1 * (k % 3))
    # na barraca do meio, balança e pilhas de moeda
    s += traco([(730, 438), (730, 392)], 6, .96, False, ponta=.8) + traco([(694, 398), (730, 392), (766, 402)], 4.6, .96) + forma([(710, 440), (750, 440), (742, 432), (718, 432)], .5, 2.4, curva=False)
    for x, y in ((694, 398), (766, 402)):
        s += traco([(x, y), (x - 13, y + 22)], 1.8, .9) + traco([(x, y), (x + 13, y + 22)], 1.8, .9) + forma([(x - 17, y + 22), (x + 17, y + 22), (x + 9, y + 31), (x - 9, y + 31)], .3, 2.4)
    for c, n in ((648, 4), (674, 2), (788, 3), (814, 5)):
        s += "".join(forma([(c - 11, 437 - j * 7), (c + 11, 437 - j * 7), (c + 11, 430 - j * 7), (c - 11, 430 - j * 7)], .05 + .2 * (j % 2), 2) for j in range(n))
    s += forma([(1100, 510), (1160, 510), (1170, 470), (1092, 470)], .34, 3, curva=False) + "".join(mancha([(1100 + k * 14, 470), (1107 + k * 14, 460), (1114 + k * 14, 470), (1107 + k * 14, 477)], .8 - .2 * (k % 2)) for k in range(5))
    return s


def roda(x, y, R0, pas=12):
    s = contorno([(x + R0 * math.cos(k * math.pi / 8), y + R0 * math.sin(k * math.pi / 8)) for k in range(16)], 8, .92) + contorno([(x + R0 * .82 * math.cos(k * math.pi / 8), y + R0 * .82 * math.sin(k * math.pi / 8)) for k in range(16)], 3.4, .92)
    for k in range(pas):
        a = 2 * math.pi * k / pas
        c, n = math.cos(a), math.sin(a)
        s += traco([(x, y), (x + R0 * c, y + R0 * n)], 4.6, .92, False, ponta=.7)
        s += forma([(x + R0 * .84 * c - 5 * n, y + R0 * .84 * n + 5 * c), (x + R0 * 1.14 * c - 5 * n, y + R0 * 1.14 * n + 5 * c), (x + R0 * 1.14 * c + 5 * n, y + R0 * 1.14 * n - 5 * c), (x + R0 * .84 * c + 5 * n, y + R0 * .84 * n - 5 * c)], .38, 2.4, curva=False)
    return s + forma([(x + 12 * math.cos(k), y + 12 * math.sin(k)) for k in range(6)], .1, 3)


def c08():  # Contracts: o moinho de água, que trabalha por regra
    s = ceu(seed=8) + nuvem(330, 90, 1) + nuvem(1000, 74, .9) + passaros(150, 150, 3)
    s += monte([(-20, 270), (300, 310), (640, 244), (1040, 306), (1460, 250)], .16, linha=.5, seed=1)
    s += monte([(-20, 392), (380, 372), (900, 396), (1460, 366)], .3, seed=3)
    s += cipreste(1180, 420, 150) + cipreste(1236, 426, 110) + casa(1290, 430, 170, 96, 48)
    s += agua(-10, 452, W + 10, H + 10, .42, 74, 4)
    s += monte([(560, 456), (700, 440), (1000, 444), (1200, 470), (1460, 456)], .22, seed=12, riscos=12)
    s += agua(-10, 516, W + 10, H + 10, .5, 50, 6)
    # represa de onde sai a calha
    s += parede(-20, 470, 290, 206, d=.1, lado=30, barra=False) + agua(-20, 250, 262, 266, .6, 10, 3) + contorno([(-20, 250), (270, 250), (270, 268), (-20, 268)], 3, .95, False)
    s += ''.join(contorno([(6 + (k * 97) % 220, 450 - (k * 59) % 160), (42 + (k * 97) % 220, 450 - (k * 59) % 160), (42 + (k * 97) % 220, 434 - (k * 59) % 160), (6 + (k * 97) % 220, 434 - (k * 59) % 160)], 1.8, .5, False) for k in range(12)) + oliveira(80, 252, .9, 3)
    # calha que traz a água, com a comporta
    s += forma([(250, 266), (596, 286), (596, 304), (250, 284)], .24, 3, curva=False) + mancha([(250, 262), (596, 282), (596, 288), (250, 268)], .7, False)
    s += "".join(traco([(x, 286 + (x - 250) * .05), (x - 4, 470)], 8, .9, False, ponta=.8) for x in (290, 400)) + traco([(290, 400), (400, 330)], 5, .85, False, ponta=.8)
    s += forma([(452, 306), (490, 308), (490, 214), (452, 212)], .06, 3.2, curva=False) + forma([(458, 280), (484, 281), (484, 240), (458, 239)], .74, 2.6, curva=False) + traco([(471, 240), (471, 196)], 5, .95) + traco([(454, 196), (488, 196)], 6, .95)
    # casa do moinho
    s += parede(660, 470, 290, 216, lado=60) + telhado(660, 254, 340, 80, 16, seed=3) + janela(760, 330, 40, 50) + janela(864, 330, 40, 50) + porta(822, 470, 62, 104)
    s += traco([(596, 296), (612, 320), (614, 372)], 14, .3) + "".join(traco([(600 + k * 5, 304), (610 + k * 5, 360)], 2.6, .85 if k % 2 else .04) for k in range(4))
    s += roda(596, 408, 92)
    s += "".join(traco([(516 + k * 22, 506 + (k % 3) * 7), (528 + k * 22, 498 + (k % 3) * 7), (542 + k * 22, 507 + (k % 3) * 7)], 4, .03) for k in range(8))
    s += "".join(forma([(960 + k * 34, 476), (992 + k * 34, 476), (996 + k * 34, 440), (976 + k * 34, 424), (956 + k * 34, 440)], .08 + .1 * k, 2.8) + traco([(966 + k * 34, 440), (988 + k * 34, 440)], 3, .92) for k in range(3))
    return s


def caravela(x, y, k=1):
    s = forma([(-120, 0), (-104, 36), (-60, 54), (60, 54), (104, 30), (132, -20), (84, -8), (-80, -6), (-96, -34), (-128, -34)], .5, 3.6)
    s += "".join(traco([(-112 + j * 6, 8 + j * 13), (0, 14 + j * 13), (112 - j * 12, 4 + j * 13)], 2.4, .95) for j in range(3))
    for mx, h in ((-56, 150), (26, 184)):
        s += traco([(mx, -4), (mx, -h)], 6, .96, False, ponta=.8)
        v = [(mx - 44, -h + 26), (mx + 40, -h + 26), (mx + 58, -h * .55), (mx + 48, -34), (mx - 46, -34), (mx - 28, -h * .55)]
        s += forma(v, .04, 3) + recorte(v, mancha([(mx + 20, -h), (mx + 70, -h), (mx + 70, 0), (mx + 24, 0)], .28) + "".join(traco([(mx - 60, -h + 40 + j * 30), (mx + 70, -h + 40 + j * 30)], 1.8, .4) for j in range(5)))
        s += traco([(mx - 50, -h + 24), (mx + 46, -h + 24)], 5, .95, False, ponta=.8) + forma([(mx, -h - 2), (mx + 30, -h - 10), (mx, -h - 20)], .8, 2.2, curva=False)
        a = [(mx + 2, -h * .42 - 14), (mx + 16, -h * .42), (mx + 2, -h * .42 + 14), (mx - 12, -h * .42)]
        s += mancha(a, .8, False)
    s += traco([(112, -12), (168, -56)], 6, .95, False, ponta=.7) + traco([(166, -56), (30, -160)], 1.6, .8)
    return g(s, x, y, k)


def c09():  # Cases: o porto, de onde chegam as notícias dos casos
    s = ceu(seed=9) + nuvem(180, 80, 1) + nuvem(900, 92, 1.1) + passaros(420, 90, 5)
    s += monte([(840, 330), (1000, 292), (1200, 250), (1460, 232)], .18, linha=.5, seed=2)
    s += agua(-10, 326, W + 10, H + 10, .34, 100, 9) + traco([(-10, 326), (860, 326)], 2.6, .7, False, ponta=.8)
    # farol no rochedo
    s += forma([(1010, 420), (1060, 352), (1130, 334), (1240, 340), (1330, 390), (1370, 440)], .5, 3.2) + recorte([(1010, 420), (1060, 352), (1130, 334), (1240, 340), (1330, 390), (1370, 440)], mancha([(1010, 420), (1080, 372), (1120, 400), (1190, 366), (1240, 408), (1370, 380), (1370, 450), (1010, 450)], .78, op=.8) + ''.join(traco([(1060 + k * 44, 352 + (k % 3) * 12), (1052 + k * 44, 384 + (k % 2) * 8), (1072 + k * 44, 420)], 3.4, .95 if k % 2 else .1) for k in range(7)))
    t = [(1128, 346), (1140, 170), (1196, 170), (1210, 346)]
    s += forma(t, .02, 3.2, curva=False) + recorte(t, "".join(mancha([(1100, 330 - j * 60), (1240, 330 - j * 60), (1240, 302 - j * 60), (1100, 302 - j * 60)], .72, False) for j in range(3)) + mancha([(1178, 160), (1220, 160), (1220, 350), (1184, 350)], .5, False, op=.6), False) + contorno(t, 3.2, .96, False)
    s += forma([(1130, 170), (1206, 170), (1202, 158), (1134, 158)], .4, 2.8, curva=False) + forma([(1146, 158), (1190, 158), (1190, 122), (1146, 122)], .04, 2.8, curva=False) + forma([(1140, 122), (1196, 122), (1168, 92)], .7, 2.8, curva=False)
    s += "".join(traco([(1146 - 14, 140 - j * 12 + 8), (1146 - 90, 126 - j * 26 + 16)], 5, .2) for j in range(3))
    s += caravela(640, 380, 1.12) + caravela(300, 344, .42) + "".join(traco([(520 + k * 40, 446 + (k % 2) * 5), (540 + k * 40, 440 + (k % 2) * 5), (566 + k * 40, 447)], 4, .03) for k in range(7))
    # cais
    s += muro(-10, 500, 560, 62) + mancha([(-10, 498), (500, 498), (520, 486), (-10, 486)], .06, False) + traco([(-10, 486), (520, 486)], 3, .9, False, ponta=.8)
    s += forma([(396, 494), (452, 494), (452, 446), (396, 446)], .3, 3, curva=False) + traco([(398, 448), (450, 492)], 4, .9, False) + traco([(450, 448), (398, 492)], 4, .9, False) + forma([(420, 446), (468, 446), (468, 408), (420, 408)], .14, 3, curva=False) + traco([(420, 427), (468, 427)], 3, .9, False)
    s += "".join(forma([(x - 8, 494), (x + 8, 494), (x + 7, 466), (x + 11, 460), (x - 11, 460), (x - 7, 466)], .8, 2.4, curva=False) for x in (348, 490)) + jarro(290, 494, .9)
    return s


def balanca(x, y, k=1):
    s = traco([(0, 0), (0, -150)], 9, .95, False, ponta=.85) + forma([(-34, 0), (34, 0), (20, -14), (-20, -14)], .5, 3, curva=False) + traco([(-96, -132), (0, -150), (96, -132)], 7, .95, ponta=.5)
    for a in (-94, 94):
        s += traco([(a, -132), (a - 32, -74)], 2.4, .9) + traco([(a, -132), (a + 32, -74)], 2.4, .9) + forma([(a - 40, -74), (a + 40, -74), (a + 22, -54), (a - 22, -54)], .3, 3)
    return g(s + mancha([(-7, -152), (0, -164), (7, -152), (0, -144)], .95), x, y, k)


def c10():  # Verdict: a Casa da Câmara, no alto da vila
    s = ceu(seed=10) + nuvem(220, 90, 1) + nuvem(1200, 84, 1) + passaros(960, 84, 4)
    s += monte([(-20, 400), (220, 350), (440, 330), (1000, 330), (1220, 356), (1460, 404)], .26, seed=5)
    s += cipreste(300, 396, 150) + cipreste(244, 410, 120) + cipreste(1140, 396, 150) + cipreste(1196, 410, 120) + casa(20, 450, 150, 84, 44) + casa(1290, 450, 150, 84, 44)
    s += calcada(420, 7)
    # escadaria
    for j in range(6):
        s += forma([(486 - j * 13, 452 + j * 14), (954 + j * 13, 452 + j * 14), (954 + j * 13, 438 + j * 14), (486 - j * 13, 438 + j * 14)], .04 + .05 * (j % 2), 2.6, curva=False)
    s += torre(684, 300, 72, 190)
    s += parede(450, 440, 540, 190, barra=False)
    # galeria de arcos
    for k in range(5):
        x = 474 + k * 102
        p = [(x, 440), (x, 352), (x + 12, 328), (x + 42, 312), (x + 72, 328), (x + 84, 352), (x + 84, 440)]
        s += mancha(p, .74, False) + contorno(p, 3.4, .96, False) + recorte(p, mancha([(x, 440), (x + 40, 340), (x + 90, 440)], .5, False, op=.7), False)
        s += forma([(x - 14, 440), (x - 4, 440), (x - 5, 352), (x - 13, 352)], .06, 2.6, curva=False)
        if k != 2:
            s += janela(x + 28, 296, 28, 32)
    s += forma([(440, 250), (1000, 250), (1000, 240), (440, 240)], .3, 3, curva=False)
    fr = [(560, 242), (720, 160), (880, 242)]
    s += forma(fr, .06, 3.4, curva=False) + contorno([(596, 234), (720, 172), (844, 234)], 2.4, .8, False)
    s += telhado(450, 240, 120, 40, 8) + telhado(870, 240, 120, 40, 8) + balanca(720, 238, .36)
    s += "".join(jarro(x, 470, 1) for x in (430, 1010)) + tufo(330, 470) + tufo(1110, 470)
    return s


def abertura():
    """Paisagem de abertura (1440 x 648, 20 x 9): monte calmo à esquerda, onde fica o letreiro; a vila à direita e, na
    frente dela, o caminho livre por onde a centopeia passa. No celular aparece o trecho de x = 640 a 1360."""
    s = ceu(300, 11) + nuvem(762, 140, .75) + nuvem(1216, 150, .85) + passaros(888, 106, 3)
    s += monte([(-20, 330), (180, 262), (460, 322), (760, 252), (1100, 306), (1460, 236)], .15, linha=.45, seed=1)
    s += monte([(-20, 420), (260, 380), (620, 404), (980, 392), (1460, 380)], .24, linha=.6, seed=2)
    s += cipreste(560, 416, 150) + cipreste(612, 420, 110)
    s += torre(980, 398, 64, 176) + cipreste(1112, 404, 130) + cipreste(1406, 400, 140)
    for k, (x, y, w, h) in enumerate([(660, 420, 150, 88), (826, 408, 128, 78), (1140, 416, 140, 84), (1304, 404, 104, 72)]):
        s += casa(x, y, w, h, 46, seed=k, chamine=k == 2)
    s += monte([(-20, 462), (240, 440), (560, 452), (860, 440), (1140, 446), (1460, 432)], .2, seed=6, riscos=34)
    s += muro(640, 1010, 478, 34) + ''.join(forma([(x - 13, 482), (x + 13, 482), (x + 13, 432), (x - 13, 432)], .08, 3, curva=False) + forma([(x - 17, 432), (x + 17, 432), (x, 416)], .5, 3, curva=False) for x in (640, 1010)) + jarro(1046, 480, .7) + jarro(1080, 484, .55, .6)
    s += caminho_chao([(-20, 560), (360, 566), (720, 556), (1080, 562), (1460, 548)], [(-20, 626), (360, 634), (720, 622), (1080, 630), (1460, 616)])
    s += "".join(traco([(x, 580 + (x * 7) % 34), (x + 18, 582 + (x * 7) % 34), (x + 40, 579 + (x * 7) % 34)], 2.2, .4) for x in range(10, 1420, 84))
    s += relva(20, 760, 490, 540, 10, 5) + relva(20, 1420, 636, 646, 10, 8)
    return s


CENAS = {f"m{k:02d}": globals()[f"c{k:02d}"] for k in range(1, 11)}

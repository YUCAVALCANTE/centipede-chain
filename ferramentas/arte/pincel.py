"""Pincel do Centipede.chain: desenha em SVG a pintura dos azulejos, em tons de cinza que valem como a carga de tinta
(branco = esmalte limpo, preto = cobalto carregado). Quem transforma a carga de tinta em azul, com o vidrado, o rejunte
e as lascas de cada peça, é o assentar.py.

O traço nunca tem largura igual: começa fino, engrossa e afina, como pincel de cerdas compridas.
"""
import math
import random

R = random.Random(39)


def cinza(d):
    v = round(255 * (1 - max(0, min(1, d))))
    return f"#{v:02x}{v:02x}{v:02x}"


def f(x):
    return f"{x:.1f}"


def suave(pts, n=10, fecha=False):
    """Curva de Catmull-Rom que passa pelos pontos."""
    if len(pts) < 3 and not fecha:
        (x0, y0), (x1, y1) = pts[0], pts[-1]
        return [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(n + 1)]
    q = ([pts[-1]] + pts + pts[:2]) if fecha else ([pts[0]] + pts + [pts[-1]])
    out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                   + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    if not fecha:
        out.append(q[-2])
    return out


def caminho(pts, fecha=True):
    return "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + ("Z" if fecha else "")


def mancha(pts, d, curva=True, op=1):
    """Aguada: área pintada de uma vez, com a carga d."""
    p = suave(pts, fecha=True) if curva else pts
    o = f' opacity="{op}"' if op < 1 else ""
    return f'<path d="{caminho(p)}" fill="{cinza(d)}"{o}/>'


def traco(pts, w=3, d=.95, curva=True, ponta=.18, seco=False):
    """Traço de pincel: a largura cresce e some nas pontas. ponta = quanto sobra de largura no começo e no fim."""
    p = suave(pts) if curva else [q for a, b in zip(pts, pts[1:]) for q in [(a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6) for k in range(6)]] + [pts[-1]]
    n = len(p)
    fase = R.uniform(0, 6)
    esq, dirr = [], []
    for i, (x, y) in enumerate(p):
        a, b = p[max(0, i - 1)], p[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        m = math.hypot(dx, dy) or 1
        t = i / (n - 1)
        larg = w * (ponta + (1 - ponta) * math.sin(math.pi * min(1, max(0, t))) ** .55) * (1 + .14 * math.sin(fase + t * 9))
        nx, ny = -dy / m * larg / 2, dx / m * larg / 2
        esq.append((x + nx, y + ny))
        dirr.append((x - nx, y - ny))
    return f'<path d="{caminho(esq + dirr[::-1])}" fill="{cinza(d)}"/>'


def contorno(pts, w=3, d=.95, curva=True, partes=2):
    """Contorno de uma forma fechada em algumas pinceladas, com encontros à vista."""
    p = suave(pts, fecha=True) if curva else [q for a, b in zip(pts, pts[1:] + pts[:1]) for q in [(a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6) for k in range(6)]]
    p = p + [p[0]]
    n = len(p)
    s = ""
    for k in range(partes):
        i, j = k * n // partes, min(n, (k + 1) * n // partes + 2)
        ped = p[i:j]
        if len(ped) > 2:
            s += traco(ped[::max(1, len(ped) // 24)] + [ped[-1]], w, d, ponta=.45)
    return s


def forma(pts, d=.18, w=3, linha=.95, curva=True, partes=2):
    """Forma opaca: esmalte por baixo, aguada e contorno (tapa o que está atrás)."""
    return mancha(pts, 0, curva) + mancha(pts, d, curva) + contorno(pts, w, linha, curva, partes)


_id = [0]


def recorte(pts, dentro, curva=True):
    _id[0] += 1
    i = f"r{_id[0]}"
    p = suave(pts, fecha=True) if curva else pts
    return f'<clipPath id="{i}"><path d="{caminho(p)}"/></clipPath><g clip-path="url(#{i})">{dentro}</g>'


def hachura(x0, y0, x1, y1, passo=9, ang=-55, w=2, d=.55, comp=None):
    """Hachura de sombra: pinceladas curtas paralelas dentro de um retângulo (usar com recorte)."""
    a = math.radians(ang)
    s = ""
    h = comp or (y1 - y0)
    x = x0
    while x < x1:
        jy = R.uniform(-3, 3)
        dx = h / math.tan(a) if abs(math.tan(a)) > .01 else 0
        s += traco([(x, y1 + jy), (x - dx * .5 + R.uniform(-1, 1), y1 - h * .5), (x - dx, y1 - h + jy)], w, d)
        x += passo * R.uniform(.8, 1.2)
    return s


def g(s, x=0, y=0, k=1, espelho=False, rot=0):
    kx = -k if espelho else k
    r = f" rotate({rot})" if rot else ""
    return f'<g transform="translate({f(x)} {f(y)}){r} scale({kx} {k})">{s}</g>'


def svg(w, h, s, fundo=True):
    b = f'<rect width="{w}" height="{h}" fill="#fff"/>' if fundo else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{b}{s}</svg>'


def monte_retrato():
    """Chão curto para o bicho pisar dentro do medalhão."""
    s = mancha([(-20, 196), (60, 190), (140, 194), (260, 188), (260, 260), (-20, 260)], .2)
    return s + traco([(10, 197), (120, 192), (230, 195)], 2.6, .7) + "".join(traco([(x, 212 + x % 9), (x + 14, 214 + x % 9), (x + 30, 211 + x % 9)], 2, .5) for x in (24, 70, 150, 190))

"""Peças para escrever lições: textos bilíngues, opções, cartões, exercícios e bancadas."""


def P(pt, en):
    return {"pt": pt, "en": en}


def op(pt, en, ok=False, fb_pt="", fb_en=""):
    return {"texto": P(pt, en), "ok": ok, "fb": P(fb_pt, fb_en)}


def cartao(pt, en, titulo=None, quem=None, termo=None):
    """titulo = (pt, en); termo = (nome_pt, nome_en, def_pt, def_en)."""
    c = {"texto": P(pt, en)}
    if titulo:
        c["titulo"] = P(*titulo)
    if quem:
        c["quem"] = quem
    if termo:
        c["termo"] = {"termo": P(*termo[:2]), "def": P(*termo[2:])}
    return c


def _ex(tipo, pergunta, pistas, explica, quem, **k):
    e = {"tipo": tipo, "pergunta": P(*pergunta), "pistas": [P(*p) for p in pistas], "explicacao": P(*explica), **k}
    if quem:
        e["quem"] = quem
    return e


def esc(pergunta, opcoes, pistas, explica, quem=None):
    """Escolha: opcoes = [op(...)], uma só certa."""
    return _ex("escolha", pergunta, pistas, explica, quem, opcoes=opcoes)


def num(pergunta, valor, pistas, explica, erros=(), unidade=None, quem=None):
    k = {"valor": valor, "tol": 0, "erros": [{"valor": v, "fb": P(a, b)} for v, a, b in erros]}
    if unidade:
        k["unidade"] = P(*unidade)
    return _ex("numero", pergunta, pistas, explica, quem, **k)


def banc(pergunta, bancada, pistas, explica, previsao=None, quem=None):
    k = {"bancada": bancada}
    if previsao:
        k["previsao"] = previsao
    return _ex("bancada", pergunta, pistas, explica, quem, **k)


def prev(pergunta, opcoes, certa, explica):
    return {"pergunta": P(*pergunta), "opcoes": [P(*o) for o in opcoes], "certa": certa, "explica": P(*explica)}


def licao(id, minutos, quem, titulo, slug, seo_titulo, seo_desc, cartoes, exercicios, diario):
    return {"id": id, "tipo": "licao", "minutos": minutos, "quem": quem, "titulo": P(*titulo),
            "seo": {"slug": slug, "titulo": P(*seo_titulo), "descricao": P(*seo_desc)},
            "cartoes": cartoes, "exercicios": exercicios, "diario": P(*diario)}


def desafio(id, minutos, quem, titulo, exercicios, diario):
    return {"id": id, "tipo": "desafio", "minutos": minutos, "quem": quem, "titulo": P(*titulo),
            "cartoes": [], "exercicios": exercicios, "diario": P(*diario)}


# ---------- bancadas ----------
def ordenar(itens, embaralho):
    """itens = [(pt, en, dica_pt, dica_en)] na ordem certa; embaralho = ordem em que aparecem."""
    return {"tipo": "ordenar", "cartoes": [{"texto": P(a, b), "fb": P(c, d)} for a, b, c, d in itens], "embaralho": embaralho}


def classificar(categorias, itens):
    """categorias = [(id, pt, en)]; itens = [(pt, en, categoria, fb_pt, fb_en)]."""
    return {"tipo": "classificar", "categorias": [{"id": i, "texto": P(a, b)} for i, a, b in categorias],
            "itens": [{"texto": P(a, b), "certa": c, "fb": P(d, e)} for a, b, c, d, e in itens]}

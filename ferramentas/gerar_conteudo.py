#!/usr/bin/env python3
"""Centipede.chain · grava conteudo/mundos.json e conteudo/licoes.json a partir de ferramentas/conteudo/.

    python3 ferramentas/gerar_conteudo.py            # grava os arquivos
    python3 ferramentas/gerar_conteudo.py --conferir # só confere se estão em dia (CI)

Uma lição tem cartões (uma ideia por tela, botão "Entendi") e exercícios (uma pergunta por tela, "Verificar").
Tipos de exercício lidos por js/jogo/licao.js:
    escolha   { pergunta, opcoes: [{texto, ok, fb}] }
    numero    { pergunta, valor, unidade, erros: [{valor, fb}] }
    bancada   { pergunta, previsao?, bancada: {tipo, ...} }  (tipos em js/jogo/bancadas.js)
Todo exercício tem três pistas (a última é um exemplo resolvido) e uma explicação depois do acerto.
O desafio de cada mundo é a transferência: um caso novo, sem cartões.
"""
import importlib
import json
import sys
from itertools import combinations
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from conteudo.vila import MUNDOS  # noqa: E402
from digital import digital, texto_bloco  # noqa: E402

LINGUAS = ("pt", "en")


def carregar():
    mundos, licoes = [], []
    for no, (nome, lugar, titulo, comp, abertura) in MUNDOS.items():
        mod = importlib.import_module(f"conteudo.m{no}")
        P = lambda t: {"pt": t[0], "en": t[1]}
        mundos.append({"numero": no, "nome": nome, "lugar": P(lugar), "titulo": P(titulo), "competencia": P(comp), "abertura": P(abertura),
                       "licoes": [x["id"] for x in mod.LICOES if x["tipo"] == "licao"], "desafio": mod.LICOES[-1]["id"]})
        for x in mod.LICOES:
            licoes.append({"id": x["id"], "mundo": no, **{k: v for k, v in x.items() if k != "id"}})
    return mundos, licoes


def cadeia(textos):
    ant, out = "0000", []
    for i, t in enumerate(textos):
        ant = digital(texto_bloco(i + 1, t, ant))
        out.append(ant)
    return out


def recados_minimos(nos, ligacoes, inicio):
    """Menor número de casas que precisam contar a novidade para todas saberem."""
    viz = {i: {b if a == i else a for a, b in ligacoes if i in (a, b)} for i in range(nos)}
    for k in range(1, nos + 1):
        for grupo in combinations(range(nos), k):
            sabe, falta = {inicio}, set(grupo)
            while True:
                fala = [g for g in falta if g in sabe]
                if not fala:
                    break
                for g in fala:
                    sabe |= viz[g]
                    falta.discard(g)
            if len(sabe) == nos and not falta:
                return k
    raise AssertionError("rede desconexa")


def conferir_bancada(ex, b):
    t, i = b["tipo"], ex["id"]
    if t == "ordenar":
        assert sorted(b["embaralho"]) == list(range(len(b["cartoes"]))) and b["embaralho"] != sorted(b["embaralho"]), i
    elif t == "classificar":
        cats = {c["id"] for c in b["categorias"]}
        assert {x["certa"] for x in b["itens"]} <= cats, i
    elif t == "impressao" and b["modo"] == "achar":
        for l in LINGUAS:
            pub, ds = digital(b["original"][l]), [digital(d[l]) for d in b["docs"]]
            bate = [d == pub for d in ds]
            assert bate.count(b.get("diferente", False) is False) == 1 and bate[b["alvo"]] == (not b.get("diferente", False)), (i, l, pub, ds)
    elif t == "impressao" and b["modo"] == "tentar":
        n = len(b["segredo"])
        assert next(str(k).zfill(n) for k in range(10 ** n) if digital(str(k).zfill(n)) == digital(b["segredo"])) == b["segredo"], (i, "outro número tem a mesma impressão")
    elif t == "corrente":
        for l in LINGUAS:
            c = cadeia([x[l] for x in b["blocos"]])
            assert len(set(c)) == len(c), i
            if "textoFalso" in b:
                k = b.get("adulterado", b.get("alvo", 1))
                assert b["textoFalso"][l] != b["blocos"][k][l], i
                assert digital(texto_bloco(k + 1, b["textoFalso"][l], c[k - 1] if k else "0000")) != c[k], (i, "colisão")
    elif t == "casas" and b["modo"] == "propagar":
        m = recados_minimos(len(b["nos"]), b["ligacoes"], b["inicio"])
        assert b["limite"] == m, (i, "o limite deve ser", m)
    elif t == "consenso" and b.get("modo") != "falhas":
        for r in b["rodadas"]:
            assert sum(r["votos"].count(v) >= b["quorum"] for v in "AB") <= 1, i
    elif t == "prova" and b["modo"] == "trabalho":
        for l in LINGUAS:
            k = next(k for k in range(1, 5000) if digital(texto_bloco(b.get("n", 1), b["conteudo"][l], b.get("anterior", "0000"), k)).startswith("0" * b["zeros"]))
            assert (4 if b["zeros"] == 1 else 40) <= k <= (60 if b["zeros"] == 1 else 700), (i, l, k)
    elif t == "selo":
        assert any(p.get("original") or p.get("outraChave") for p in b["pedidos"]), i
        for p in b["pedidos"]:
            for l in LINGUAS:
                if p.get("original"):
                    assert digital(p["original"][l]) != digital(p["texto"][l]), i
    elif t == "custodia":
        for c in b["casos"]:
            bons = [a["id"] for a in b["arranjos"] if set(c["precisa"]) <= set(a["aguenta"]) and a["id"] not in c.get("evita", [])]
            assert bons and len(bons) < len(b["arranjos"]), (i, bons)
    elif t == "contrato" and b["modo"] == "regra":
        def bate(lim, tr):
            return all((c["valor"] >= lim and not set(tr) & set(c.get("marcas", []))) == c["esperado"] for c in b["casos"])
        ids = [x["id"] for x in b.get("travas", [])]
        sol = [(lim, tr) for lim in b["limites"] for k in range(len(ids) + 1) for tr in combinations(ids, k) if bate(lim, tr)]
        assert len(sol) >= 1 and not bate(b["limites"][b.get("inicial", 0)], ()), (i, sol)
    elif t == "contrato":
        ok = {"primeira": 1, "media": 1, "mediana": 1}
        for c in b["casos"]:
            v = c["leituras"]
            for k, x in (("primeira", v[0]), ("media", round(sum(v) / len(v))), ("mediana", sorted(v)[len(v) // 2])):
                ok[k] &= (x >= b["limite"]) == c["esperado"]
        assert ok == {"primeira": 0, "media": 0, "mediana": 1}, (i, ok)
    elif t == "arvore":
        for c in b["casos"]:
            no, voltas = b["raiz"], 0
            while not b["nos"][no].get("fim"):
                no = b["nos"][no]["sim" if c["respostas"][no]["certa"] else "nao"]
                voltas += 1
                assert voltas < 20, i
            assert b["nos"][no]["fim"] == c["fim"], (i, no)


def conferir_textos(o, onde):
    """Todo texto existe nas duas línguas e segue a casa: sem travessão, sem reticências de três pontos."""
    if isinstance(o, dict):
        if set(o) == {"pt", "en"}:
            for l in LINGUAS:
                assert o[l].strip(), onde
                assert "—" not in o[l] and "–" not in o[l], (onde, o[l])
            return
        for k, v in o.items():
            conferir_textos(v, onde)
    elif isinstance(o, list):
        for v in o:
            conferir_textos(v, onde)


def conferir_equilibrio(licoes):
    """A resposta certa não pode ser adivinhada pelo lugar nem pelo tamanho: nem sempre na mesma letra, nem sempre a mais
    comprida ou a mais curta, e nunca bem mais comprida que as outras."""
    perguntas = [ex for u in licoes for ex in u["exercicios"] if ex["tipo"] == "escolha"]
    total = len(perguntas)
    lugares = [next(k for k, o in enumerate(ex["opcoes"]) if o["ok"]) for ex in perguntas]
    for k in range(3):
        assert 0.2 <= lugares.count(k) / total <= 0.45, f"a certa está na alternativa {k + 1} em {lugares.count(k)} de {total} perguntas"
    for l in LINGUAS:
        longa = curta = 0
        for ex, k in zip(perguntas, lugares):
            certa, outras = len(ex["opcoes"][k]["texto"][l]), [len(o["texto"][l]) for j, o in enumerate(ex["opcoes"]) if j != k]
            assert certa <= 1.15 * max(outras), (ex["id"], l, "a certa é bem mais comprida que as outras", certa, outras)
            longa, curta = longa + (certa > max(outras)), curta + (certa < min(outras))
        assert 0.2 <= longa / total <= 0.45, f"{l}: a certa é a mais comprida em {longa} de {total} perguntas"
        assert curta / total <= 0.45, f"{l}: a certa é a mais curta em {curta} de {total} perguntas"


def conferir(mundos, licoes):
    ids, slugs = set(), set()
    assert len(mundos) == 10 and all(len(m["licoes"]) == 4 for m in mundos), "cada mundo tem 4 lições e 1 desafio"
    for u in licoes:
        assert u["id"] not in ids and len(u["id"]) <= 30, u["id"]
        ids.add(u["id"])
        if u["tipo"] == "licao":
            assert u["seo"]["slug"] not in slugs and 2 <= len(u["cartoes"]) <= 4 and any(c.get("termo") for c in u["cartoes"]), u["id"]
            slugs.add(u["seo"]["slug"])
        assert len(u["exercicios"]) >= 3 and any(e["tipo"] == "bancada" for e in u["exercicios"]), u["id"]
        for k, ex in enumerate(u["exercicios"]):
            ex["id"] = f"{u['id']}.{k + 1}"
            assert len(ex["pistas"]) == 3, ex["id"]
            if ex["tipo"] == "escolha":
                assert sum(o["ok"] for o in ex["opcoes"]) == 1 and all(o["fb"]["pt"] for o in ex["opcoes"]), ex["id"]
            if ex["tipo"] == "bancada":
                conferir_bancada(ex, ex["bancada"])
            if ex.get("previsao"):
                assert 0 <= ex["previsao"]["certa"] < len(ex["previsao"]["opcoes"]), ex["id"]
        conferir_textos(u, u["id"])
    conferir_equilibrio(licoes)
    conferir_textos(mundos, "mundos")


def main():
    so_conferir = "--conferir" in sys.argv
    mundos, licoes = carregar()
    conferir(mundos, licoes)
    alvos = {RAIZ / "conteudo/mundos.json": {"versao": 1, "mundos": mundos}, RAIZ / "conteudo/licoes.json": licoes}
    ruins = []
    for p, d in alvos.items():
        txt = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
        if not so_conferir:
            p.write_text(txt, encoding="utf-8")
        elif not p.exists() or p.read_text(encoding="utf-8") != txt:
            ruins.append(p.name)
    esquema = RAIZ / "supabase/esquema.sql"
    if f"'licoes', 'concluida', {len(licoes)})" not in esquema.read_text(encoding="utf-8"):
        ruins.append(f"supabase/esquema.sql (o mínimo do certificado deve ser {len(licoes)})")
    if ruins:
        print("Conteúdo desatualizado (rode python3 ferramentas/gerar_conteudo.py):", *ruins, sep="\n  ")
        sys.exit(1)
    print(f"{len(licoes)} lições e desafios em dia" if so_conferir else f"{len(licoes)} lições e desafios gravados")


if __name__ == "__main__":
    main()

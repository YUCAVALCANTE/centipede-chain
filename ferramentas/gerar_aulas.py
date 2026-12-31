#!/usr/bin/env python3
"""Gera as páginas de aula (SEO) do Centipede.chain: aulas/<slug>/index.html, uma por lição jogável (os desafios ficam só no jogo).

Cada página é estática, legível sem JavaScript e indexável: título com a busca do assunto
("como funciona o hash", "Pix usa blockchain?"...), a ideia da lição, as palavras com exemplos,
o exemplo resolvido, a regra do caderno e o convite para praticar a lição no jogo.
O conteúdo vem de conteudo/licoes.json (gerado por ferramentas/gerar_conteudo.py).

    python3 ferramentas/gerar_aulas.py             # grava aulas/ e imprime as URLs para o sitemap do site
    python3 ferramentas/gerar_aulas.py --conferir  # falha se alguma página estiver desatualizada (CI)
"""
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
URL = "https://yucavalcante.com/centipede-chain/"


def e(s):
    return html.escape(str(s), quote=True)


def rico(s):
    """Texto do conteúdo com **destaque** e _Fonte: ..._ → HTML escapado com <strong> e <small>."""
    return re.sub(r" _([^_]+)_$", r' <small class="fonte">\1</small>', re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", e(s)))


def plano(s):
    return re.sub(r"\*\*([^*]+)\*\*", r"\1", str(s))


def carregar():
    mundos = json.loads((RAIZ / "conteudo/mundos.json").read_text(encoding="utf-8"))["mundos"]
    por_id = {d["id"]: d for d in json.loads((RAIZ / "conteudo/licoes.json").read_text(encoding="utf-8"))}
    return mundos, [{**por_id[mid], "_mundo": m} for m in mundos for mid in m["licoes"]]


def lista_aulas(missoes, atual=None):
    itens = []
    for d in missoes:
        s = d["seo"]["slug"]
        rot = f'Mundo {d["mundo"]} · {e(plano(d["seo"]["titulo"]["pt"]).split(":")[0])}'
        if s == atual:
            itens.append(f'<li aria-current="page"><span>{rot}</span></li>')
        else:
            itens.append(f'<li><a href="../{s}/">{rot}</a></li>')
    return "\n".join(f"        {i}" for i in itens)


def json_ld(d):
    s = d["seo"]
    url = f'{URL}aulas/{s["slug"]}/'
    dado = [{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        "name": plano(s["titulo"]["pt"]),
        "description": plano(s["descricao"]["pt"]),
        "url": url,
        "inLanguage": "pt-BR",
        "isAccessibleForFree": True,
        "learningResourceType": ["Lesson", "Game"],
        "educationalLevel": "Iniciante",
        "teaches": [plano(c["termo"]["termo"]["pt"]) for c in d["cartoes"] if c.get("termo")],
        "image": URL + "img/og.png",
        "isPartOf": {"@type": "Course", "name": "Curso de blockchain grátis, sem programar · Centipede.chain", "url": URL,
                     "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}},
        "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
    }, {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Code Fauna", "item": "https://yucavalcante.com/code-fauna/"},
            {"@type": "ListItem", "position": 2, "name": "Centipede.chain", "item": URL},
            {"@type": "ListItem", "position": 3, "name": plano(s["titulo"]["pt"]).split(":")[0], "item": url},
        ],
    }]
    return json.dumps(dado, ensure_ascii=False, indent=1).replace("</", "<\\/")


def pagina(d, missoes):
    s = d["seo"]
    url = f'{URL}aulas/{s["slug"]}/'
    titulo = plano(s["titulo"]["pt"])

    blocos = []
    for c in d["cartoes"]:
        h3 = f'      <h3>{e(c["titulo"]["pt"])}</h3>\n' if c.get("titulo") else ""
        blocos.append(h3 + f'      <p>{rico(c["texto"]["pt"])}</p>')
    ideia = "\n".join(blocos)
    ideia_en = "\n".join(f"        <p>{rico(c['texto']['en'])}</p>" for c in d["cartoes"])
    termos = [f'        <div class="termo"><dt>{e(c["termo"]["termo"]["pt"])}</dt><dd><p>{rico(c["termo"]["def"]["pt"])}</p></dd></div>'
              for c in d["cartoes"] if c.get("termo")]
    exemplos = [x for x in d["exercicios"] if len(x.get("pistas", [])) >= 3]
    ex0 = exemplos[0] if exemplos else None
    exemplo = (f'      <p>{rico(ex0["pergunta"]["pt"])}</p>\n      <p>{rico(ex0["pistas"][-1]["pt"])}</p>\n'
               f'      <p class="conclusao">{rico(ex0["explicacao"]["pt"])}</p>') if ex0 else ""
    mundo = d["_mundo"]
    jogar = f'../../#/licao/{d["id"]}'
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://*.goatcounter.com; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; connect-src 'self' https://*.goatcounter.com">
<title>{e(titulo)} · Centipede.chain</title>
<meta name="description" content="{e(plano(s["descricao"]["pt"]))}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#f5f4ee">
<link rel="icon" href="../../img/favicon-48.png" type="image/png">
<link rel="apple-touch-icon" href="../../img/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(plano(s["descricao"]["pt"]))}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{URL}img/og.png">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../../css/aula.css?v=2">
<script type="application/ld+json">
{json_ld(d)}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<a class="pular" href="#aula">Pular para o conteúdo</a>
<header class="topo">
  <div class="topo-in">
    <a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">&lt;<span class="vt"> Code Fauna</span></span></a>
    <a class="marca" href="../../"><img src="../../img/icone-96.png" alt="" width="32" height="32"><span>Centipede<i>.chain</i></span></a>
    <a class="b-jogar" href="{jogar}">Praticar no jogo</a>
  </div>
</header>
<main id="aula">
  <img class="cena" src="../../img/arte/m{mundo["numero"]}.webp" alt="" width="1440" height="576">
  <article class="folha">
    <nav class="trilha" aria-label="Você está em"><a href="../../">Centipede.chain</a> › <a href="../../ementa/#jornada">Mundo {e(mundo["numero"])} · <span lang="en">{e(mundo["nome"])}</span></a></nav>
    <p class="rotulo">Aula grátis · Mundo {e(mundo["numero"])} · {e(mundo["titulo"]["pt"])}</p>
    <h1>{e(titulo)}</h1>
    <p class="lead">{rico(s["descricao"]["pt"])}</p>
    <p><a class="cta" href="{jogar}">Praticar esta aula jogando: “{e(d["titulo"]["pt"])}”</a></p>

    <section aria-labelledby="t-ideia">
      <h2 id="t-ideia">A ideia</h2>
{ideia}
    </section>

    <section aria-labelledby="t-termos">
      <h2 id="t-termos">Palavras desta aula</h2>
      <dl class="termos">
{chr(10).join(termos)}
      </dl>
    </section>

    <section aria-labelledby="t-ex">
      <h2 id="t-ex">Exemplo resolvido</h2>
{exemplo}
    </section>

    <p class="aviso">A vila e as pessoas do jogo são inventadas, e as contas são simplificadas para ensinar uma ideia por vez. Nada aqui é recomendação de investimento.{" Os casos reais foram conferidos em dezembro de 2026." if mundo["numero"] == "09" else ""}</p>

    <section class="diario" aria-labelledby="t-diario">
      <h2 id="t-diario">Para levar no caderno</h2>
      <p class="regra">{rico(d["diario"]["pt"])}</p>
    </section>

    <section class="pratique" aria-labelledby="t-prat">
      <h2 id="t-prat">Agora, na prática</h2>
      <p>No jogo, a mesma ideia vira prática: você prevê, mexe nos blocos, compara cópias e testa regras, com pistas em três degraus e a Centipede crescendo a cada peça pintada. Grátis, sem instalar nada e com a primeira missão sem conta.</p>
      <p><a class="cta" href="{jogar}">Jogar “{e(d["titulo"]["pt"])}”</a> <a class="cta fantasma" href="../../">Ver o mapa do jogo</a></p>
    </section>

    <details class="em-ingles" lang="en">
      <summary>In English: {e(plano(s["titulo"]["en"]))}</summary>
      <div>
        <p>{rico(s["descricao"]["en"])}</p>
{ideia_en}
        <p class="regra">{rico(d["diario"]["en"])}</p>
        <p><a href="{jogar.replace("#/", "?lang=en#/")}">Practise it in the game</a></p>
      </div>
    </details>

    <nav class="outras" aria-labelledby="t-outras">
      <h2 id="t-outras">Outras aulas do Centipede.chain</h2>
      <ol>
{lista_aulas(missoes, s["slug"])}
      </ol>
      <p><a href="../../ementa/#jornada">Ver a ementa completa (10 mundos)</a></p>
    </nav>
  </article>
</main>
<footer class="rodape">
  <p>Centipede.chain faz parte da <a href="/code-fauna/">Code Fauna</a>: jogos educacionais gratuitos e open source. Conteúdo sob CC BY-NC-SA 4.0.</p>
  <p><a href="/code-fauna/privacidade/">Privacidade</a> · <a href="/code-fauna/termos/">Termos de uso</a></p>
</footer>
</body>
</html>
'''


def arquivos():
    _, missoes = carregar()
    return {RAIZ / "aulas" / d["seo"]["slug"] / "index.html": pagina(d, missoes) for d in missoes}


def urls():
    _, missoes = carregar()
    return [URL, URL + "ementa/"] + [f'{URL}aulas/{d["seo"]["slug"]}/' for d in missoes]


def main():
    conferir = "--conferir" in sys.argv
    ruins = []
    for p, txt in arquivos().items():
        if conferir:
            if not p.exists() or p.read_text(encoding="utf-8") != txt:
                ruins.append(str(p.relative_to(RAIZ)))
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(txt, encoding="utf-8")
    if conferir:
        if ruins:
            print("Páginas de aula desatualizadas (rode python3 ferramentas/gerar_aulas.py):", *ruins, sep="\n  ")
            sys.exit(1)
        print("páginas de aula em dia")
    else:
        print("URLs para o sitemap do site:", *urls(), sep="\n  ")


if __name__ == "__main__":
    main()

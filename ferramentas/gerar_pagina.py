#!/usr/bin/env python3
"""Centipede.chain · grava as páginas fixas: index.html (o jogo), 404.html e manifest.webmanifest.

    python3 ferramentas/gerar_pagina.py             # grava
    python3 ferramentas/gerar_pagina.py --conferir  # falha se algo estiver desatualizado (CI)
"""
import html
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
URL = "https://yucavalcante.com/centipede-chain/"
SUPABASE = "https://mssudkzjvzbbdnlwnxso.supabase.co"
V = 4  # suba ao mudar o CSS
TITULO = "Curso de blockchain grátis, sem programar · Centipede.chain"
DESC = ("Entenda blockchain jogando, sem programar e sem investir: registros, hash, blocos, consenso, chaves, Bitcoin, "
        "contratos inteligentes, casos reais como Pix e Drex e quando não usar. Grátis, com certificado.")
OG_ALT = "Painel de azulejos azul e branco com a vila e a centopeia. Texto: Centipede.chain, blockchain explicada, sem programar."
e = lambda s: html.escape(str(s), quote=True)

CSP = (f"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       f"connect-src 'self' {SUPABASE} https://*.goatcounter.com; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'")


def json_ld():
    mundos = json.loads((RAIZ / "conteudo/mundos.json").read_text(encoding="utf-8"))["mundos"]
    dado = {
        "@context": "https://schema.org", "@type": "Course", "name": "Curso de blockchain grátis, sem programar · Centipede.chain",
        "description": DESC, "url": URL, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
        "image": URL + "img/og.png", "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
        "teaches": [m["titulo"]["pt"] for m in mundos],
        "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
        "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
        "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
        "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": "PT6H"},
        "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']}: {m['titulo']['pt']}", "description": m["competencia"]["pt"]} for m in mundos],
    }
    return json.dumps(dado, ensure_ascii=False, indent=1).replace("</", "<\\/")


def jogo():
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Gerado por ferramentas/gerar_pagina.py. Não edite à mão. -->
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{e(TITULO)}</title>
<meta name="description" content="{e(DESC)}">
<meta name="theme-color" content="#f5f4ee">
<meta name="color-scheme" content="light">
<link rel="canonical" href="{URL}">
<link rel="icon" href="img/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="Centipede.chain · blockchain explicada, jogando">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(OG_ALT)}">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="fontes/playfair-display-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fontes/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/jogo.css?v={V}">
<link rel="modulepreload" href="js/jogo/app.js">
<script type="application/ld+json">
{json_ld()}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="envelope carregando">
    <h1>Centipede.chain: curso de blockchain grátis, sem programar</h1>
    <p>Dez lugares de uma vila explicam o que é blockchain, para que serve e quando ela não serve: o livro de registros, a impressão digital dos dados, os blocos encadeados, as cópias, o consenso, as chaves, as moedas, os contratos, os casos reais e o veredito. Abrindo a vila…</p>
    <p><a href="ementa/">Ver a ementa completa / See the full syllabus</a></p>
    <noscript><p>O jogo precisa de JavaScript ligado. As aulas também existem em texto, a partir da ementa. / The game needs JavaScript enabled.</p></noscript>
  </div>
</main>
<div id="anuncio" class="visualmente-oculto" aria-live="polite"></div>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''


def perdida():
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://*.goatcounter.com; font-src 'self'; connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'">
<title>Página não encontrada · Centipede.chain</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/centipede-chain/img/favicon-48.png" type="image/png">
<link rel="stylesheet" href="/centipede-chain/css/aula.css?v={V}">
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<header class="topo"><div class="topo-in"><a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">&lt;<span class="vt"> Code Fauna</span></span></a><a class="marca" href="/centipede-chain/">Centipede<i>.chain</i></a></div></header>
<main class="folha perdida">
  <img src="/centipede-chain/img/arte/elo-quebrado.webp" alt="" width="180" height="100">
  <h1>Este elo se soltou da corrente</h1>
  <p>O endereço não leva a nenhum lugar da vila.</p>
  <p lang="en">This link came loose from the chain: the address leads nowhere in the village.</p>
  <p><a class="cta" href="/centipede-chain/">Voltar à vila</a></p>
</main>
</body>
</html>
'''


def manifesto():
    return json.dumps({
        "name": "Centipede.chain · Code Fauna", "short_name": "Centipede", "description": "Blockchain explicada, jogando e sem programar.",
        "lang": "pt-BR", "start_url": "/centipede-chain/", "scope": "/centipede-chain/", "display": "standalone",
        "background_color": "#f5f4ee", "theme_color": "#f5f4ee",
        "icons": [{"src": f"img/icone-{n}.png", "sizes": f"{n}x{n}", "type": "image/png"} for n in (192, 512)],
    }, ensure_ascii=False, indent=2) + "\n"


def main():
    conferir, ruins = "--conferir" in sys.argv, []
    for rel, txt in {"index.html": jogo(), "404.html": perdida(), "manifest.webmanifest": manifesto()}.items():
        p = RAIZ / rel
        if not conferir:
            p.write_text(txt, encoding="utf-8")
        elif not p.exists() or p.read_text(encoding="utf-8") != txt:
            ruins.append(rel)
    if ruins:
        sys.exit("Desatualizado (rode python3 ferramentas/gerar_pagina.py): " + ", ".join(ruins))
    print("páginas em dia" if conferir else "páginas gravadas")


if __name__ == "__main__":
    main()

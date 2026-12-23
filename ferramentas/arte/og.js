// Ícones do site (azulejo da Centipede) e imagem de compartilhamento 1200 x 630, montados com a arte já queimada.
// Uso, na raiz do repositório: node ferramentas/arte/og.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '../..');
const dado = (arq, tipo) => `data:${tipo};base64,${fs.readFileSync(path.join(RAIZ, arq)).toString('base64')}`;
const arte = n => dado(`img/arte/${n}.webp`, 'image/webp');
const fonte = (nome, arq, estilo = 'normal') => `@font-face{font-family:${nome};font-style:${estilo};src:url(${dado(`fontes/${arq}.woff2`, 'font/woff2')})}`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const foto = async (w, h, html, saida, opcoes = {}) => {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden}</style>${html}`);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
    await p.screenshot({ path: path.join(RAIZ, 'img', saida), ...opcoes });
  };
  for (const [n, arq] of [[48, 'favicon-48.png'], [96, 'icone-96.png'], [180, 'apple-touch-icon.png'], [192, 'icone-192.png'], [512, 'icone-512.png']]) {
    await foto(n, n, `<body style="background:#f5f4ee"><img src="${arte('fala-centipede')}" style="width:100%;height:100%">`, arq);
  }
  await foto(1200, 630, `<style>${fonte('T', 'playfair-display-latin-700-normal')}${fonte('T', 'playfair-display-latin-700-italic', 'italic')}${fonte('S', 'source-sans-3-latin-700-normal')}
    body{background:url(${arte('abertura')}) 50% 50%/auto 100%;position:relative}
    .q{position:absolute;left:60px;top:60px;width:560px;height:510px;border:40px solid transparent;border-image:url(${arte('cercadura')}) 96 fill/40px/0 round;padding:14px 18px;display:flex;flex-direction:column;justify-content:center;color:#0e2a66}
    h1{font:700 66px/1 T}h1 i{color:#1d4a9c}h2{font:700 34px/1.2 S;margin-top:22px;color:#14213d}p{font:700 23px/1.35 S;margin-top:22px;color:#1d4a9c}
    .b{position:absolute;right:50px;bottom:36px;width:430px}</style>
    <div class="q"><h1>Centipede<br><i>.chain</i></h1><h2>Blockchain explicada, sem programar</h2><p>Jogo grátis · 10 mundos · PT/EN<br>Code Fauna</p></div>
    <img class="b" src="${arte('fala-centipede')}">`, 'og.png');
  await b.close();
})();

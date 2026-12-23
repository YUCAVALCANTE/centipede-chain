// Passa os desenhos SVG para PNG no Chromium. Uso: node render.js <escala> <pasta> [nomes...]
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const [escala, pasta, ...so] = process.argv.slice(2);
  const b = await chromium.launch();
  for (const arq of fs.readdirSync(pasta).filter(x => x.endsWith('.svg') && (!so.length || so.includes(x.slice(0, -4))))) {
    const svg = fs.readFileSync(`${pasta}/${arq}`, 'utf8');
    const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +escala });
    await p.setContent(`<body style="margin:0;background:transparent">${svg}`);
    await p.locator('svg').first().screenshot({ path: `${pasta}/${arq.replace('.svg', '.png')}`, omitBackground: true });
    await p.close();
  }
  await b.close();
})();

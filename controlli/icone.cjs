// Rifà le icone (serve Playwright).  Uso: node controlli/icone.cjs
const { chromium } = require("playwright");
const carota = `<g transform="rotate(38 256 256)"><path d="M256 452c-26 0-78-150-78-226 0-46 34-70 78-70s78 24 78 70c0 76-52 226-78 226z" fill="#ff9d2e"/>
<path d="M186 262h52M282 318h-44M212 366h34" stroke="#b85a00" stroke-width="14" stroke-linecap="round"/>
<path d="M256 160c-14-50-8-84 0-110 10 26 16 60 0 110zM246 160c-44-18-66-46-74-78 36 8 64 34 74 78zM266 160c44-18 66-46 74-78-36 8-64 34-74 78z" fill="#a9e08a"/></g>`;
(async () => {
  const b = await chromium.launch();
  for (const [nome, px, r, s] of [["icona-180", 180, 0, .84], ["icona-192", 192, 110, .84], ["icona-512", 512, 110, .84], ["icona-piena-512", 512, 0, .68]]) {
    const p = await b.newPage({ viewport: { width: px, height: px } });
    await p.setContent(`<body style="margin:0"><svg style="display:block" width="${px}" height="${px}" viewBox="0 0 512 512"><rect width="512" height="512" rx="${r}" fill="#0b4f35"/><g transform="translate(256 256) scale(${s}) translate(-256 -256)">${carota}</g></svg>`);
    await p.screenshot({ path: `${__dirname}/../icone/${nome}.png`, omitBackground: true });
  }
  await b.close();
})();

// Prova l'app a misura di telefono (serve Playwright).  Uso: node controlli/prova.cjs [cartella foto]
const { chromium, devices } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), assert = require("assert");
const radice = path.join(__dirname, ".."), foto = process.argv[2];
const tipi = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const server = http.createServer((q, r) => {
  const f = path.join(radice, q.url.split("?")[0].replace(/\/$/, "/index.html"));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": tipi[path.extname(f)] || "text/plain" }); r.end(d); });
});
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`;
  const profilo = fs.mkdtempSync(path.join(os.tmpdir(), "prova-"));
  const errori = [];
  const apri = async () => {
    const c = await chromium.launchPersistentContext(profilo, { ...devices["Pixel 7"] });
    const p = c.pages()[0]; p.on("pageerror", (e) => errori.push(e.message));
    p.on("console", (m) => m.type() === "error" && errori.push(m.text()));
    return [c, p];
  };
  const scatta = (p, n) => foto && p.screenshot({ path: path.join(foto, n + ".png") });
  const ok = (t) => console.log("ok  " + t);
  let [c, p] = await apri();
  await p.goto(url);
  await p.evaluate(() => navigator.serviceWorker.ready);
  const aggiungi = async (gruppo, nome) => {
    await p.click("#nav-ricette");
    await p.getByRole("button", { name: gruppo, exact: true }).tap();
    await p.locator(".scheda", { hasText: nome }).first().tap();
    await p.getByRole("button", { name: "AGGIUNGI ALLA SPESA" }).tap();
    await p.getByText("✓ Aggiunti alla spesa").waitFor();
  };
  await scatta(p, "1-ricette");
  await aggiungi("Pasta e riso", "Pasta zucchine e speck");
  await p.getByRole("button", { name: "Annulla" }).tap();
  assert.equal(await p.evaluate(() => lista.length), 0); ok("Annulla toglie gli ingredienti");
  await aggiungi("Pasta e riso", "Pasta zucchine e speck");
  await aggiungi("Friggitrice ad aria", "Frittata di zucchine");
  await scatta(p, "2-ricetta");
  await p.click("#nav-spesa");
  const zuc = p.locator('[data-voce="zucchine"]');
  await zuc.waitFor(); assert.equal(await zuc.count(), 1);
  assert.match(await zuc.innerText(), /Ne servono 3, per 2 ricette/); ok("zucchine una volta sola, per 2 ricette");
  assert.equal(await p.locator('[data-voce="pane"]').count(), 1);
  assert.equal(await p.locator('main [role="checkbox"], main input[type="checkbox"]').count(), 0); ok("lista fissa già pronta, senza niente da spuntare");
  await p.evaluate(() => scrollTo(0, 0)); await scatta(p, "3-spesa");
  const prima = await p.locator(".voce").allInnerTexts();
  await c.close();

  server.closeAllConnections(); await new Promise((r) => server.close(r)); // senza internet
  [c, p] = await apri();
  await p.goto(url + "#spesa");
  await p.locator(".voce").first().waitFor();
  assert.deepEqual(await p.locator(".voce").allInnerTexts(), prima);
  ok("chiusa e riaperta senza internet: la lista è uguale");

  const scrivi = async (t) => { await p.fill("#prodotto", t); await p.getByRole("button", { name: "Aggiungi", exact: true }).tap(); };
  await scrivi("zucchina");
  assert.equal(await p.locator('[data-voce="zucchine"]').count(), 1);
  await p.getByText("Zucchine: c'è già nella lista").waitFor(); ok("scritto a mano: niente doppione");
  await scrivi("detersivo piatti"); await scrivi("<b>Sapone</b>");
  assert.equal(await p.locator('[data-voce^="mano:"]').count(), 2); ok("prodotti fuori elenco");
  await p.getByRole("button", { name: "Annulla" }).tap(); assert.equal(await p.locator('[data-voce^="mano:"]').count(), 1);
  const n = await p.locator(".voce").count(), fissi = await p.evaluate(() => SEMPRE.length);
  await p.getByRole("button", { name: "Comincia una spesa nuova" }).tap(); await scatta(p, "4-nuova");
  await p.getByRole("button", { name: "No, lascia così" }).tap(); assert.equal(await p.locator(".voce").count(), n);
  await p.getByRole("button", { name: "Comincia una spesa nuova" }).tap();
  await p.getByRole("button", { name: "Sì, spesa nuova" }).tap();
  assert.equal(await p.locator(".voce").count(), fissi); assert.equal(await p.locator('.serve').count(), 0);
  await p.getByRole("button", { name: "Annulla" }).tap(); assert.equal(await p.locator(".voce").count(), n); ok("Spesa nuova: chiede conferma, la lista fissa resta, si può annullare");

  // Tutte le ricette, per 1-4 persone, su telefono piccolo: testo, pulsanti e larghezza
  await p.setViewportSize({ width: 320, height: 640 });
  const misura = () => p.evaluate(() => {
    const male = [];
    if (document.documentElement.scrollWidth > innerWidth) male.push("esce dallo schermo");
    for (const e of document.querySelectorAll("body *")) {
      if (/SCRIPT|svg|path/.test(e.tagName)) continue;
      if (e.innerText && parseFloat(getComputedStyle(e).fontSize) < 20) male.push("testo piccolo: " + e.innerText);
      if (e.matches("button, a, input") && e.getBoundingClientRect().height < 56) male.push("basso: " + e.innerText);
      if (/undefined|NaN|null/.test(e.innerText || "")) male.push("testo rotto: " + e.innerText);
    }
    return male;
  });
  assert.deepEqual(await misura(), []);
  const righe = {};
  for (const id of await p.evaluate(() => RICETTE.map((r) => r.id))) {
    await p.evaluate((x) => { location.hash = "ricetta/" + x; }, id);
    await p.waitForFunction((x) => document.querySelector("h1").textContent === ricettaDi(x).nome, id);
    for (const q of [1, 2, 3, 4]) { await p.locator(`[data-persone="${q}"]`).click(); assert.deepEqual(await misura(), [], id); (await p.locator("#ingredienti li").evaluateAll((l) => l.map((x) => x.firstChild.textContent))).forEach((t) => righe[t] = 1); }
  }
  for (const g of await p.evaluate(() => [...CATEGORIE.map((x) => x[0]), "aria"])) { await p.click("#nav-ricette"); await p.click(`[data-gruppo="${g}"]`); assert.deepEqual(await misura(), []); }
  ok("58 ricette a 320px: testo almeno 20px, pulsanti almeno 56px, niente fuori schermo");
  if (foto) fs.writeFileSync(path.join(foto, "righe.txt"), Object.keys(righe).sort().join("\n"));
  assert.deepEqual(errori, []); ok("nessun errore");
  await c.close(); fs.rmSync(profilo, { recursive: true, force: true });
})().catch((e) => { console.error("PROVA FALLITA:", e.message); process.exit(1); });

"use strict";

const CHIAVE = "lista-spesa-v1";
const $ = (id) => document.getElementById(id);
const schermo = $("schermo"), azione = $("azione");
const ricettaDi = (id) => RICETTE.find((r) => r.id === id);
const pulisci = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const maiuscola = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* ---------------- Lista salvata sul telefono ----------------
   I prodotti di SEMPRE si vedono comunque. Qui si salva solo quello che serve
   per le ricette scelte e i prodotti scritti a mano.
   Ogni voce: { id, da: { idRicetta: [quantità, misura] }, nome? } */
let lista = leggi();
let salvataggioOk = true;

function leggi() {
  try {
    const dati = JSON.parse(localStorage.getItem(CHIAVE));
    if (!Array.isArray(dati)) return [];
    return dati
      .filter((v) => v && typeof v.id === "string" && (Object.hasOwn(PRODOTTI, v.id) || typeof v.nome === "string"))
      .map((v) => ({ ...v, da: v.da && typeof v.da === "object" ? v.da : {} }));
  } catch { return []; }
}
function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(lista)); salvataggioOk = true; }
  catch { salvataggioOk = false; }
}

/* Mette un prodotto nella lista, senza doppioni */
function metti(id, extra = {}) {
  let v = lista.find((x) => x.id === id);
  if (!v) { v = { id, da: {} }; lista.push(v); }
  if (extra.nome) v.nome = extra.nome;
  if (extra.ricetta) v.da[extra.ricetta] = extra.quanto;
}

/* ---------------- Conferma con "Annulla" ---------------- */
let conferma = null; // { testo, prima }
function conAnnulla(testo, modifica) {
  const prima = JSON.stringify(lista);
  modifica();
  salva();
  conferma = { testo: salvataggioOk ? testo : "Attenzione: il telefono non riesce a salvare la lista", prima };
}
function htmlConferma() {
  return `<div class="conferma"><p role="status">${pulisci(conferma.testo)}</p>
    <button class="btn" data-fai="annulla">Annulla</button></div>`;
}

/* ---------------- Quantità ---------------- */
function conta(n, uno, tanti, genere) {
  const intero = Math.floor(n), mezzo = genere === "f" ? "mezza" : "mezzo";
  if (n === 0.5) return `${mezzo} ${uno}`;
  return `${intero} ${intero === 1 ? uno : tanti}${n > intero ? ` e ${mezzo}` : ""}`;
}
const quantoPer = (q, persone) => (Array.isArray(q) ? q[persone - 1] : q * persone);

function rigaIngrediente([id, q, misura], persone) {
  const p = PRODOTTI[id];
  const nome = p.di || p.nome.charAt(0).toLowerCase() + p.nome.slice(1);
  const di = /^[ao]/.test(nome) ? `d'${nome}` : `di ${nome}`;
  if (typeof q === "string") return `${maiuscola(q)} ${di}`;
  const n = quantoPer(q, persone);
  if (!misura) return maiuscola(conta(n, ...p.conta));
  return `${maiuscola(conta(n, ...MISURE[misura]))} ${di}`;
}

function rigaSpesa(v) {
  const somme = {};
  for (const x of Object.values(v.da)) {
    if (!Array.isArray(x) || typeof x[0] !== "number") continue;
    const m = x[1] || "";
    if (m && !MISURE[m]?.[3]) continue;
    somme[m] = (somme[m] || 0) + x[0];
  }
  const parti = Object.entries(somme).map(([m, n]) => {
    const tot = Math.ceil(n); // al negozio si compra intero
    return m ? conta(tot, ...MISURE[m]) : `Ne ${tot === 1 ? "serve" : "servono"} ${tot}`;
  });
  const ricette = Object.keys(v.da).length;
  const testo = [parti.join(" + "), ricette ? `per ${ricette} ${ricette === 1 ? "ricetta" : "ricette"}` : ""].filter(Boolean).join(", ");
  return maiuscola(testo);
}

/* ---------------- Schermata RICETTE ---------------- */
let gruppo = "pasta";
let scorrimento = 0;

function scheda(r) {
  return `<a class="scheda" href="#ricetta/${r.id}"><strong>${r.nome}</strong>
    <span class="info"><span>${r.minuti} minuti</span>
    ${r.aria ? '<span class="tag">Friggitrice</span>' : ""}
    ${r.ritmo === "spesso" ? '<span class="tag spesso">Da fare spesso</span>' : ""}
    ${r.ritmo === "tanto" ? '<span class="tag tanto">Ogni tanto</span>' : ""}</span></a>`;
}
function vistaRicette() {
  const bottoni = CATEGORIE.map(([id, nome]) =>
    `<button class="btn" data-gruppo="${id}" aria-pressed="${gruppo === id}">${nome}</button>`).join("");
  const sezioni = CATEGORIE.map(([id, nome]) => {
    const r = RICETTE.filter((x) => x.cat === id && (gruppo === "aria" ? x.aria : gruppo === id));
    return r.length ? `<section><h2>${nome}</h2><div class="schede">${r.map(scheda).join("")}</div></section>` : "";
  }).join("");
  schermo.innerHTML = `<h1>Cosa cuciniamo?</h1>
    <div class="gruppi">${bottoni}
      <button class="btn aria-btn" data-gruppo="aria" aria-pressed="${gruppo === "aria"}">Friggitrice ad aria</button></div>
    ${sezioni}`;
  azione.innerHTML = "";
}

/* ---------------- Una ricetta aperta ---------------- */
let persone = 1;

function vistaRicetta(r) {
  schermo.innerHTML = `<a class="btn indietro" href="#ricette">← Torna alle ricette</a>
    <h1>${r.nome}</h1>
    <p class="info">Tempo totale: ${r.minuti} minuti</p>
    ${r.aria ? `<div class="aria">Friggitrice ad aria<b>${r.aria.gradi} gradi, ${r.aria.minuti} minuti</b></div>` : ""}
    <section class="blocco"><h2>Per quante persone?</h2><div class="persone">
      ${[1, 2, 3, 4].map((n) => `<button class="btn" data-persone="${n}" aria-label="${n} ${n === 1 ? "persona" : "persone"}">${n}</button>`).join("")}
    </div></section>
    <section class="blocco"><h2>Ingredienti</h2><p class="occhio">Vai a occhio, non serve pesare.</p><ul class="ingredienti" id="ingredienti"></ul></section>
    <section class="blocco"><h2>Come si fa</h2><ol class="passi">
      ${r.passi.map((p) => `<li><span>${p}</span></li>`).join("")}</ol>
      ${r.aria ? '<p class="aria">Se nel cestello non ci sta tutto in un solo strato, cuoci in due volte.</p>' : ""}
    </section>
    ${r.con ? `<section class="blocco"><h2>Per saziare di più, servi con</h2>
      <div class="schede">${r.con.map((id) => scheda(ricettaDi(id))).join("")}</div></section>` : ""}`;
  aggiornaPersone(r);
}
function aggiornaPersone(r) {
  document.querySelectorAll("[data-persone]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.persone) === persone));
  $("ingredienti").innerHTML = r.ing.map((i) => {
    const nota = PRODOTTI[i[0]].nota;
    return `<li>${rigaIngrediente(i, persone)}${nota ? `<span class="nota">${nota}</span>` : ""}</li>`;
  }).join("");
  azioneRicetta();
}
function azioneRicetta() {
  azione.innerHTML = conferma ? htmlConferma() : '<button class="btn pieno" data-fai="aggiungi-ricetta">AGGIUNGI ALLA SPESA</button>';
}
function aggiungiRicetta(r) {
  conAnnulla("✓ Aggiunti alla spesa", () => {
    // La stessa ricetta aggiunta di nuovo aggiorna le quantità, non fa doppioni
    for (const [id, q, misura] of r.ing) {
      if (PRODOTTI[id].casa) continue;
      metti(id, { ricetta: r.id, quanto: typeof q === "string" ? null : [quantoPer(q, persone), misura || ""] });
    }
  });
}

/* ---------------- Schermata SPESA ---------------- */
let chiediNuova = false;
function voce(v) {
  const p = PRODOTTI[v.id];
  const quanto = p ? rigaSpesa(v) : "";
  return `<li class="voce${Object.keys(v.da).length ? " serve" : ""}" data-voce="${pulisci(v.id)}"><b>${pulisci(p ? p.nome : v.nome)}</b>
    ${quanto ? `<span class="quanto">${quanto}</span>` : ""}
    ${p?.nota ? `<span class="nota">${p.nota}</span>` : ""}</li>`;
}
const ORDINE = Object.keys(PRODOTTI);
function vistaSpesa() {
  const scritto = $("prodotto")?.value || "";
  const fissi = SEMPRE.filter((id) => !lista.some((v) => v.id === id)).map((id) => ({ id, da: {} }));
  // Ordine sempre uguale: i prodotti non si spostano mai
  const tutti = [...fissi, ...lista].sort((a, b) => ORDINE.indexOf(a.id) - ORDINE.indexOf(b.id));
  const reparti = [...REPARTI, ["altro", "Altro"]].map(([id, nome]) => {
    const voci = tutti.filter((v) => (PRODOTTI[v.id]?.rep || "altro") === id);
    return voci.length ? `<section class="reparto"><h2>${nome}</h2><ul>${voci.map(voce).join("")}</ul></section>` : "";
  }).join("");
  schermo.innerHTML = `<h1>Lista della spesa</h1>
    ${!lista.length ? "" : chiediNuova
      ? `<div class="chiedi"><p id="domanda" tabindex="-1">Vuoi cominciare una spesa nuova?</p>
          <span>Tolgo il giallo delle ricette e i prodotti scritti a mano.</span>
          <button class="btn rosso pieno" data-fai="nuova-si">Sì, spesa nuova</button>
          <button class="btn" data-fai="nuova-no">No, lascia così</button></div>`
      : '<p class="guida">In giallo: serve per le ricette scelte.</p><button class="btn" data-fai="nuova">Comincia una spesa nuova</button>'}
    ${reparti}
    <form class="aggiungi" id="modulo"><label for="prodotto">Manca qualcosa? Scrivilo qui</label>
      <input id="prodotto" autocomplete="off" enterkeyhint="done" maxlength="60">
      <button class="btn pieno">Aggiungi</button></form>`;
  $("prodotto").value = scritto;
  azione.innerHTML = conferma ? htmlConferma() : "";
}

/* "Zucchina", "zucchine" e "ZUCCHINE" sono lo stesso prodotto */
const chiave = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").toLowerCase()
  .split(/\s+/).map((p) => (p.length > 3 ? p.replace(/[aeio]$/, "") : p)).join(" ");

function aggiungiAMano(testo) {
  const nome = testo.trim().replace(/\s+/g, " ");
  if (!nome) return false;
  const k = chiave(nome);
  const noto = Object.keys(PRODOTTI).find((id) =>
    [PRODOTTI[id].nome, ...(PRODOTTI[id].alias || [])].some((n) => chiave(n) === k));
  const id = noto || `mano:${k}`;
  const mostra = noto ? PRODOTTI[noto].nome : maiuscola(nome);
  const gia = SEMPRE.includes(id) || lista.some((v) => v.id === id);
  if (gia) conAnnulla(`${mostra}: c'è già nella lista`, () => {});
  else conAnnulla(`✓ Aggiunto: ${mostra}`, () => metti(id, noto ? {} : { nome: mostra }));
  return true;
}

/* ---------------- Tocchi ---------------- */
const aperta = () => ricettaDi(location.hash.replace("#ricetta/", ""));

document.addEventListener("click", (e) => {
  const b = e.target.closest("button, nav a");
  if (!b) return;
  const d = b.dataset;
  if (b.matches("nav a")) {
    if (b.getAttribute("href") === location.hash) window.scrollTo(0, 0);
  } else if (d.gruppo) {
    gruppo = d.gruppo;
    vistaRicette();
    schermo.querySelector(`[data-gruppo="${gruppo}"]`).focus({ preventScroll: true });
  } else if (d.persone) {
    persone = Number(d.persone);
    conferma = null;
    aggiornaPersone(aperta());
  } else if (d.fai) fai(d.fai);
});

function fai(cosa) {
  if (cosa === "aggiungi-ricetta") {
    aggiungiRicetta(aperta());
    azioneRicetta();
  } else if (cosa === "annulla") {
    if (!conferma) return;
    lista = JSON.parse(conferma.prima);
    conferma = null;
    salva();
    aperta() ? azioneRicetta() : vistaSpesa();
  } else if (cosa === "nuova" || cosa === "nuova-no") {
    chiediNuova = cosa === "nuova";
    conferma = null;
    vistaSpesa();
    if (chiediNuova) $("domanda").focus();
  } else if (cosa === "nuova-si") {
    chiediNuova = false;
    conAnnulla("✓ Spesa nuova pronta", () => { lista = []; });
    vistaSpesa();
    window.scrollTo(0, 0);
  }
}

document.addEventListener("submit", (e) => {
  e.preventDefault();
  const campo = $("prodotto");
  if (aggiungiAMano(campo.value)) { campo.value = ""; vistaSpesa(); }
  $("prodotto").focus({ preventScroll: true });
});

/* ---------------- Passaggio da una schermata all'altra ---------------- */
let vistaPrima = "";
function mostra() {
  conferma = null;
  chiediNuova = false;
  const r = aperta();
  const vista = r ? "ricetta" : location.hash === "#spesa" ? "spesa" : "ricette";
  if (r) { persone = 1; vistaRicetta(r); } else if (vista === "spesa") vistaSpesa(); else vistaRicette();
  for (const [id, qui] of [["nav-ricette", vista !== "spesa"], ["nav-spesa", vista === "spesa"]])
    qui ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
  // Tornando da una ricetta si ritrova lo stesso punto dell'elenco
  window.scrollTo(0, vista === "ricette" && vistaPrima === "ricetta" ? scorrimento : 0);
  if (vistaPrima) schermo.focus({ preventScroll: true });
  vistaPrima = vista;
}
document.addEventListener("click", (e) => { if (e.target.closest(".scheda") && !aperta()) scorrimento = window.scrollY; }, true);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.addEventListener("hashchange", mostra);
window.addEventListener("storage", (e) => {
  if (e.key !== CHIAVE && e.key !== null) return;
  lista = leggi(); conferma = null;
  if (location.hash === "#spesa") vistaSpesa(); else if (aperta()) azioneRicetta();
});

mostra();

/* ---------------- Funziona senza internet ---------------- */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}

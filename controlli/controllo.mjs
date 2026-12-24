// Controlla ricette.js.  Uso:  node controlli/controllo.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = process.argv[2] || new URL("../ricette.js", import.meta.url);
const { CATEGORIE, REPARTI, MISURE, PRODOTTI, SEMPRE, RICETTE } =
  vm.runInNewContext(readFileSync(file, "utf8") + "\n;({CATEGORIE, REPARTI, MISURE, PRODOTTI, SEMPRE, RICETTE})");

const VIETATI = {
  tonno: /\btonn[oi]\b/, merluzzo: /\bmerluzz|\bnasell|\bbaccal|\bstoccafiss/, orata: /\borat[ae]\b/, sogliola: /\bsogliol/,
  "pesce spada": /\bspada\b/, sgombro: /\bsgombr/, alici: /\balic[ei]\b|\bacciug/, branzino: /\bbranzin|\bspigol[ae]\b/,
  "zuppa di pesce": /\bzupp\w* di pesce/,
  legumi: /\blegum|\blenticch|\bcec[ei]\b|\bfagiol|\bpisell|\bfav[ae]\b|\bsoia\b|\btofu\b|\blupin|\bcicerchi|\bedamame|\bborlott|\bcannellin|\btaccol/,
  hummus: /\bhumm?us/, minestrone: /\bminestron/, ricotta: /\bricott/, "cous cous": /\bcous|\bcuscus/,
  "pasta di riso": /\b(pasta|spaghetti|noodles?|vermicelli) di riso/, zucca: /\bzucc(a|he)\b/, cavolfiore: /\bcavolfior/,
  carciofi: /\bcarciof/, asparagi: /\basparag/, "cavolo nero": /\bcavol[oi] ner/, cipolla: /\bcipoll/, mais: /\bmais\b|\bgranturco|\bpolenta/,
  olive: /\boliv[ae]\b/, barbabietola: /\bbarbabietol/, kiwi: /\bkiwi/, arance: /\baranc/, pere: /\bper[ae]\b/,
};
const ALTRE_REGOLE = {
  "burro, panna o strutto": /\bburro\b|\bpanna\b|\bmargarin|\bstrutto\b/,
  "fritto in olio": /\bfritt[oiae]\b|\bfrigg(i|ere|ili|ile)\b|olio di semi/,
  "grammi, pesi o calorie": /\b\d+\s*(g|gr|kg|ml|etti|etto)\b|\bgramm|\bcalori|\bkcal/,
  dado: /\bdado\b/,
};
// Le uniche frasi ammesse, perché servono proprio a evitare il prodotto
const AMMESSI = [/olio extravergine d'oliva/g, /olio d[i'] ?oliva/g, /devono essere senza merluzzo/g, /non usare il dado/g, /ci sia scritto: senza strutto/g];

const ELENCO = {
  pasta: 14, carne: 18, pesce: 4, uova: 9, contorni: 13, // "zucchine o melanzane" sono due schede
};
const ARIA = ["Pollo impanato", "Cotolette di pollo", "Spiedini di pollo", "Cotoletta di tacchino", "Hamburger di manzo", "Polpette", "Filetto di maiale",
  "Salmone", "Gamberi", "Bastoncini di pesce", "Frittata di zucchine", "Zucchine in friggitrice", "Melanzane in friggitrice", "Patate dolci"];

const errori = [];
const err = (dove, cosa) => errori.push(`${dove}: ${cosa}`);
function cerca(dove, testo) {
  let t = testo.toLowerCase().normalize("NFC").replace(/’/g, "'");
  for (const a of AMMESSI) t = t.replace(a, " ");
  for (const [nome, re] of Object.entries({ ...VIETATI, ...ALTRE_REGOLE })) if (re.test(t)) err(dove, `trovato "${nome}" in: ${testo}`);
}

// Il controllo controlla se stesso: ogni nome vietato deve essere riconosciuto
for (const n of ["tonno", "merluzzo", "orata", "sogliola", "pesce spada", "sgombro", "alici", "acciughe", "branzino", "zuppa di pesce", "legumi", "lenticchie", "ceci",
  "fagioli", "piselli", "fave", "fagiolini", "hummus", "minestrone", "ricotta", "cous cous", "pasta di riso", "zucca", "cavolfiore", "carciofi", "asparagi",
  "cavolo nero", "cipolla", "mais", "olive", "barbabietola", "kiwi", "arance", "pere"])
  if (!Object.values(VIETATI).some((re) => re.test(n))) err("controllo", `non riconosce "${n}"`);

for (const [id, p] of Object.entries(PRODOTTI)) {
  for (const t of [id, p.nome, p.di, p.nota, ...(p.alias || []), ...(p.conta || [])]) if (t) cerca(`prodotto ${id}`, t);
  if (!REPARTI.some(([r]) => r === p.rep)) err(id, "reparto sconosciuto");
}
for (const id of SEMPRE) if (!PRODOTTI[id]) err("lista fissa", `prodotto sconosciuto ${id}`);
if (new Set(SEMPRE).size !== SEMPRE.length) err("lista fissa", "un prodotto è scritto due volte");
for (const id of ["yogurt", "fettebiscottate", "avena", "miele", "mele", "banane", "fragole", "mandorle", "noci"])
  if (!SEMPRE.includes(id)) err("lista fissa", `manca per la colazione: ${id}`);

const visti = new Set();
for (const r of RICETTE) {
  const testo = r.passi.join(" ");
  for (const t of [r.id, r.nome, ...r.passi]) cerca(r.nome, t);
  if (visti.has(r.id)) err(r.nome, "id doppio");
  visti.add(r.id);
  if (!CATEGORIE.some(([c]) => c === r.cat)) err(r.nome, "categoria sconosciuta");
  if (!r.con?.length || r.con.some((x) => x === r.id || !RICETTE.some((y) => y.id === x))) err(r.nome, "abbinamento mancante o sconosciuto");
  if (r.ritmo && !["spesso", "tanto"].includes(r.ritmo)) err(r.nome, "ritmo sconosciuto");
  if (!(r.minuti > 0)) err(r.nome, "manca il tempo");
  if (r.passi.length < 4 || r.passi.length > 6) err(r.nome, `${r.passi.length} passaggi (devono essere 4-6)`);
  const usati = new Set();
  for (const [id, q, m] of r.ing) {
    const p = PRODOTTI[id];
    if (!p) { err(r.nome, `prodotto sconosciuto "${id}"`); continue; }
    if (usati.has(id)) err(r.nome, `"${id}" due volte`);
    usati.add(id);
    if (typeof q === "string") cerca(r.nome, q);
    else if ((Array.isArray(q) ? q : [q]).some((n) => !(n > 0) || n * 2 % 1) || (Array.isArray(q) && q.length !== 4)) err(r.nome, `quantità sbagliata per "${id}"`);
    else if (m ? !MISURE[m] : !p.conta) err(r.nome, `misura sbagliata per "${id}"`);
    if (id === "parmigiano" && q !== 1) err(r.nome, "parmigiano: un cucchiaio a piatto");
  }
  if (["pollo", "cosce", "tacchino", "arrostotacchino", "maiale"].some((x) => usati.has(x)) || /polpett|hamburger/i.test(r.nome))
    if (!/cott[oaie] bene fino al centro|cuocilo bene fino al centro/i.test(testo)) err(r.nome, 'manca "cotto bene fino al centro"');
  if (r.aria && !testo.includes(`${r.aria.gradi} gradi per ${r.aria.minuti} minuti`)) err(r.nome, "gradi e minuti diversi tra riquadro e passaggi");
  if (!!r.aria !== ARIA.includes(r.nome)) err(r.nome, "friggitrice: non corrisponde all'elenco");
}
for (const [c, n] of Object.entries(ELENCO)) {
  const ne = RICETTE.filter((r) => r.cat === c).length;
  if (ne !== n) err(c, `${ne} ricette invece di ${n}`);
}

if (errori.length) { console.log(`ERRORI (${errori.length}):\n- ` + errori.join("\n- ")); process.exit(1); }
console.log(`Tutto a posto: ${RICETTE.length} ricette e ${Object.keys(PRODOTTI).length} prodotti, nessun ingrediente vietato.`);

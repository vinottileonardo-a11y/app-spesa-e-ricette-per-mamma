/*
  RICETTE E PRODOTTI: questo è l'unico file da toccare per cambiare le ricette.
  Dopo ogni modifica lancia:  node controlli/controllo.mjs

  COME È FATTA UNA RICETTA
    id        nome corto, senza spazi, diverso da tutti gli altri
    nome      quello che si legge sulla scheda
    cat       pasta | carne | pesce | uova | contorni
    minuti    tempo totale
    aria      solo per la friggitrice: { gradi, minuti }
    ritmo     "spesso" = mostra "Da fare spesso", "tanto" = mostra "Ogni tanto"
    con       con cosa servirla per un pasto che sazia (id di altre ricette)
    ing       ingredienti PER 1 PERSONA: [prodotto, quantità, misura]
                ["zucchine", 1]              -> 1 zucchina
                ["olio", 1, "cucchiaio"]     -> 1 cucchiaio di olio...
                ["uova", [1, 1, 2, 2]]       -> quantità per 1, 2, 3 e 4 persone
                ["sale", "un pizzico"]       -> testo fisso
    passi     da 4 a 6 frasi brevi

  Ogni prodotto usato deve esistere in PRODOTTI, qui sotto.
*/

const CATEGORIE = [
  ["pasta", "Pasta e riso"],
  ["carne", "Carne"],
  ["pesce", "Pesce"],
  ["uova", "Uova e altro"],
  ["contorni", "Contorni"],
];

const REPARTI = [
  ["verdura", "Verdura"],
  ["frutta", "Frutta"],
  ["carne", "Carne"],
  ["pesce", "Pesce"],
  ["uova", "Uova"],
  ["formaggi", "Yogurt e formaggi"],
  ["salumi", "Salumi"],
  ["pane", "Pane"],
  ["pasta", "Pasta, riso e cereali"],
  ["condimenti", "Olio, sugo e spezie"],
  ["colazione", "Colazione e frutta secca"],
];

/* Misure: [una, tante, "f"/"m", si mostra nella lista della spesa?] */
const MISURE = {
  fetta: ["fetta", "fette", "f", true],
  manciata: ["manciata", "manciate", "f", true],
  costa: ["costa", "coste", "f", true],
  trancio: ["trancio", "tranci", "m", true],
  pugno: ["pugno", "pugni", "m", true],
  pezzo: ["pezzo grande come un pugno", "pezzi grandi come un pugno", "m", true],
  retina: ["retina", "retine", "f", true],
  pugnetto: ["pugno", "pugni", "m", false], // roba secca: pasta, riso, pangrattato
  cucchiaio: ["cucchiaio", "cucchiai", "m", false],
  cucchiaino: ["cucchiaino", "cucchiaini", "m", false],
  bicchiere: ["bicchiere", "bicchieri", "m", false],
  spicchio: ["spicchio", "spicchi", "m", false],
  ciuffo: ["ciuffo", "ciuffi", "m", false],
  rametto: ["rametto", "rametti", "m", false],
};

/*
  PRODOTTI
    nome     come si legge nella spesa (versione precisa)
    rep      reparto
    conta    [uno, tanti, "f"/"m"] per le cose che si contano
    di       come si legge dopo la misura, se diverso dal nome
    nota     riga breve sotto il prodotto
    alias    altri nomi riconosciuti quando si scrive a mano
    casa     true = c'è sempre in casa, non va nella spesa
*/
const PRODOTTI = {
  // Verdura e frutta
  zucchine: { nome: "Zucchine", rep: "verdura", conta: ["zucchina", "zucchine", "f"] },
  melanzane: { nome: "Melanzane", rep: "verdura", conta: ["melanzana", "melanzane", "f"] },
  carote: { nome: "Carote", rep: "verdura", conta: ["carota", "carote", "f"] },
  sedano: { nome: "Sedano", rep: "verdura" },
  pomodori: { nome: "Pomodori", rep: "verdura", conta: ["pomodoro", "pomodori", "m"] },
  pomodorini: { nome: "Pomodorini", rep: "verdura", conta: ["pomodorino", "pomodorini", "m"] },
  peperoni: { nome: "Peperoni", rep: "verdura", conta: ["peperone", "peperoni", "m"] },
  broccoli: { nome: "Broccoli", rep: "verdura", conta: ["broccolo", "broccoli", "m"] },
  spinaci: { nome: "Spinaci freschi", rep: "verdura", alias: ["spinaci"] },
  funghi: { nome: "Funghi champignon", rep: "verdura", conta: ["fungo champignon", "funghi champignon", "m"], alias: ["funghi", "champignon"] },
  insalata: { nome: "Insalata verde", rep: "verdura", nota: "Prendi un cespo di lattuga, non le buste miste", alias: ["insalata", "lattuga"] },
  rucola: { nome: "Rucola", rep: "verdura" },
  radicchio: { nome: "Radicchio", rep: "verdura" },
  cetrioli: { nome: "Cetrioli", rep: "verdura", conta: ["cetriolo", "cetrioli", "m"] },
  patate: { nome: "Patate", rep: "verdura", conta: ["patata", "patate", "f"] },
  patatedolci: { nome: "Patate dolci", rep: "verdura", conta: ["patata dolce", "patate dolci", "f"] },
  limoni: { nome: "Limoni", rep: "frutta", conta: ["limone", "limoni", "m"] },
  aglio: { nome: "Aglio", rep: "verdura" },
  basilico: { nome: "Basilico", rep: "verdura" },
  prezzemolo: { nome: "Prezzemolo", rep: "verdura" },
  rosmarino: { nome: "Rosmarino", rep: "verdura" },
  mele: { nome: "Mele", rep: "frutta", conta: ["mela", "mele", "f"] },
  banane: { nome: "Banane", rep: "frutta", conta: ["banana", "banane", "f"] },
  fragole: { nome: "Fragole", rep: "frutta", nota: "Solo se sono di stagione", conta: ["fragola", "fragole", "f"] },

  // Carne
  pollo: { nome: "Petto di pollo senza pelle, a fette", rep: "carne", di: "petto di pollo senza pelle", alias: ["pollo", "petto di pollo"] },
  cosce: { nome: "Cosce di pollo senza pelle", rep: "carne", conta: ["coscia di pollo senza pelle", "cosce di pollo senza pelle", "f"], nota: "Chiedi al macellaio di togliere la pelle", alias: ["cosce di pollo"] },
  tacchino: { nome: "Fesa di tacchino senza pelle, a fette", rep: "carne", di: "fesa di tacchino senza pelle", alias: ["tacchino", "fesa di tacchino"] },
  arrostotacchino: { nome: "Arrosto di tacchino senza pelle, in un pezzo", rep: "carne", di: "fesa di tacchino senza pelle", nota: "Semplice, non già condito o ripieno", alias: ["arrosto di tacchino"] },
  macinato: { nome: "Macinato di manzo magro", rep: "carne", nota: "Guarda che ci sia scritto: magro", alias: ["macinato", "carne macinata", "macinato di manzo", "hamburger"] },
  tagliata: { nome: "Manzo magro per tagliata", rep: "carne", di: "manzo magro per tagliata", nota: "Una fetta alta due dita", alias: ["tagliata", "tagliata di manzo"] },
  carpaccio: { nome: "Carpaccio di manzo", rep: "carne", di: "carpaccio di manzo", nota: "Si mangia crudo: compralo il giorno stesso", alias: ["carpaccio"] },
  vitello: { nome: "Fettine di vitello magre", rep: "carne", conta: ["fettina di vitello magra", "fettine di vitello magre", "f"], alias: ["vitello", "fettine di vitello"] },
  maiale: { nome: "Filetto di maiale senza grasso visibile", rep: "carne", alias: ["maiale", "filetto di maiale"] },

  // Pesce
  salmone: { nome: "Salmone fresco a tranci", rep: "pesce", di: "salmone fresco", alias: ["salmone"] },
  gamberetti: { nome: "Gamberetti sgusciati", rep: "pesce", nota: "Vanno bene anche surgelati, senza condimento", alias: ["gamberetti"] },
  gamberi: { nome: "Gamberi sgusciati", rep: "pesce", conta: ["gambero sgusciato", "gamberi sgusciati", "m"], nota: "Vanno bene anche surgelati, senza condimento", alias: ["gamberi"] },
  cozze: { nome: "Cozze fresche", rep: "pesce", di: "cozze fresche", nota: "Comprale il giorno stesso", alias: ["cozze"] },
  polpo: { nome: "Polpo già pulito", rep: "pesce", conta: ["polpo piccolo", "polpi piccoli", "m"], nota: "Piccolo. Va bene anche surgelato", alias: ["polpo"] },
  bastoncini: { nome: "Bastoncini di pesce", rep: "pesce", conta: ["bastoncino di pesce", "bastoncini di pesce", "m"], nota: "Leggi l'etichetta: devono essere senza merluzzo", alias: ["bastoncini"] },

  // Frigo
  uova: { nome: "Uova", rep: "uova", conta: ["uovo", "uova", "m"] },
  albume: { nome: "Albume pronto", rep: "uova", di: "albume", nota: "In bottiglia o in cartone, nel frigo vicino alle uova", alias: ["albume", "albumi"] },
  parmigiano: { nome: "Parmigiano", rep: "formaggi", di: "parmigiano grattugiato" },
  mozzarella: { nome: "Mozzarella light", rep: "formaggi", conta: ["mozzarella light", "mozzarelle light", "f"], nota: "Guarda che ci sia scritto: light", alias: ["mozzarella"] },
  feta: { nome: "Feta light", rep: "formaggi", nota: "Se non si trova, prendi quella normale e usane poca", alias: ["feta"] },
  yogurt: { nome: "Yogurt greco bianco 0% o 2%", rep: "formaggi", nota: "Guarda che ci sia scritto: senza zuccheri aggiunti", alias: ["yogurt", "yogurt greco", "yogurt bianco"] },
  bresaola: { nome: "Bresaola", rep: "salumi" },
  cotto: { nome: "Prosciutto cotto sgrassato", rep: "salumi", nota: "Al banco chiedi di togliere il grasso", alias: ["prosciutto cotto", "prosciutto"] },
  speck: { nome: "Speck magro", rep: "salumi", nota: "Ne basta poco. Togli il grasso", alias: ["speck"] },

  // Dispensa
  pasta: { nome: "Pasta integrale", rep: "pasta", di: "pasta corta integrale", nota: "Guarda che ci sia scritto: integrale", alias: ["pasta"] },
  pastina: { nome: "Pastina integrale", rep: "pasta", nota: "Guarda che ci sia scritto: integrale", alias: ["pastina"] },
  risotto: { nome: "Riso per risotti", rep: "pasta", di: "riso per risotti", alias: ["riso"] },
  basmati: { nome: "Riso basmati", rep: "pasta", alias: ["basmati"] },
  cereali: { nome: "Farro, orzo o quinoa", rep: "pasta", nota: "Basta uno dei tre. L'orzo è quello che sazia di più", alias: ["farro", "orzo", "quinoa"] },
  passata: { nome: "Passata di pomodoro", rep: "condimenti", nota: "Guarda che ci sia scritto: senza zuccheri aggiunti", alias: ["passata"] },
  olio: { nome: "Olio extravergine d'oliva", rep: "condimenti", alias: ["olio", "olio di oliva", "olio d'oliva", "olio extravergine"] },
  pangrattato: { nome: "Pangrattato integrale", rep: "condimenti", nota: "Semplice, senza aromi", alias: ["pangrattato", "pan grattato"] },
  farina: { nome: "Farina integrale", rep: "condimenti", alias: ["farina"] },
  curry: { nome: "Curry in polvere", rep: "condimenti", nota: "Guarda che ci siano solo spezie", alias: ["curry"] },
  paprika: { nome: "Paprika dolce", rep: "condimenti", alias: ["paprika"] },
  origano: { nome: "Origano", rep: "condimenti" },
  peperoncino: { nome: "Peperoncino", rep: "condimenti" },
  aceto: { nome: "Aceto di vino", rep: "condimenti", alias: ["aceto"] },
  avena: { nome: "Fiocchi d'avena semplici", rep: "colazione", nota: "Guarda che ci sia scritto: senza zucchero", alias: ["avena", "fiocchi d'avena", "fiocchi di avena"] },
  miele: { nome: "Miele", rep: "colazione" },
  mandorle: { nome: "Mandorle al naturale", rep: "colazione", nota: "Non salate e non tostate nell'olio", alias: ["mandorle"] },
  noci: { nome: "Noci al naturale", rep: "colazione", nota: "Non salate e non tostate nell'olio", alias: ["noci"] },
  sale: { nome: "Sale", rep: "condimenti", casa: true },

  // Pane
  pane: { nome: "Pane integrale a fette", rep: "pane", di: "pane integrale", nota: "Al primo posto deve esserci: farina integrale", alias: ["pane", "pane integrale", "pane per toast"] },
  piadina: { nome: "Piadina integrale", rep: "pane", conta: ["piadina integrale", "piadine integrali", "f"], nota: "Guarda che ci sia scritto: senza strutto", alias: ["piadina", "piadine"] },
  wrap: { nome: "Wrap integrali", rep: "pane", conta: ["wrap integrale", "wrap integrali", "m"], nota: "Guarda che ci sia scritto: senza strutto", alias: ["wrap"] },
  fettebiscottate: { nome: "Fette biscottate integrali", rep: "colazione", nota: "Guarda che ci sia scritto: senza zuccheri aggiunti", alias: ["fette biscottate"] },
};

/* La lista fissa: questi prodotti si vedono SEMPRE nella schermata Spesa.
   Gli altri compaiono solo quando servono per una ricetta. */
const SEMPRE = [
  "carote", "zucchine", "melanzane", "peperoni", "broccoli", "spinaci", "insalata", "rucola", "pomodori", "sedano", "patate", "limoni", "mele", "banane", "fragole",
  "pollo", "tacchino", "macinato", "vitello",
  "salmone", "gamberi", "bastoncini",
  "uova", "albume", "yogurt", "parmigiano", "mozzarella",
  "bresaola", "cotto",
  "pasta", "basmati", "cereali", "passata", "olio", "avena", "miele", "mandorle", "noci",
  "pane", "fettebiscottate", "wrap",
];

const RICETTE = [
  // ---------------------------------------------------------- PASTA E RISO
  {
    id: "pasta-pomodoro", nome: "Pasta al pomodoro", cat: "pasta", minuti: 25,
    ing: [["pasta", 2, "pugnetto"], ["passata", 1, "bicchiere"], ["carote", 1], ["sedano", 0.5, "costa"], ["olio", 1, "cucchiaio"], ["parmigiano", 1, "cucchiaio"], ["basilico", "qualche foglia"], ["sale", "un pizzico"]],
    con: ["pollo-piastra", "insalata"],
    passi: ["Trita fini la carota e il sedano.", "Falli ammorbidire in padella con l'olio e un goccio d'acqua, 5 minuti.", "Aggiungi la passata e un pizzico di sale. Cuoci 15 minuti a fuoco basso.", "Intanto cuoci la pasta in acqua bollente e scolala.", "Mescola la pasta con il sugo. Finisci con basilico e parmigiano."],
  },
  {
    id: "pasta-pomodorini", nome: "Pasta pomodorini e basilico", cat: "pasta", minuti: 20,
    ing: [["pasta", 2, "pugnetto"], ["pomodorini", 2, "manciata"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", 1, "cucchiaio"], ["basilico", "qualche foglia"], ["parmigiano", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["involtini-bresaola", "carote"],
    passi: ["Metti a cuocere la pasta. Taglia i pomodorini a metà.", "Scalda in padella l'olio con l'aglio intero, 1 minuto.", "Aggiungi i pomodorini e il sale. Cuoci 8 minuti, finché si ammorbidiscono.", "Togli l'aglio e unisci la pasta scolata, con un po' della sua acqua.", "Spegni e aggiungi basilico e parmigiano."],
  },
  {
    id: "pasta-zucchine-gamberetti", nome: "Pasta zucchine e gamberetti", cat: "pasta", minuti: 25,
    ing: [["pasta", 2, "pugnetto"], ["zucchine", 2], ["gamberetti", 2, "manciata"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", 1, "cucchiaio"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["insalata"],
    passi: ["Taglia le zucchine a rondelle sottili.", "Cuocile in padella con olio, aglio e un goccio d'acqua, 8 minuti.", "Intanto cuoci la pasta in acqua bollente.", "Aggiungi i gamberetti alle zucchine. Cuoci 4 minuti, finché sono rosa e sodi.", "Togli l'aglio, unisci la pasta scolata e il prezzemolo tritato."],
  },
  {
    id: "pasta-zucchine-speck", nome: "Pasta zucchine e speck", cat: "pasta", minuti: 25, ritmo: "tanto",
    ing: [["pasta", 2, "pugnetto"], ["zucchine", 2], ["speck", 2, "fetta"], ["olio", "un filo"], ["parmigiano", 1, "cucchiaio"]],
    con: ["pollo-piastra", "carote"],
    passi: ["Taglia le zucchine a rondelle. Togli il grasso dallo speck e fallo a striscioline.", "Scalda lo speck in padella senza olio, 2 minuti. Mettilo da parte.", "Nella stessa padella cuoci le zucchine con l'olio e un goccio d'acqua, 10 minuti.", "Intanto cuoci la pasta. Metti poco sale nell'acqua: lo speck è già salato.", "Mescola pasta, zucchine e speck. Finisci con il parmigiano."],
  },
  {
    id: "pasta-melanzane", nome: "Pasta pomodoro e melanzane", cat: "pasta", minuti: 35,
    ing: [["pasta", 2, "pugnetto"], ["melanzane", 0.5], ["passata", 1, "bicchiere"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", 1, "cucchiaio"], ["parmigiano", 1, "cucchiaio"], ["basilico", "qualche foglia"], ["sale", "un pizzico"]],
    con: ["pollo-piastra", "insalata"],
    passi: ["Taglia la melanzana a cubetti piccoli.", "Cuocila in padella con olio, aglio e mezzo bicchiere d'acqua, con il coperchio, 10 minuti.", "Aggiungi la passata e il sale. Cuoci altri 15 minuti.", "Intanto cuoci la pasta e scolala.", "Togli l'aglio e mescola la pasta con il sugo. Aggiungi basilico e parmigiano."],
  },
  {
    id: "pasta-salmone", nome: "Pasta al salmone", cat: "pasta", minuti: 20, ritmo: "spesso",
    ing: [["pasta", 2, "pugnetto"], ["salmone", 1, "trancio"], ["pomodorini", 1, "manciata"], ["olio", "un filo"], ["limoni", 0.5], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["broccoli"],
    passi: ["Metti a cuocere la pasta.", "Togli la pelle e le spine al salmone. Taglialo a cubetti.", "Scalda l'olio in padella con i pomodorini a metà, 5 minuti.", "Aggiungi il salmone e il sale. Cuoci 5 minuti, finché è chiaro anche dentro.", "Unisci la pasta scolata, un po' di succo di limone e il prezzemolo."],
  },
  {
    id: "pasta-cozze", nome: "Pasta con le cozze", cat: "pasta", minuti: 35,
    ing: [["pasta", 2, "pugnetto"], ["cozze", 0.5, "retina"], ["pomodorini", 1, "manciata"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", 1, "cucchiaio"], ["prezzemolo", 1, "ciuffo"]],
    con: ["insalata"],
    passi: ["Pulisci bene le cozze sotto l'acqua. Butta quelle rotte o già aperte.", "Mettile in pentola con il coperchio a fuoco forte, 5 minuti. Butta quelle rimaste chiuse.", "Togli i gusci. Filtra il liquido e tienine mezzo bicchiere.", "Scalda in padella olio, aglio e pomodorini, 6 minuti. Intanto cuoci la pasta senza sale.", "Unisci la pasta, le cozze e un po' del loro liquido. Mescola 2 minuti.", "Togli l'aglio e aggiungi il prezzemolo."],
  },
  {
    id: "pasta-aglio-olio", nome: "Pasta aglio, olio e peperoncino", cat: "pasta", minuti: 15,
    ing: [["pasta", 2, "pugnetto"], ["aglio", 1, "spicchio"], ["olio", 1, "cucchiaio"], ["peperoncino", "un pizzico"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["gamberi-aria", "broccoli"],
    passi: ["Metti a cuocere la pasta in acqua bollente con poco sale.", "Taglia l'aglio a fettine. Scaldalo in padella con l'olio a fuoco basso, 2 minuti.", "Appena l'aglio è dorato, spegni. Aggiungi il peperoncino.", "Scola la pasta e tieni mezzo bicchiere della sua acqua.", "Mescola tutto in padella con l'acqua, 1 minuto. Aggiungi il prezzemolo."],
  },
  {
    id: "pasta-ragu", nome: "Pasta al ragù magro", cat: "pasta", minuti: 60, ritmo: "tanto",
    ing: [["pasta", 2, "pugnetto"], ["macinato", 1, "pugno"], ["passata", 1, "bicchiere"], ["carote", 1], ["sedano", 0.5, "costa"], ["olio", "un filo"], ["parmigiano", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["insalata"],
    passi: ["Trita fini la carota e il sedano.", "Falli ammorbidire in pentola con l'olio e un goccio d'acqua, 5 minuti.", "Aggiungi il macinato e sgranalo. Cuocilo finché non è più rosa.", "Aggiungi la passata e il sale. Cuoci 40 minuti a fuoco basso, con il coperchio.", "Cuoci la pasta, scolala e condiscila. Finisci con il parmigiano."],
  },
  {
    id: "riso-pollo-zucchine", nome: "Riso con pollo e zucchine", cat: "pasta", minuti: 30,
    ing: [["basmati", 2, "pugnetto"], ["pollo", 2, "fetta"], ["zucchine", 2], ["carote", 0.5], ["olio", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["insalata"],
    passi: ["Cuoci il riso in acqua bollente e scolalo.", "Taglia zucchina e carota a dadini. Taglia il pollo a bocconcini.", "Cuoci le verdure in padella con l'olio e un goccio d'acqua, 8 minuti.", "Aggiungi il pollo e il sale. Cuocilo bene fino al centro, circa 8 minuti: dentro deve essere bianco.", "Unisci il riso e mescola 1 minuto."],
  },
  {
    id: "risotto-funghi", nome: "Risotto ai funghi", cat: "pasta", minuti: 35,
    ing: [["risotto", 2, "pugnetto"], ["funghi", 2, "manciata"], ["carote", 1], ["sedano", 1, "costa"], ["olio", 1, "cucchiaio"], ["parmigiano", 1, "cucchiaio"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["fettine-vitello", "spinaci"],
    passi: ["Fai il brodo: bolli acqua, carota, sedano e sale per 15 minuti. Non usare il dado.", "Pulisci i funghi e tagliali a fettine. Cuocili in pentola con l'olio, 5 minuti.", "Aggiungi il riso e mescola 1 minuto.", "Versa il brodo un mestolo alla volta e mescola. Ci vogliono circa 16 minuti.", "Spegni. Aggiungi parmigiano e prezzemolo."],
  },
  {
    id: "risotto-gamberi", nome: "Risotto ai gamberi", cat: "pasta", minuti: 35,
    ing: [["risotto", 2, "pugnetto"], ["gamberi", 2, "manciata"], ["carote", 1], ["sedano", 1, "costa"], ["olio", 1, "cucchiaio"], ["limoni", 0.5], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["zucchine-aria"],
    passi: ["Fai il brodo: bolli acqua, carota, sedano e sale per 15 minuti. Non usare il dado.", "Scalda l'olio in pentola con il riso, 1 minuto.", "Versa il brodo un mestolo alla volta e mescola. Ci vogliono circa 16 minuti.", "A 5 minuti dalla fine aggiungi i gamberi a pezzetti. Devono diventare rosa e sodi.", "Spegni. Aggiungi un po' di succo di limone e il prezzemolo."],
  },
  {
    id: "minestrina", nome: "Minestrina con parmigiano", cat: "pasta", minuti: 30,
    ing: [["pastina", 1, "pugnetto"], ["carote", 1], ["sedano", 1, "costa"], ["olio", "un filo"], ["parmigiano", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["arrosto-tacchino", "carote"],
    passi: ["Taglia la carota e il sedano a pezzetti piccoli.", "Bollili in 2 bicchieri d'acqua a persona, con il sale, per 20 minuti. Non usare il dado.", "Aggiungi la pastina e cuocila per i minuti scritti sulla confezione.", "Spegni. Aggiungi l'olio e il parmigiano."],
  },
  {
    id: "cereali-verdure", nome: "Farro, orzo o quinoa con verdure", cat: "pasta", minuti: 35, ritmo: "spesso",
    ing: [["cereali", 2, "pugnetto"], ["zucchine", 1], ["carote", 1], ["pomodorini", 1, "manciata"], ["olio", 1, "cucchiaio"], ["basilico", "qualche foglia"], ["sale", "un pizzico"]],
    con: ["pollo-piastra", "broccoli"],
    passi: ["Sciacqua il farro, l'orzo o la quinoa sotto l'acqua.", "Cuocilo in acqua bollente per i minuti scritti sulla confezione.", "Taglia zucchina e carota a dadini. Cuocile in padella con metà olio e un goccio d'acqua, 10 minuti.", "Scola e mescola con le verdure e i pomodorini a metà.", "Aggiungi il resto dell'olio e il basilico. È buono caldo o freddo."],
  },

  // ---------------------------------------------------------------- CARNE
  {
    id: "pollo-piastra", nome: "Petto di pollo alla piastra", cat: "carne", minuti: 15, ritmo: "spesso",
    ing: [["pollo", 2, "fetta"], ["limoni", 0.5], ["olio", "un filo"], ["rosmarino", 1, "rametto"], ["sale", "un pizzico"]],
    con: ["broccoli", "patate-dolci"],
    passi: ["Condisci il pollo con limone, rosmarino e un pizzico di sale. Aspetta 5 minuti.", "Scalda bene la piastra.", "Cuoci il pollo 4 o 5 minuti per lato.", "Taglia la fetta più spessa: deve essere cotta bene fino al centro, bianca, mai rosa.", "Aggiungi l'olio a crudo e servi."],
  },
  {
    id: "pollo-forno", nome: "Pollo al forno", cat: "carne", minuti: 55,
    ing: [["cosce", 1], ["carote", 1], ["patate", 1], ["olio", 1, "cucchiaio"], ["rosmarino", 1, "rametto"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["insalata"],
    passi: ["Accendi il forno a 200 gradi.", "Taglia patata e carota a pezzi. Mettile nella teglia con il pollo.", "Condisci con olio, limone, rosmarino e sale. Mescola con le mani.", "Cuoci 45 minuti. Gira tutto a metà cottura.", "Controlla vicino all'osso: il pollo deve essere cotto bene fino al centro, senza parti rosa."],
  },
  {
    id: "pollo-impanato", nome: "Pollo impanato", cat: "carne", minuti: 25, aria: { gradi: 190, minuti: 12 },
    ing: [["pollo", 2, "fetta"], ["albume", "un goccio"], ["pangrattato", 1, "pugnetto"], ["paprika", "un pizzico"], ["olio", "un filo"], ["sale", "un pizzico"]],
    con: ["carote", "patate-dolci"],
    passi: ["Taglia il pollo a bocconcini.", "Mescola l'albume con il sale. Mescola il pangrattato con la paprika.", "Passa i bocconcini nell'albume, poi nel pangrattato.", "Mettili nel cestello, staccati tra loro, con un filo d'olio sopra.", "Cuoci a 190 gradi per 12 minuti. Girali a metà.", "Aprine uno: deve essere cotto bene fino al centro, bianco dentro."],
  },
  {
    id: "cotolette-pollo", nome: "Cotolette di pollo", cat: "carne", minuti: 25, aria: { gradi: 190, minuti: 14 },
    ing: [["pollo", 2, "fetta"], ["albume", "un goccio"], ["pangrattato", 1, "pugnetto"], ["olio", "un filo"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["zucchine-aria", "carote"],
    passi: ["Batti le fette di pollo, così sono tutte sottili uguali.", "Passale nell'albume con il sale, poi nel pangrattato. Premi bene.", "Mettile nel cestello senza sovrapporle, con un filo d'olio sopra.", "Cuoci a 190 gradi per 14 minuti. Girale a metà.", "Taglia al centro: devono essere cotte bene fino al centro. Servi con il limone."],
  },
  {
    id: "spiedini-pollo", nome: "Spiedini di pollo", cat: "carne", minuti: 30, aria: { gradi: 190, minuti: 14 },
    ing: [["pollo", 2, "fetta"], ["zucchine", 0.5], ["peperoni", 0.5], ["olio", "un filo"], ["paprika", "un pizzico"], ["sale", "un pizzico"]],
    con: ["insalata", "patate-dolci"],
    passi: ["Se gli stecchini sono di legno, lasciali in acqua 10 minuti.", "Taglia pollo, zucchina e peperone a pezzi della stessa misura.", "Condisci con olio, paprika e sale. Infila i pezzi negli stecchini.", "Cuoci a 190 gradi per 14 minuti. Gira gli spiedini a metà.", "Taglia un pezzo di pollo: deve essere cotto bene fino al centro."],
  },
  {
    id: "pollo-peperoni", nome: "Pollo con peperoni", cat: "carne", minuti: 35,
    ing: [["pollo", 2, "fetta"], ["peperoni", 1], ["passata", 0.5, "bicchiere"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", 1, "cucchiaio"], ["basilico", "qualche foglia"], ["sale", "un pizzico"]],
    con: ["patate-forno"],
    passi: ["Taglia il peperone a strisce e il pollo a bocconcini.", "Cuoci il peperone con olio, aglio e un goccio d'acqua, con il coperchio, 12 minuti.", "Aggiungi il pollo e mescola finché è bianco fuori.", "Aggiungi la passata e il sale. Cuoci 12 minuti.", "Controlla che il pollo sia cotto bene fino al centro. Togli l'aglio e aggiungi il basilico."],
  },
  {
    id: "pollo-curry", nome: "Pollo al curry leggero con riso basmati", cat: "carne", minuti: 30,
    ing: [["pollo", 2, "fetta"], ["basmati", 2, "pugnetto"], ["yogurt", 2, "cucchiaio"], ["carote", 1], ["curry", 1, "cucchiaino"], ["olio", "un filo"], ["sale", "un pizzico"]],
    con: ["broccoli"],
    passi: ["Cuoci il riso in acqua bollente e scolalo.", "Taglia la carota a rondelle sottili. Cuocila con l'olio e mezzo bicchiere d'acqua, 8 minuti.", "Aggiungi il pollo a bocconcini, il curry e il sale.", "Cuoci 10 minuti, finché il pollo è cotto bene fino al centro.", "Spegni il fuoco, aspetta 1 minuto e unisci lo yogurt. Servi con il riso."],
  },
  {
    id: "insalata-pollo", nome: "Insalata di pollo", cat: "carne", minuti: 20, ritmo: "spesso",
    ing: [["pollo", 2, "fetta"], ["insalata", 2, "manciata"], ["pomodorini", 1, "manciata"], ["carote", 1], ["olio", 1, "cucchiaio"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["patate-dolci"],
    passi: ["Cuoci il pollo sulla piastra calda, 4 o 5 minuti per lato.", "Controlla che sia cotto bene fino al centro. Lascialo intiepidire e taglialo a strisce.", "Lava l'insalata e i pomodorini. Grattugia la carota.", "Metti tutto in una ciotola.", "Condisci con olio, limone e un pizzico di sale."],
  },
  {
    id: "cotoletta-tacchino", nome: "Cotoletta di tacchino", cat: "carne", minuti: 20, aria: { gradi: 190, minuti: 12 },
    ing: [["tacchino", 2, "fetta"], ["albume", "un goccio"], ["pangrattato", 1, "pugnetto"], ["olio", "un filo"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["carote", "patate-forno"],
    passi: ["Batti le fette di tacchino per farle sottili.", "Passale nell'albume con il sale, poi nel pangrattato.", "Mettile nel cestello senza sovrapporle, con un filo d'olio sopra.", "Cuoci a 190 gradi per 12 minuti. Girale a metà.", "Taglia al centro: deve essere cotta bene fino al centro. Servi con il limone."],
  },
  {
    id: "arrosto-tacchino", nome: "Arrosto di tacchino", cat: "carne", minuti: 75, ritmo: "spesso",
    ing: [["arrostotacchino", 1, "pezzo"], ["carote", 1], ["sedano", 1, "costa"], ["olio", 1, "cucchiaio"], ["rosmarino", 1, "rametto"], ["sale", "un pizzico"]],
    con: ["patate-forno", "spinaci"],
    passi: ["Accendi il forno a 180 gradi. Taglia carota e sedano a pezzi.", "Massaggia la carne con olio, rosmarino e sale.", "Mettila nella teglia con le verdure e mezzo bicchiere d'acqua.", "Cuoci circa 50 minuti e giralo a metà. Se il pezzo è grande serve più tempo, anche un'ora e mezza.", "Taglia nel punto più spesso: deve essere cotto bene fino al centro, con il succo trasparente.", "Aspetta 10 minuti e taglialo a fette. Servi con le verdure."],
  },
  {
    id: "hamburger", nome: "Hamburger di manzo", cat: "carne", minuti: 20, aria: { gradi: 190, minuti: 12 }, ritmo: "tanto",
    ing: [["macinato", 1, "pugno"], ["insalata", 1, "manciata"], ["pomodori", 1], ["olio", "un filo"], ["origano", "un pizzico"], ["sale", "un pizzico"]],
    con: ["patate-dolci", "zucchine-aria"],
    passi: ["Mescola il macinato con origano e sale.", "Fai un hamburger alto un dito. Schiaccia un po' il centro.", "Cuoci a 190 gradi per 12 minuti. Giralo a metà.", "Taglia al centro: deve essere cotto bene fino al centro, non più rosa.", "Servi con insalata e pomodoro, conditi con l'olio."],
  },
  {
    id: "tagliata-manzo", nome: "Tagliata di manzo", cat: "carne", minuti: 15, ritmo: "tanto",
    ing: [["tagliata", 1, "fetta"], ["rucola", 1, "manciata"], ["pomodorini", 1, "manciata"], ["olio", "un filo"], ["parmigiano", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["patate-forno", "carote"],
    passi: ["Togli la carne dal frigo 20 minuti prima. Togli il grasso visibile.", "Scalda molto bene la piastra.", "Cuoci la carne 4 minuti per lato, di più se la vuoi ben cotta.", "Aspetta 5 minuti, poi tagliala a strisce.", "Servila su rucola e pomodorini, con olio, sale e parmigiano."],
  },
  {
    id: "carpaccio-manzo", nome: "Carpaccio di manzo", cat: "carne", minuti: 10, ritmo: "tanto",
    ing: [["carpaccio", 8, "fetta"], ["rucola", 1, "manciata"], ["limoni", 0.5], ["olio", 1, "cucchiaio"], ["parmigiano", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["carote", "patate-forno"],
    passi: ["Tieni la carne in frigo fino all'ultimo. Va mangiata il giorno in cui la compri.", "Stendi le fette su un piatto.", "Lava e asciuga la rucola. Mettila sopra la carne.", "Mescola olio, succo di limone e sale. Versa sopra.", "Finisci con il parmigiano e servi subito."],
  },
  {
    id: "fettine-vitello", nome: "Fettine di vitello", cat: "carne", minuti: 10,
    ing: [["vitello", 2], ["olio", "un filo"], ["rosmarino", 1, "rametto"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["funghi", "patate-forno"],
    passi: ["Asciuga le fettine con carta da cucina.", "Scalda bene la padella con l'olio e il rosmarino.", "Cuoci le fettine 2 o 3 minuti per lato.", "Aggiungi il sale e un po' di succo di limone. Servi subito."],
  },
  {
    id: "scaloppine-limone", nome: "Scaloppine al limone", cat: "carne", minuti: 15,
    ing: [["vitello", 2], ["farina", "un po'"], ["limoni", 1], ["olio", 1, "cucchiaio"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["carote", "spinaci"],
    passi: ["Passa le fettine nella farina e scuotile bene.", "Scalda l'olio in padella. Cuoci le fettine 2 minuti per lato.", "Aggiungi il succo di limone, mezzo bicchiere d'acqua e il sale.", "Cuoci ancora 3 minuti, finché si forma una cremina.", "Aggiungi il prezzemolo tritato e servi."],
  },
  {
    id: "polpette-aria", nome: "Polpette", cat: "carne", minuti: 30, aria: { gradi: 190, minuti: 13 }, ritmo: "tanto",
    ing: [["macinato", 1, "pugno"], ["albume", "un goccio"], ["avena", 1, "pugnetto"], ["parmigiano", 1, "cucchiaio"], ["prezzemolo", 1, "ciuffo"], ["olio", "un filo"], ["sale", "un pizzico"]],
    con: ["zucchine-aria", "carote"],
    passi: ["Trita i fiocchi d'avena. Mescola macinato, albume, avena, parmigiano, prezzemolo e sale.", "Se l'impasto è troppo morbido, aggiungi un po' di avena tritata.", "Fai polpette grandi come una noce. Ungile con poco olio.", "Cuoci a 190 gradi per 13 minuti. Girale a metà.", "Aprine una: deve essere cotta bene fino al centro, non più rosa."],
  },
  {
    id: "polpette-sugo", nome: "Polpette al sugo", cat: "carne", minuti: 45, ritmo: "tanto",
    ing: [["macinato", 1, "pugno"], ["albume", "un goccio"], ["avena", 1, "pugnetto"], ["parmigiano", 1, "cucchiaio"], ["passata", 1, "bicchiere"], ["carote", 0.5], ["sedano", 0.5, "costa"], ["olio", 1, "cucchiaio"], ["sale", "un pizzico"]],
    con: ["spinaci", "carote"],
    passi: ["Trita i fiocchi d'avena. Mescola macinato, albume, avena, parmigiano e sale. Fai polpette piccole.", "Trita carota e sedano. Falli ammorbidire con l'olio e un goccio d'acqua, 5 minuti.", "Aggiungi la passata e mezzo bicchiere d'acqua. Porta a bollore.", "Metti le polpette nel sugo. Cuoci 25 minuti con il coperchio, a fuoco basso.", "Aprine una: deve essere cotta bene fino al centro."],
  },
  {
    id: "filetto-maiale", nome: "Filetto di maiale", cat: "carne", minuti: 25, aria: { gradi: 190, minuti: 14 },
    ing: [["maiale", 3, "fetta"], ["olio", "un filo"], ["rosmarino", 1, "rametto"], ["paprika", "un pizzico"], ["sale", "un pizzico"]],
    con: ["peperoni", "patate-dolci"],
    passi: ["Taglia il filetto a fette alte due dita. Togli il grasso che vedi.", "Condisci con olio, rosmarino, paprika e sale.", "Metti le fette nel cestello, staccate tra loro.", "Cuoci a 190 gradi per 14 minuti. Girale a metà.", "Taglia una fetta: deve essere cotta bene fino al centro. Aspetta 3 minuti e servi."],
  },

  // ---------------------------------------------------------------- PESCE
  {
    id: "salmone-aria", nome: "Salmone", cat: "pesce", minuti: 15, aria: { gradi: 180, minuti: 10 }, ritmo: "spesso",
    ing: [["salmone", 1, "trancio"], ["limoni", 0.5], ["olio", "un filo"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["broccoli", "patate-forno"],
    passi: ["Asciuga il salmone con carta da cucina. Controlla che non ci siano spine.", "Condiscilo con olio, sale e un po' di limone.", "Mettilo nel cestello con la pelle in basso.", "Cuoci a 180 gradi per 10 minuti. Non serve girarlo.", "È pronto quando si sfalda con la forchetta anche al centro. Aggiungi il prezzemolo."],
  },
  {
    id: "gamberi-aria", nome: "Gamberi", cat: "pesce", minuti: 15, aria: { gradi: 190, minuti: 7 },
    ing: [["gamberi", 2, "manciata"], ["olio", "un filo"], ["aglio", [1, 1, 2, 2], "spicchio"], ["limoni", 0.5], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["zucchine-aria", "cereali-verdure"],
    passi: ["Se sono surgelati, falli scongelare in frigo. Asciugali bene.", "Condiscili con olio, aglio a pezzi e sale.", "Mettili nel cestello in un solo strato.", "Cuoci a 190 gradi per 7 minuti. Scuoti il cestello a metà.", "Devono essere rosa e sodi. Togli l'aglio, aggiungi limone e prezzemolo."],
  },
  {
    id: "bastoncini-aria", nome: "Bastoncini di pesce", cat: "pesce", minuti: 12, aria: { gradi: 200, minuti: 10 },
    ing: [["bastoncini", 4], ["limoni", 0.5], ["insalata", 1, "manciata"], ["olio", "un filo"]],
    con: ["carote", "patate-dolci"],
    passi: ["Non scongelare i bastoncini e non aggiungere olio.", "Mettili nel cestello, staccati tra loro.", "Cuoci a 200 gradi per 10 minuti. Girali a metà.", "Controlla che siano dorati fuori e ben caldi dentro.", "Servi con il limone e l'insalata, condita con l'olio."],
  },
  {
    id: "polpo-patate", nome: "Polpo con patate", cat: "pesce", minuti: 70,
    ing: [["polpo", 0.5], ["patate", 2], ["sedano", 1, "costa"], ["olio", 1, "cucchiaio"], ["limoni", 0.5], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["insalata"],
    passi: ["Se il polpo è surgelato, fallo scongelare in frigo dalla sera prima.", "Mettilo in acqua bollente. Cuoci circa 45 minuti a fuoco basso, finché la forchetta entra facilmente.", "Spegni e lascialo nella sua acqua 15 minuti.", "Intanto bolli le patate con la buccia, circa 30 minuti. Pelale e tagliale a pezzi.", "Taglia il polpo a pezzi. Mescolalo con patate e sedano a fettine.", "Condisci con olio, limone, prezzemolo e poco sale."],
  },

  // --------------------------------------------------------- UOVA E ALTRO
  {
    id: "frittata-zucchine", nome: "Frittata di zucchine", cat: "uova", minuti: 30, aria: { gradi: 170, minuti: 16 },
    ing: [["uova", 1], ["albume", 0.5, "bicchiere"], ["zucchine", 1], ["parmigiano", 1, "cucchiaio"], ["olio", "un filo"], ["sale", "un pizzico"]],
    con: ["insalata", "carote"],
    passi: ["Grattugia la zucchina e strizzala bene con le mani.", "Sbatti uova e albume con parmigiano e sale. Unisci la zucchina.", "Ungi con l'olio una teglia piccola che entra nel cestello. Versa tutto.", "Cuoci a 170 gradi per 16 minuti.", "Infila uno stecchino al centro: deve uscire asciutto. Se serve, cuoci altri 3 minuti."],
  },
  {
    id: "frittata-verdure", nome: "Frittata con verdure", cat: "uova", minuti: 25,
    ing: [["uova", 1], ["albume", 0.5, "bicchiere"], ["carote", 0.5], ["peperoni", 0.5], ["spinaci", 1, "manciata"], ["parmigiano", 1, "cucchiaio"], ["olio", "un filo"], ["sale", "un pizzico"]],
    con: ["insalata", "patate-forno"],
    passi: ["Taglia carota e peperone a dadini piccoli.", "Cuocili in padella con l'olio e un goccio d'acqua, 8 minuti. Aggiungi gli spinaci per 2 minuti.", "Sbatti uova e albume con parmigiano e sale. Versale sulle verdure.", "Cuoci con il coperchio a fuoco basso, 6 minuti.", "Girala con un piatto e cuoci altri 2 minuti, finché è soda."],
  },
  {
    id: "uova-spinaci", nome: "Uova strapazzate con spinaci", cat: "uova", minuti: 10,
    ing: [["uova", 1], ["albume", 0.5, "bicchiere"], ["spinaci", 2, "manciata"], ["olio", "un filo"], ["pane", 1, "fetta"], ["sale", "un pizzico"]],
    con: ["carote", "pomodori"],
    passi: ["Lava gli spinaci. Cuocili in padella con l'olio, 3 minuti.", "Sbatti uova e albume con un pizzico di sale.", "Versale sugli spinaci a fuoco basso e mescola piano.", "Cuoci 3 minuti, finché non c'è più uovo liquido.", "Servi con il pane tostato."],
  },
  {
    id: "involtini-bresaola", nome: "Involtini di bresaola e rucola", cat: "uova", minuti: 10,
    ing: [["bresaola", 8, "fetta"], ["rucola", 1, "manciata"], ["parmigiano", 1, "cucchiaio"], ["olio", "un filo"], ["limoni", 0.5], ["pane", 1, "fetta"]],
    con: ["carote", "cereali-verdure"],
    passi: ["Lava e asciuga la rucola.", "Condiscila con olio, limone e parmigiano. Non serve il sale.", "Metti un po' di rucola su ogni fetta di bresaola.", "Arrotola le fette e servi con il pane."],
  },
  {
    id: "piadina-bresaola", nome: "Piadina bresaola e rucola", cat: "uova", minuti: 10,
    ing: [["piadina", 1], ["bresaola", 6, "fetta"], ["rucola", 1, "manciata"], ["pomodori", 1], ["olio", "un filo"]],
    con: ["carote"],
    passi: ["Lava e asciuga la rucola. Taglia il pomodoro a fettine.", "Scalda la piadina in padella senza olio, 1 minuto per lato.", "Metti sopra bresaola, rucola e pomodoro.", "Aggiungi l'olio, piega la piadina e servi."],
  },
  {
    id: "wrap-pollo", nome: "Wrap pollo e insalata", cat: "uova", minuti: 20,
    ing: [["wrap", 1], ["pollo", 2, "fetta"], ["insalata", 1, "manciata"], ["pomodori", 1], ["yogurt", 1, "cucchiaio"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["carote"],
    passi: ["Cuoci il pollo sulla piastra calda, 4 o 5 minuti per lato.", "Controlla che sia cotto bene fino al centro. Taglialo a strisce.", "Mescola lo yogurt con qualche goccia di limone e un pizzico di sale.", "Scalda il wrap in padella, 30 secondi per lato.", "Spalma lo yogurt. Aggiungi insalata, pomodoro e pollo, poi arrotola."],
  },
  {
    id: "toast-cotto", nome: "Toast integrale con prosciutto cotto", cat: "uova", minuti: 10, ritmo: "tanto",
    ing: [["pane", 2, "fetta"], ["cotto", 3, "fetta"], ["mozzarella", 0.5], ["pomodori", 1]],
    con: ["insalata", "carote"],
    passi: ["Taglia la mozzarella a fettine e asciugala con carta da cucina.", "Metti prosciutto e mozzarella tra le due fette di pane.", "Tosta in padella senza olio, 3 minuti per lato, con il coperchio.", "Servi con il pomodoro a fette."],
  },
  {
    id: "caprese", nome: "Caprese", cat: "uova", minuti: 10, ritmo: "tanto",
    ing: [["mozzarella", 1], ["pomodori", 2], ["basilico", "qualche foglia"], ["olio", "un filo"], ["origano", "un pizzico"], ["pane", 1, "fetta"], ["sale", "un pizzico"]],
    con: ["carote", "melanzane-grigliate"],
    passi: ["Scola la mozzarella e tagliala a fette.", "Lava i pomodori e tagliali a fette.", "Metti nel piatto una fetta di pomodoro e una di mozzarella, una dopo l'altra.", "Condisci con olio, sale, origano e basilico. Servi con il pane."],
  },
  {
    id: "insalata-greca", nome: "Insalata greca con feta", cat: "uova", minuti: 10, ritmo: "tanto",
    ing: [["feta", 1, "fetta"], ["pomodori", 2], ["cetrioli", 0.5], ["peperoni", 0.5], ["insalata", 1, "manciata"], ["olio", 1, "cucchiaio"], ["origano", "un pizzico"]],
    con: ["pollo-piastra"],
    passi: ["Lava tutte le verdure.", "Taglia pomodori, cetriolo e peperone a pezzi. Spezza l'insalata.", "Aggiungi la feta a cubetti piccoli.", "Condisci con olio e origano. Non serve il sale: la feta è già salata."],
  },

  // ------------------------------------------------------------- CONTORNI
  {
    id: "carote", nome: "Carote", cat: "contorni", minuti: 20, ritmo: "spesso",
    ing: [["carote", 2], ["olio", "un filo"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["pollo-piastra", "salmone-aria"],
    passi: ["Pela le carote e tagliale a rondelle.", "Mettile in padella con mezzo bicchiere d'acqua e il sale.", "Cuoci con il coperchio 12 minuti, finché sono morbide.", "Togli il coperchio e fai asciugare l'acqua.", "Aggiungi olio e prezzemolo. Sono buone anche crude, grattugiate."],
  },
  {
    id: "zucchine-aria", nome: "Zucchine in friggitrice", cat: "contorni", minuti: 20, aria: { gradi: 190, minuti: 14 },
    ing: [["zucchine", 2], ["olio", "un filo"], ["pangrattato", "una spolverata"], ["origano", "un pizzico"], ["sale", "un pizzico"]],
    con: ["cotoletta-tacchino", "gamberi-aria"],
    passi: ["Taglia le zucchine a bastoncini. Asciugale bene.", "Mescolale con olio, pangrattato, origano e sale.", "Mettile nel cestello, senza riempirlo troppo.", "Cuoci a 190 gradi per 14 minuti. Scuoti il cestello a metà."],
  },
  {
    id: "melanzane-aria", nome: "Melanzane in friggitrice", cat: "contorni", minuti: 25, aria: { gradi: 190, minuti: 16 },
    ing: [["melanzane", 0.5], ["olio", 1, "cucchiaio"], ["origano", "un pizzico"], ["sale", "un pizzico"]],
    con: ["spiedini-pollo", "filetto-maiale"],
    passi: ["Taglia la melanzana a cubetti.", "Mescolala subito con olio, origano e sale.", "Mettila nel cestello, senza riempirlo troppo.", "Cuoci a 190 gradi per 16 minuti. Scuoti il cestello a metà.", "Deve essere morbida dentro. Se serve, cuoci altri 3 minuti."],
  },
  {
    id: "melanzane-grigliate", nome: "Melanzane grigliate", cat: "contorni", minuti: 25,
    ing: [["melanzane", 0.5], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", "un filo"], ["prezzemolo", 1, "ciuffo"], ["aceto", "un goccio"], ["sale", "un pizzico"]],
    con: ["pollo-piastra", "tagliata-manzo"],
    passi: ["Taglia la melanzana a fette alte mezzo dito.", "Scalda bene la piastra, senza olio.", "Cuoci le fette 4 minuti per lato, finché sono morbide.", "Mescola olio, aceto, aglio a pezzi, prezzemolo e sale.", "Condisci le fette e aspetta 10 minuti. Togli l'aglio."],
  },
  {
    id: "peperoni", nome: "Peperoni", cat: "contorni", minuti: 30,
    ing: [["peperoni", 1], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", "un filo"], ["aceto", "un goccio"], ["sale", "un pizzico"]],
    con: ["filetto-maiale", "pollo-piastra"],
    passi: ["Lava il peperone, togli i semi e taglialo a strisce.", "Mettilo in padella con olio, aglio, sale e mezzo bicchiere d'acqua.", "Cuoci con il coperchio 20 minuti, a fuoco medio.", "Togli il coperchio, aggiungi l'aceto e cuoci 2 minuti.", "Togli l'aglio e servi."],
  },
  {
    id: "broccoli", nome: "Broccoli", cat: "contorni", minuti: 15, ritmo: "spesso",
    ing: [["broccoli", 0.5], ["olio", "un filo"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["salmone-aria", "pollo-piastra"],
    passi: ["Dividi il broccolo in cimette e lavale.", "Cuocile a vapore, o in poca acqua bollente, 8 minuti.", "Scolale quando la forchetta entra ma sono ancora verdi.", "Condisci con olio, limone e sale."],
  },
  {
    id: "spinaci", nome: "Spinaci", cat: "contorni", minuti: 10,
    ing: [["spinaci", 4, "manciata"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", "un filo"], ["limoni", 0.5], ["sale", "un pizzico"]],
    con: ["arrosto-tacchino", "salmone-aria"],
    passi: ["Lava bene gli spinaci.", "Mettili in padella ancora bagnati, con il coperchio, 4 minuti.", "Scola l'acqua. Aggiungi olio, aglio e sale e cuoci 2 minuti.", "Togli l'aglio e aggiungi qualche goccia di limone."],
  },
  {
    id: "funghi", nome: "Funghi", cat: "contorni", minuti: 20,
    ing: [["funghi", 2, "manciata"], ["aglio", [1, 1, 2, 2], "spicchio"], ["olio", "un filo"], ["prezzemolo", 1, "ciuffo"], ["sale", "un pizzico"]],
    con: ["fettine-vitello", "scaloppine-limone"],
    passi: ["Pulisci i funghi con un panno umido e tagliali a fette.", "Scalda in padella l'olio con l'aglio, 1 minuto.", "Aggiungi i funghi e cuoci 10 minuti, finché l'acqua è asciugata.", "Aggiungi il sale alla fine. Togli l'aglio e metti il prezzemolo."],
  },
  {
    id: "insalata", nome: "Insalata", cat: "contorni", minuti: 5,
    ing: [["insalata", 2, "manciata"], ["carote", 0.5], ["olio", "un filo"], ["aceto", "un goccio"], ["sale", "un pizzico"]],
    con: ["pollo-impanato", "salmone-aria"],
    passi: ["Lava bene l'insalata e asciugala.", "Grattugia la carota.", "Metti tutto in una ciotola.", "Condisci solo prima di mangiare, con olio, aceto e sale."],
  },
  {
    id: "rucola-radicchio", nome: "Rucola e radicchio", cat: "contorni", minuti: 5,
    ing: [["rucola", 1, "manciata"], ["radicchio", 1, "manciata"], ["olio", "un filo"], ["aceto", "un goccio"], ["sale", "un pizzico"]],
    con: ["tagliata-manzo", "pollo-piastra"],
    passi: ["Lava la rucola e il radicchio. Asciugali bene.", "Taglia il radicchio a strisce sottili.", "Mescola tutto in una ciotola.", "Condisci con olio, aceto e sale."],
  },
  {
    id: "pomodori", nome: "Pomodori", cat: "contorni", minuti: 5,
    ing: [["pomodori", 2], ["olio", "un filo"], ["basilico", "qualche foglia"], ["origano", "un pizzico"], ["sale", "un pizzico"]],
    con: ["cotolette-pollo", "gamberi-aria"],
    passi: ["Lava i pomodori e tagliali a spicchi.", "Aggiungi sale e origano.", "Condisci con l'olio e mescola.", "Aggiungi il basilico spezzato con le mani."],
  },
  {
    id: "patate-forno", nome: "Patate al forno", cat: "contorni", minuti: 50,
    ing: [["patate", 2], ["olio", 1, "cucchiaio"], ["rosmarino", 1, "rametto"], ["sale", "un pizzico"]],
    con: ["pollo-piastra", "salmone-aria"],
    passi: ["Accendi il forno a 200 gradi.", "Pela le patate e tagliale a pezzi non troppo grandi. Sciacquale e asciugale.", "Mescolale con olio, rosmarino e sale.", "Stendile nella teglia in un solo strato.", "Cuoci 40 minuti. Girale a metà, finché sono dorate."],
  },
  {
    id: "patate-dolci", nome: "Patate dolci", cat: "contorni", minuti: 30, aria: { gradi: 190, minuti: 18 },
    ing: [["patatedolci", 1], ["olio", "un filo"], ["paprika", "un pizzico"], ["sale", "un pizzico"]],
    con: ["spiedini-pollo", "salmone-aria"],
    passi: ["Pela la patata dolce e tagliala a bastoncini.", "Asciugali bene. Mescolali con olio e paprika.", "Mettili nel cestello, senza riempirlo troppo.", "Cuoci a 190 gradi per 18 minuti. Scuoti il cestello a metà.", "Aggiungi il sale alla fine."],
  },
];

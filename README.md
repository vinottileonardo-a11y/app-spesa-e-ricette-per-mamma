# app-spesa-e-ricette-per-mamma

App in italiano per il telefono, con due schermate: **Ricette** e **Spesa**.
HTML, CSS e JavaScript semplici, senza server. Funziona anche senza internet.

## Vederla sul computer

Apri `index.html` con un doppio clic. Per provare anche l'uso senza internet:

    python3 -m http.server 8000

e poi apri http://localhost:8000

## Cambiare le ricette o la spesa

Si modifica solo `ricette.js`: le istruzioni sono all'inizio del file.
Dopo ogni modifica:

    node controlli/controllo.mjs

Cerca gli ingredienti vietati e gli altri errori in tutte le ricette.

## File

- `ricette.js`: ricette, prodotti, reparti e lista fissa della spesa
- `app.js`, `stile.css`, `index.html`: l'app
- `sw.js`, `manifest.webmanifest`, `icone/`: installazione sul telefono e uso senza internet
- `controlli/prova.cjs`: prova completa a misura di telefono (serve Playwright)
- `controlli/icone.cjs`: rifà le icone (serve Playwright)

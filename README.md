# ZELA2000 Portfolio

Portfolio bilingue di Gabriele Bovina, generato come sito statico con Astro e pubblicato su GitHub Pages.

## Avvio locale

Requisiti: Node.js 20.19+ e Corepack.

```sh
corepack pnpm install
corepack pnpm dev
```

Per controllare la build di produzione:

```sh
corepack pnpm build
corepack pnpm preview
```

## Aggiornare i contenuti

Non serve modificare i componenti per aggiornare testi, competenze, esperienze, progetti o appunti:

- Profilo, navigazione e testi delle pagine: `src/data/site.it.json` e `src/data/site.en.json`.
- Progetti: un file Markdown per lingua in `src/content/projects/`.
- Appunti: un file Markdown per lingua in `src/content/notes/`.
- Immagini: aggiungi file ottimizzati in `public/images/` e usa percorsi come `/images/projects/nome-progetto.webp`.

La procedura dettagliata e i modelli da copiare sono in [GUIDA-CONTENUTI.md](GUIDA-CONTENUTI.md). Puoi modificare i file in VS Code oppure usare **Edit this file** su GitHub. Un push su `main` avvia automaticamente la pubblicazione.

## Struttura e lingue

- Italiano: `/`, `/profilo/`, `/percorso-network/`, `/progetti/`, `/appunti/`, `/dietro-le-quinte/`, `/contatti/`.
- Inglese: `/en/` e le pagine equivalenti sotto `/en/`.
- URL, title, description, canonical, hreflang, Open Graph e dati strutturati sono generati per ogni pagina.
- Astro genera `sitemap-index.xml`; `robots.txt` lo segnala ai crawler.
- La pagina **Come è fatto / Behind the scenes** spiega la struttura anche ai visitatori.

## Pubblicazione e Google

Il workflow `.github/workflows/deploy.yml` compila e pubblica su GitHub Pages. In **Settings → Pages**, seleziona **GitHub Actions**. Il dominio personalizzato `zela2000.org` è configurato in `public/CNAME`.

Per controllare l'indicizzazione, verifica il dominio in Google Search Console tramite DNS e invia `https://zela2000.org/sitemap-index.xml`. L'indicizzazione e il posizionamento dipendono anche da contenuti utili, citazioni e tempo: nessuna modifica tecnica può garantire una posizione specifica.

Il sito è statico e non include un pannello di amministrazione: non espone token GitHub nel browser e non richiede un servizio OAuth esterno.

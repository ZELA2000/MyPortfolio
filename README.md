# ZELA2000 Portfolio

Portfolio bilingue di Gabriele Bovina, generato come sito statico con Astro e pubblicato su GitHub Pages.

## Quick start: aggiungi contenuti senza modificare componenti

Requisiti: Node.js 20.19+ e Corepack. Dalla cartella del progetto avvia:

```sh
corepack pnpm content
```

La procedura guidata ti chiede di scegliere se creare un **progetto**, un **appunto** o aggiungere una **voce al profilo**. Inserisci i contenuti in italiano (IT) e in inglese (EN), termina ciascun corpo Markdown inserendo un punto (`.`) da solo su una riga, controlla il riepilogo e conferma per salvare. I testi non vengono tradotti automaticamente: prepara entrambe le versioni. Puoi interrompere in qualsiasi momento con `Ctrl+C`, oppure rifiutare la conferma finale; in entrambi i casi non vengono salvate modifiche.

Per progetti e appunti lo slug è condiviso tra le due versioni IT/EN. La CLI controlla i campi richiesti, il formato degli slug, le descrizioni (40–170 caratteri) e i valori previsti dagli schemi. Per i progetti `image` e `imageAlt` sono facoltativi: se aggiungi un'immagine, usa un file reale in `public/images/` (per esempio `/images/projects/nome.webp`) oppure un URL HTTP(S); puoi anche specificare un testo alternativo descrittivo.

La CLI **aggiunge** nuove voci, non modifica né elimina quelle esistenti. Non c'è un CMS: per correggere o rimuovere contenuti già presenti, aggiorna i file in VS Code o con **Edit this file** su GitHub:

- Profilo: `src/data/site.it.json` e `src/data/site.en.json`.
- Progetti: i file Markdown in `src/content/projects/`.
- Appunti: i file Markdown in `src/content/notes/`.

Per i dettagli operativi, i campi e gli esempi consulta [GUIDA-CONTENUTI.md](GUIDA-CONTENUTI.md). In alternativa, `corepack pnpm content --help` mostra l'aiuto e `corepack pnpm content --smoke` verifica schemi e serializzazione senza scrivere file.

I testi del profilo, della navigazione e delle pagine sono in `src/data/site.it.json` e `src/data/site.en.json`; mantieni i record equivalenti nelle due lingue. La pagina Profilo mostra summary, competenze ed esperienze, formazione, certificazioni, lingue, volontariato e patente solo quando i relativi contenuti sono presenti. I dati attuali del profilo comprendono 5 esperienze, 6 voci di formazione e 8 certificazioni (6 LinkedIn e 2 attestati di sicurezza), oltre a 2 gruppi di competenze, 2 lingue, 1 voce di volontariato e 1 patente. I progetti e gli appunti hanno un file Markdown per lingua nelle rispettive cartelle sopra indicate. Le tre coppie di progetti presenti sono Community Paperella, Second Brain UNIFE e Crazy Phone TTS; l'appunto aggiornato è “Il mio percorso verso il networking” / “My path into networking”. Per immagini locali, aggiungi file ottimizzati in `public/images/` e usa il relativo percorso pubblico, per esempio `/images/projects/nome-progetto.webp`.

## Avvio locale e build

Installa le dipendenze e avvia l'anteprima locale:

```sh
corepack pnpm install
corepack pnpm dev
```

Per generare e poi vedere il sito di produzione:

```sh
corepack pnpm build
corepack pnpm preview
```

La build aggiorna il sito statico e la sitemap e genera anche i CV in italiano e inglese:

- `dist/files/gabriele-bovina-cv-it.pdf`
- `dist/files/gabriele-bovina-cv-en.pdf`

I PDF si scaricano dalla pagina Profilo (`/profilo/` e `/en/about/`) e vengono rigenerati a ogni build dai dati di profilo. Il CV è ispirato alla struttura Europass, ma è un documento indipendente: non è ufficiale, certificato né approvato da Europass. Contiene solo i dati scelti per il profilo e letti dal generatore; i dati personali esclusi dal profilo non vengono aggiunti nei PDF.

## Struttura e lingue

- Italiano: `/`, `/profilo/`, `/percorso-network/`, `/progetti/`, `/appunti/`, `/dietro-le-quinte/`, `/contatti/`.
- Inglese: `/en/` e le pagine equivalenti sotto `/en/`.
- URL, title, description, canonical, hreflang, Open Graph e dati strutturati sono generati per ogni pagina.
- Astro genera `sitemap-index.xml`; `robots.txt` lo segnala ai crawler.
- La pagina **Come è fatto / Behind the scenes** spiega la struttura anche ai visitatori.

## Pubblicazione e Google

Il workflow `.github/workflows/deploy.yml` compila e pubblica su GitHub Pages dopo un push su `main` o `master`, oppure su avvio manuale da **Actions**. In **Settings → Pages**, seleziona **GitHub Actions**. Il dominio personalizzato `zela2000.org` è configurato in `public/CNAME`.

Per controllare l'indicizzazione, verifica il dominio in Google Search Console tramite DNS e invia `https://zela2000.org/sitemap-index.xml`. L'indicizzazione e il posizionamento dipendono anche da contenuti utili, citazioni e tempo: nessuna modifica tecnica può garantire una posizione specifica.

Il sito è statico e non include un pannello di amministrazione: non espone token GitHub nel browser e non richiede un servizio OAuth esterno. Anche i CV sono file statici generati durante la build, non documenti compilati o modificati dal browser.

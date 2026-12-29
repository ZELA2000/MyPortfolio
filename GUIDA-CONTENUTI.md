# Guida ai contenuti

## Quick start: procedura guidata

Per aggiungere contenuti senza intervenire sui componenti, apri un terminale nella cartella del progetto ed esegui:

```sh
corepack pnpm content
```

1. Scegli se aggiungere un progetto, un appunto o una voce al profilo.
2. Inserisci i testi richiesti in italiano (IT) e in inglese (EN). La CLI non traduce automaticamente: prepara tu entrambe le versioni.
3. Per progetto o appunto, indica uno slug condiviso per la coppia IT/EN. Per un progetto `image` e `imageAlt` sono facoltativi. Se valorizzi `image`, usa un file reale (di norma in `public/`, con percorso come `/images/projects/nome.webp`) oppure un URL HTTP(S); se valorizzi `imageAlt`, scrivi una descrizione concreta di almeno 8 caratteri. Non inventare immagini o percorsi di file inesistenti.
4. Per progetto e appunto, termina ciascun corpo Markdown inserendo un punto (`.`) da solo su una riga. Controlla il riepilogo IT/EN e conferma solo se i dati sono corretti.

Puoi interrompere con `Ctrl+C` in qualsiasi momento o rispondere no alla conferma: non vengono salvate modifiche. I controlli della CLI includono campi obbligatori, slug in minuscolo con numeri e trattini, descrizioni di 40–170 caratteri, data valida per gli appunti, campi di profilo ammessi e immagine/testo alternativo conformi allo schema. Se uno dei controlli fallisce, la procedura chiede di correggere il valore.

La CLI aggiunge nuove voci, ma non modifica né elimina quelle già presenti. Non c'è un CMS. Per correggere o rimuovere un progetto o un appunto esistente, modifica il relativo Markdown in `src/content/projects/` o `src/content/notes/`; per modificare o rimuovere una voce profilo, intervieni nei JSON `src/data/site.it.json` e `src/data/site.en.json`. Puoi usare VS Code oppure **Edit this file** su GitHub. Le sezioni seguenti descrivono i campi e le modalità di modifica manuale.

Per un controllo senza scrittura:

```sh
corepack pnpm content --help
corepack pnpm content --smoke
```

Il primo comando mostra l'aiuto; il secondo verifica schemi e serializzazione senza creare o modificare file.

Modifica solo i file indicati sotto `src/data/` e `src/content/`: Astro genera le pagine, i metadati SEO e la sitemap durante la build.

## Profilo professionale

Aggiorna entrambi i file `src/data/site.it.json` e `src/data/site.en.json`.

Per aggiungere una voce usa `corepack pnpm content` e scegli **Aggiungere una voce di profilo bilingue**. La procedura propone esperienza, formazione, certificazione, lingua, gruppo competenze, volontariato o patente; inserisce la nuova voce in entrambi i JSON solo dopo il riepilogo e la conferma. I campi testuali localizzati si chiedono separatamente per IT ed EN, mentre alcuni dettagli (per esempio data, organizzazione, periodo, identificativo e URL) sono condivisi. La CLI aggiunge soltanto: modifica o rimuovi record direttamente nei due JSON e mantieni allineate le lingue.

- `profile.name`, `role`, `goal`, `location` e i campi di contatto: dati generali del profilo; pubblica solo i recapiti e i profili che vuoi rendere pubblici.
- `profile.summary`: breve riepilogo, mostrato nella pagina Profilo quando non è vuoto.
- `profile.experience`, `education`, `certifications`, `languages`, `volunteering` e `drivingLicense`: record per i rispettivi gruppi della pagina Profilo.
- `profile.skillGroups`: categorie di competenze e relative voci.

Al momento entrambi i file contengono: 5 record `experience`, 6 `education`, 15 `certifications` (tra cui 4 badge digitali Google aggiunti a dicembre 2026), 2 `skillGroups`, 2 `languages`, 1 `volunteering` e 1 `drivingLicense`. La pagina Profilo è disponibile all'URL italiano `/profilo/` e inglese `/en/about/`. Le certificazioni sono mostrate in una griglia dedicata, con un contrassegno esplicito per i record `credentialType: "badge"`; gli identificativi e i link di verifica vengono esposti quando disponibili. I sei gruppi basati su array vengono mostrati singolarmente solo se il rispettivo array contiene almeno un elemento; il gruppo Competenze / Skills appare se `skillGroups` contiene almeno un gruppo. Anche l'area dei contenuti professionali appare solo se c'è almeno un gruppo popolato o un `summary` non vuoto. Non inserire record-segnaposto per mostrare sezioni.

### Campi dei record

I tipi effettivi sono definiti in `src/data/routes.ts`. `ProfileRecord` è usato per `experience`, `education`, `certifications`, `volunteering` e `drivingLicense`; tutti i suoi campi sono facoltativi. Per visualizzare un'intestazione, valorizza almeno uno tra `title`, `role` e `name`: il componente usa il primo disponibile in quest'ordine.

| Campo `ProfileRecord` | Uso nella pagina Profilo |
| --- | --- |
| `title`, `role`, `name` | Intestazione, nel suddetto ordine di precedenza. |
| `organization`, `location`, `period`, `issuer`, `date`, `level` | Metadati mostrati se presenti, separati da punti. |
| `credentialId` | Identificativo riportato nei metadati. |
| `credentialType` | Per le certificazioni, il valore `"badge"` mostra il contrassegno localizzato «Badge digitale» / «Digital badge» e applica la presentazione dedicata. |
| `description` | Paragrafo descrittivo. |
| `highlights` | Array di stringhe visualizzato come elenco puntato. |
| `skills` | Array di stringhe visualizzato soltanto per i record di `experience`. |
| `url` | Link esterno di verifica («Verifica» in italiano, «Credential» in inglese). |

Per esperienza usa, quando disponibili, `title`, `organization`, `location`, `period` e `highlights`; sono supportati anche `description`, `skills` e gli altri campi `ProfileRecord`. Per formazione sono adatti `title`, `organization`, `location`, `period`, `description` e `highlights`. Per una certificazione usa `title`, `issuer` e `date`, con eventuali `description`, `url` o `credentialId`. Volontariato e patente usano lo stesso `ProfileRecord`: la patente corrente, per esempio, rende `title`, `date` e `description`.

`LanguageRecord` ha `name` obbligatorio, `level` facoltativo e `highlights` facoltativo. `name` è l'intestazione, `level` compare nei metadati e gli eventuali `highlights` sono mostrati come elenco.

Un `SkillGroup` richiede `category` e `skills`; ogni elemento di `skills` richiede `name` e può avere `level`. La pagina mostra la categoria come intestazione e ogni competenza con il livello, se presente.

### CV PDF scaricabili

La pagina Profilo italiana (`/profilo/`) offre **Scarica il CV (PDF)**; quella inglese (`/en/about/`) offre **Download CV (PDF)**. Il collegamento scarica i file statici `gabriele-bovina-cv-it.pdf` e `gabriele-bovina-cv-en.pdf`, generati nella cartella `dist/files/`.

Per aggiornarli, modifica i campi del profilo nei rispettivi `src/data/site.it.json` e `src/data/site.en.json`, mantenendo le due versioni allineate, poi esegui:

```sh
corepack pnpm build
```

Lo script `scripts/generate-cv-pdfs.mjs`, eseguito dalla build dopo la generazione Astro, legge i due JSON e ricrea entrambi i PDF a ogni build. Riporta nome, ruolo, obiettivo professionale, località ed email, oltre ai campi valorizzati di `summary`, `experience`, `education`, `skillGroups`, `languages`, `certifications`, `volunteering` e `drivingLicense` (incluse descrizioni, date/periodi, organizzazioni, competenze ed evidenziazioni previste per ciascun record). Non include i link social, i testi delle pagine, i progetti o gli appunti. I dati personali esclusi dal profilo non vengono aggiunti nei PDF: il generatore usa i dati disponibili nei JSON e i campi esplicitamente selezionati dal codice.

Il CV è ispirato alla struttura e alle indicazioni di chiarezza Europass, ma è indipendente: non è un documento ufficiale, certificato né approvato da Europass. Non aggiungere ai JSON dati personali che non vuoi pubblicare anche nel CV scaricabile.

### Aggiungere o aggiornare record in italiano e inglese

1. Apri `profile` in `src/data/site.it.json` e `src/data/site.en.json`.
2. Per aggiungere un elemento, inserisci un record nell'array appropriato di entrambi i file. Per aggiornare o rimuovere un elemento, applica la stessa modifica a entrambe le lingue.
3. Mantieni corrispondenza tra i record e identici i fatti non linguistici (date, periodi, organizzazioni, località, identificativi e URL); traduci i testi in modo naturale. Le categorie e i nomi delle competenze in `skillGroups`, e i nomi/livelli delle lingue, devono essere equivalenti.
4. Usa sintassi JSON valida: doppi apici, virgole tra elementi e nessuna virgola finale. Ometti i campi facoltativi non disponibili invece di inventarli; non lasciare segnaposto.

Strutture dei record, con segnaposto descrittivi da sostituire prima di salvare:

```json
{
  "experience": [
    {
      "title": "<titolo o ruolo>",
      "organization": "<organizzazione>",
      "location": "<località>",
      "period": "<periodo>",
      "highlights": ["<attività o risultato>"]
    }
  ],
  "education": [
    {
      "title": "<titolo del percorso>",
      "organization": "<istituto>",
      "period": "<periodo>",
      "highlights": ["<materia o attività pertinente>"]
    }
  ],
  "certifications": [
    {
      "title": "<titolo della certificazione>",
      "issuer": "<ente emittente>",
      "date": "<data>"
    }
  ],
  "skillGroups": [
    {
      "category": "<categoria>",
      "skills": [{ "name": "<competenza>", "level": "<livello facoltativo>" }]
    }
  ],
  "languages": [
    {
      "name": "<lingua>",
      "level": "<livello facoltativo>",
      "highlights": ["<aspetto facoltativo>"]
    }
  ],
  "volunteering": [
    {
      "title": "<ruolo>",
      "organization": "<organizzazione>",
      "period": "<periodo>",
      "highlights": ["<attività facoltativa>"]
    }
  ],
  "drivingLicense": [
    {
      "title": "<categoria>",
      "date": "<data o stato>",
      "description": "<dettaglio facoltativo>"
    }
  ]
}
```

Le chiavi del JSON sono le stesse nei due file, mentre i valori testuali vanno tradotti. Questo schema illustra le forme dei record: conserva gli array già presenti e aggiungi o sostituisci solo gli elementi necessari. I campi facoltativi possono essere omessi.

Aggiungi solo informazioni reali e verificabili, senza inserire dati personali di terzi. Se aggiorni il ruolo o il percorso, rivedi anche i testi collegati in `home`, `pages.about` e `pages.path` in entrambe le lingue.

- `home.currentSkills`: competenze operative attuali; `home.networkSkills`: temi di crescita, non dichiarazioni di esperienza.
- `pages`: titoli, descrizioni e testi delle pagine Profilo, Percorso, Progetti, Appunti, Dietro le quinte, Contatti e Privacy.

Mantieni gli altri testi e le competenze equivalenti in italiano e inglese. Distingui sempre le competenze già praticate dai temi che stai ancora approfondendo.

## Aggiungere un progetto

Per creare una nuova coppia senza scrivere i file a mano, usa `corepack pnpm content` e scegli **Creare una coppia di schede progetto IT + EN**. La CLI richiede uno slug condiviso e crea `src/content/projects/<slug>-it.md` e `src/content/projects/<slug>-en.md`; non sovrascrive file esistenti. Inserisci titolo, descrizione, categoria, tag e corpo Markdown in entrambe le lingue, oltre all'ordine e alla scelta “in evidenza”; immagine e testi alternativi sono facoltativi.

Per lavorare manualmente o modificare un progetto esistente, i due file sono Markdown con frontmatter. `src/content.config.ts` definisce lo schema effettivo: `locale` (`it` o `en`), `routeSlug` e `translationSlug` (lettere minuscole, numeri e trattini), titolo (minimo 5 caratteri), descrizione (40–170 caratteri), categoria (minimo 2 caratteri), `order` intero positivo, almeno un `tag` e `featured` booleano. `image` è facoltativo e, se presente, deve essere un percorso che inizia con `/` (per esempio un'immagine aggiunta a `public/images/projects/`) oppure un URL HTTP(S); anche `imageAlt` è facoltativo e, se presente, deve avere almeno 8 caratteri. Usa un'immagine autentica che hai diritto di pubblicare, non un'immagine o un percorso inventato.

Al momento sono presenti tre coppie di schede: **Community Paperella**, **Second Brain UNIFE** e **Crazy Phone TTS**. Per contenuti nuovi, mantieni i file in `src/content/projects/` e usa in ciascun file lo slug della propria lingua in `routeSlug`; `translationSlug` deve puntare al `routeSlug` dell'altra lingua. La CLI semplifica usando lo stesso slug per entrambi. Scrivi il corpo in Markdown: puoi usare titoli `##`, paragrafi, elenchi e link.

```yaml
---
locale: it
routeSlug: nome-progetto
translationSlug: project-name
title: Nome del progetto
description: Una descrizione specifica e originale, lunga tra 40 e 170 caratteri.
category: IT · LAB
order: 5
image: /images/projects/nome-progetto.webp
imageAlt: Descrizione breve e concreta di ciò che si vede nell'immagine
tags:
  - Linux
  - Networking
featured: true
---

## Contesto

Descrivi il problema, il tuo contributo e le tecnologie realmente usate.
```

Per il file inglese cambia `locale`, `routeSlug`, `translationSlug`, titolo, descrizione e alt text. Usa uno slug minuscolo con lettere, numeri e trattini. `order` controlla l'ordine nell'elenco Progetti e, tra i progetti in evidenza, in home. `featured: true` mostra il progetto anche in home; l'elenco Progetti include tutti i progetti della lingua, indipendentemente da questo valore.

## Aggiungere un appunto

Per creare una nuova coppia senza scrivere i file a mano, usa `corepack pnpm content` e scegli **Creare una coppia di appunti IT + EN**. Inserisci uno slug condiviso: verranno creati `src/content/notes/<slug>-it.md` e `src/content/notes/<slug>-en.md`, senza sovrascrivere file esistenti. La CLI richiede titolo e descrizione IT/EN, una data valida in formato `AAAA-MM-GG`, i corpi Markdown in entrambe le lingue e consente tag facoltativi e la scelta di salvare come bozza. Al momento è presente una coppia aggiornata, **Il mio percorso verso il networking** / **My path into networking**.

Per creare o modificare i file manualmente, tieni un Markdown per lingua in `src/content/notes/`. Secondo lo schema in `src/content.config.ts`, i campi obbligatori sono `locale` (`it` o `en`), `routeSlug` e `translationSlug` (minuscolo, numeri e trattini), `title` (minimo 5 caratteri), `description` (40–170 caratteri) e `date` valida in formato `YYYY-MM-DD`. `tags` è un elenco facoltativo e `draft` è booleano: con `draft: true` l'appunto non viene pubblicato né incluso negli elenchi. Come per i progetti, nei file manuali `translationSlug` punta al `routeSlug` dell'altra lingua; la procedura guidata usa uno slug condiviso.

Scrivi contenuti originali, utili e verificabili. Per affermazioni tecniche, aggiungi link alle fonti; distingui ciò che hai testato da ciò che stai studiando.

## Immagini

Preferisci immagini WebP o AVIF ridimensionate alla misura d'uso. Metti i file in `public/images/`, usa un percorso assoluto dal dominio (per esempio `/images/projects/router-lab.webp`) e scrivi un `imageAlt` descrittivo. Usa solo immagini che hai diritto di pubblicare.

## Pubblicare

In locale: `corepack pnpm dev` per l'anteprima e `corepack pnpm build` per generare il sito, aggiornare la sitemap e generare i CV PDF in `dist/files/`. In alternativa modifica i file direttamente su GitHub con **Edit this file**. Dopo un push su `main` o `master`, GitHub Actions genera il sito, la sitemap e i CV; puoi anche avviare il workflow manualmente dalla scheda **Actions**. Verifica l'esito nella stessa scheda.

## Controllo SEO

- Dai a ogni pagina un titolo e una descrizione unici, accurati e naturali.
- Usa un solo titolo principale chiaro; organizza il testo con sottotitoli descrittivi.
- Collega tra loro pagine correlate con link dal testo esplicito.
- Compila alt text delle immagini e controlla che le traduzioni siano complete.
- Le route generano canonical e `hreflang` reciproci; non duplicare manualmente gli URL in una sitemap.
- In Google Search Console verifica il dominio `zela2000.org` tramite record DNS, invia `https://zela2000.org/sitemap-index.xml` e controlla periodicamente indicizzazione e query.

SEO facilita comprensione e scoperta, ma non garantisce indicizzazione immediata o una posizione precisa nei risultati.
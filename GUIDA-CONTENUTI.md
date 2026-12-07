# Guida ai contenuti

Modifica solo i file indicati sotto `src/data/` e `src/content/`: Astro genera le pagine, i metadati SEO e la sitemap durante la build.

## Profilo professionale

Aggiorna entrambi i file `src/data/site.it.json` e `src/data/site.en.json`.

- `profile.name`, `role`, `goal`, `location` e i campi di contatto: dati generali del profilo; pubblica solo i recapiti e i profili che vuoi rendere pubblici.
- `profile.summary`: breve riepilogo, mostrato nella pagina Profilo quando non è vuoto.
- `profile.experience`, `education`, `certifications`, `languages`, `volunteering` e `drivingLicense`: record per i rispettivi gruppi della pagina Profilo.
- `profile.skillGroups`: categorie di competenze e relative voci.

Al momento entrambi i file contengono: 2 record `experience`, 2 `education`, 2 `certifications`, 3 `skillGroups`, 2 `languages`, 2 `volunteering` e 1 `drivingLicense`. La pagina Profilo è disponibile all'URL italiano `/profilo/` e inglese `/en/about/`. I sei gruppi basati su array vengono mostrati singolarmente solo se il rispettivo array contiene almeno un elemento; il gruppo Competenze / Skills appare se `skillGroups` contiene almeno un gruppo. Anche l'area dei contenuti professionali appare solo se c'è almeno un gruppo popolato o un `summary` non vuoto. Non inserire record-segnaposto per mostrare sezioni.

### Campi dei record

I tipi effettivi sono definiti in `src/data/routes.ts`. `ProfileRecord` è usato per `experience`, `education`, `certifications`, `volunteering` e `drivingLicense`; tutti i suoi campi sono facoltativi. Per visualizzare un'intestazione, valorizza almeno uno tra `title`, `role` e `name`: il componente usa il primo disponibile in quest'ordine.

| Campo `ProfileRecord` | Uso nella pagina Profilo |
| --- | --- |
| `title`, `role`, `name` | Intestazione, nel suddetto ordine di precedenza. |
| `organization`, `location`, `period`, `issuer`, `date`, `level` | Metadati mostrati se presenti, separati da punti. |
| `credentialId` | Metadato con etichetta localizzata. |
| `description` | Paragrafo descrittivo. |
| `highlights` | Array di stringhe visualizzato come elenco puntato. |
| `skills` | Array di stringhe visualizzato soltanto per i record di `experience`. |
| `url` | Link esterno di verifica («Verifica» in italiano, «Credential» in inglese). |

Per esperienza usa, quando disponibili, `title`, `organization`, `location`, `period` e `highlights`; sono supportati anche `description`, `skills` e gli altri campi `ProfileRecord`. Per formazione sono adatti `title`, `organization`, `location`, `period`, `description` e `highlights`. Per una certificazione usa `title`, `issuer` e `date`, con eventuali `description`, `url` o `credentialId`. Volontariato e patente usano lo stesso `ProfileRecord`: la patente corrente, per esempio, rende `title`, `date` e `description`.

`LanguageRecord` ha `name` obbligatorio, `level` facoltativo e `highlights` facoltativo. `name` è l'intestazione, `level` compare nei metadati e gli eventuali `highlights` sono mostrati come elenco.

Un `SkillGroup` richiede `category` e `skills`; ogni elemento di `skills` richiede `name` e può avere `level`. La pagina mostra la categoria come intestazione e ogni competenza con il livello, se presente.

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

1. Crea `src/content/projects/nome-progetto-it.md` e `src/content/projects/nome-project-en.md`.
2. Usa i metadati seguenti in entrambi i file; `translationSlug` deve puntare al `routeSlug` dell'altra lingua.
3. Scrivi il corpo in Markdown: puoi usare titoli `##`, paragrafi, elenchi e link.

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

Crea un file per lingua in `src/content/notes/`. Campi obbligatori: `locale`, `routeSlug`, `translationSlug`, `title`, `description` (40-170 caratteri) e `date` in formato `YYYY-MM-DD`. Puoi aggiungere `tags` e `draft: true`; le bozze non vengono pubblicate né incluse negli elenchi.

Scrivi contenuti originali, utili e verificabili. Per affermazioni tecniche, aggiungi link alle fonti; distingui ciò che hai testato da ciò che stai studiando.

## Immagini

Preferisci immagini WebP o AVIF ridimensionate alla misura d'uso. Metti i file in `public/images/`, usa un percorso assoluto dal dominio (per esempio `/images/projects/router-lab.webp`) e scrivi un `imageAlt` descrittivo. Usa solo immagini che hai diritto di pubblicare.

## Pubblicare

In locale: `corepack pnpm dev` per l'anteprima e `corepack pnpm build` per controllare i contenuti. In alternativa modifica i file direttamente su GitHub con **Edit this file**. Dopo un push su `main` o `master`, GitHub Actions genera il sito e aggiorna le pagine; puoi anche avviare il workflow manualmente dalla scheda **Actions**. Verifica l'esito nella stessa scheda.

## Controllo SEO

- Dai a ogni pagina un titolo e una descrizione unici, accurati e naturali.
- Usa un solo titolo principale chiaro; organizza il testo con sottotitoli descrittivi.
- Collega tra loro pagine correlate con link dal testo esplicito.
- Compila alt text delle immagini e controlla che le traduzioni siano complete.
- Le route generano canonical e `hreflang` reciproci; non duplicare manualmente gli URL in una sitemap.
- In Google Search Console verifica il dominio `zela2000.org` tramite record DNS, invia `https://zela2000.org/sitemap-index.xml` e controlla periodicamente indicizzazione e query.

SEO facilita comprensione e scoperta, ma non garantisce indicizzazione immediata o una posizione precisa nei risultati.
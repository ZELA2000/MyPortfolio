# Guida ai contenuti

Modifica solo i file indicati sotto `src/data/` e `src/content/`: Astro genera le pagine, i metadati SEO e la sitemap durante la build.

## Profilo, esperienze e competenze

Aggiorna entrambi i file `src/data/site.it.json` e `src/data/site.en.json`.

- `profile`: nome, ruolo attuale, obiettivo, città, email e profili social.
- `profile.experience`: array di `{ "role": "...", "organization": "...", "period": "...", "description": "..." }`.
- `profile.education`: array di `{ "title": "...", "organization": "...", "period": "...", "description": "..." }`.
- `profile.certifications`: array di `{ "name": "...", "issuer": "...", "date": "...", "url": "https://..." }`.
- `home.currentSkills`: competenze operative attuali; `home.networkSkills`: temi di crescita, non dichiarazioni di esperienza.
- `pages`: titoli, descrizioni e testi delle pagine Profilo, Percorso, Progetti, Appunti, Dietro le quinte, Contatti e Privacy.

Le esperienze, la formazione e le certificazioni vuote non vengono mostrate. Mantieni i testi equivalenti in italiano e inglese.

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

Per il file inglese cambia `locale`, `routeSlug`, `translationSlug`, titolo, descrizione e alt text. Usa uno slug minuscolo con lettere, numeri e trattini. `order` controlla l'ordine in home; `featured: true` mostra il progetto anche lì.

## Aggiungere un appunto

Crea un file per lingua in `src/content/notes/`. Campi obbligatori: `locale`, `routeSlug`, `translationSlug`, `title`, `description` (40-170 caratteri) e `date` in formato `YYYY-MM-DD`. Puoi aggiungere `tags` e `draft: true`; le bozze non vengono pubblicate né incluse negli elenchi.

Scrivi contenuti originali, utili e verificabili. Per affermazioni tecniche, aggiungi link alle fonti; distingui ciò che hai testato da ciò che stai studiando.

## Immagini

Preferisci immagini WebP o AVIF ridimensionate alla misura d'uso. Metti i file in `public/images/`, usa un percorso assoluto dal dominio (per esempio `/images/projects/router-lab.webp`) e scrivi un `imageAlt` descrittivo. Usa solo immagini che hai diritto di pubblicare.

## Pubblicare

In locale: `corepack pnpm dev` per l'anteprima e `corepack pnpm build` per controllare i contenuti. In alternativa modifica i file direttamente su GitHub con **Edit this file**. Dopo il commit su `main`, GitHub Actions genera il sito e aggiorna le pagine; verifica l'esito nella scheda **Actions**.

## Controllo SEO

- Dai a ogni pagina un titolo e una descrizione unici, accurati e naturali.
- Usa un solo titolo principale chiaro; organizza il testo con sottotitoli descrittivi.
- Collega tra loro pagine correlate con link dal testo esplicito.
- Compila alt text delle immagini e controlla che le traduzioni siano complete.
- Le route generano canonical e `hreflang` reciproci; non duplicare manualmente gli URL in una sitemap.
- In Google Search Console verifica il dominio `zela2000.org` tramite record DNS, invia `https://zela2000.org/sitemap-index.xml` e controlla periodicamente indicizzazione e query.

SEO facilita comprensione e scoperta, ma non garantisce indicizzazione immediata o una posizione precisa nei risultati.
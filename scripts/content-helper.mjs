#!/usr/bin/env node

import { randomUUID } from 'node:crypto';
import { readFile, readdir, rename, rm, writeFile, link } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES = ['it', 'en'];
const PROFILE_GROUPS = {
  experience: 'Esperienza',
  education: 'Formazione',
  certifications: 'Certificazione',
  languages: 'Lingua',
  skillGroups: 'Gruppo competenze',
  volunteering: 'Volontariato',
  drivingLicense: 'Patente',
};
const PROFILE_RECORD_FIELDS = [
  'title', 'role', 'name', 'organization', 'location', 'period', 'issuer',
  'date', 'description', 'highlights', 'url', 'skills', 'level', 'credentialId',
];

class Cancelled extends Error {}

function help() {
  console.log(`Assistente locale per aggiungere contenuti bilingui al portfolio.

Uso:
  corepack pnpm content             Avvia la procedura guidata
  corepack pnpm content --help      Mostra questo messaggio
  corepack pnpm content --smoke     Verifica schemi e serializzazione senza scrivere file

Progetti e appunti vengono creati in coppia IT/EN in src/content/.
Il profilo viene aggiunto ai due JSON esistenti in src/data/.
I file Markdown nuovi non vengono mai sovrascritti; ogni salvataggio richiede
un riepilogo e una conferma esplicita. Inserisci un campo vuoto quando è facoltativo.
Per interrompere: Ctrl+C. Per terminare il corpo Markdown, inserisci un punto (.) da solo.`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function checkString(value, field, { min = 1, max = Infinity } = {}) {
  assert(typeof value === 'string', `${field}: deve essere testo.`);
  assert(value.trim().length >= min, `${field}: inserisci almeno ${min} caratteri.`);
  assert(value.length <= max, `${field}: massimo ${max} caratteri.`);
}

function checkSlug(value, field = 'slug') {
  assert(/^[a-z0-9-]+$/.test(value), `${field}: usa solo lettere minuscole, numeri e trattini.`);
}

function checkDescription(value, field) {
  checkString(value, field, { min: 40, max: 170 });
}

function checkDate(value, field) {
  assert(/^\d{4}-\d{2}-\d{2}$/.test(value), `${field}: usa il formato AAAA-MM-GG.`);
  const parsed = new Date(`${value}T00:00:00.000Z`);
  assert(!Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value,
    `${field}: la data non esiste nel calendario.`);
}

function validateProject(data, locale) {
  assert(data.locale === locale, 'Locale del progetto non valido.');
  checkSlug(data.routeSlug, 'routeSlug');
  checkSlug(data.translationSlug, 'translationSlug');
  checkString(data.title, 'Titolo', { min: 5 });
  checkDescription(data.description, 'Descrizione');
  checkString(data.category, 'Categoria', { min: 2 });
  assert(Number.isInteger(data.order) && data.order > 0, 'Ordine: inserisci un intero positivo.');
  if (data.image !== undefined) {
    assert(typeof data.image === 'string' &&
      (data.image.startsWith('/') || /^https?:\/\//.test(data.image)),
    'Immagine: usa un percorso assoluto (/) oppure un URL HTTP/HTTPS.');
  }
  if (data.imageAlt !== undefined) checkString(data.imageAlt, 'Testo alternativo', { min: 8 });
  assert(Array.isArray(data.tags) && data.tags.length > 0 &&
    data.tags.every((tag) => typeof tag === 'string' && tag.trim()),
  'Inserisci almeno un tag.');
  assert(typeof data.featured === 'boolean', 'In evidenza deve essere sì o no.');
  checkString(data.body, 'Corpo Markdown');
}

function validateNote(data, locale) {
  assert(data.locale === locale, 'Locale dell’appunto non valido.');
  checkSlug(data.routeSlug, 'routeSlug');
  checkSlug(data.translationSlug, 'translationSlug');
  checkString(data.title, 'Titolo', { min: 5 });
  checkDescription(data.description, 'Descrizione');
  checkDate(data.date, 'Data');
  assert(Array.isArray(data.tags) && data.tags.every((tag) => typeof tag === 'string'),
    'I tag devono essere un elenco di testi.');
  assert(typeof data.draft === 'boolean', 'Bozza deve essere sì o no.');
  checkString(data.body, 'Corpo Markdown');
}

function validateProfileRecord(record, key, { newRecord = false } = {}) {
  assert(record && typeof record === 'object' && !Array.isArray(record),
    `${key}: il record deve essere un oggetto.`);
  for (const [field, value] of Object.entries(record)) {
    assert(PROFILE_RECORD_FIELDS.includes(field), `${key}: campo non previsto «${field}».`);
    if (field === 'highlights' || field === 'skills') {
      assert(Array.isArray(value) && value.every((item) => typeof item === 'string'),
        `${key}.${field}: deve essere un elenco di testi.`);
    } else {
      assert(typeof value === 'string', `${key}.${field}: deve essere testo.`);
    }
  }
  if (newRecord) {
    assert(['title', 'role', 'name'].some((field) => record[field]?.trim()),
      `${key}: inserisci un titolo, ruolo o nome per rendere visibile l’intestazione.`);
  }
}

function validateProfile(profile) {
  for (const key of Object.keys(PROFILE_GROUPS)) {
    assert(Array.isArray(profile[key]), `profile.${key}: deve essere un array.`);
    for (const record of profile[key]) {
      if (key === 'skillGroups') {
        assert(record && typeof record.category === 'string' && record.category.trim(),
          'skillGroups: categoria obbligatoria.');
        assert(Array.isArray(record.skills) && record.skills.length > 0,
          'skillGroups: serve almeno una competenza.');
        for (const skill of record.skills) {
          assert(skill && typeof skill.name === 'string' && skill.name.trim(),
            'Ogni competenza richiede name.');
          assert(skill.level === undefined || typeof skill.level === 'string',
            'Il livello di una competenza deve essere testo.');
        }
      } else if (key === 'languages') {
        assert(record && typeof record.name === 'string' && record.name.trim(),
          'languages: name è obbligatorio.');
        assert(record.level === undefined || typeof record.level === 'string',
          'Il livello della lingua deve essere testo.');
        if (record.highlights !== undefined) {
          assert(Array.isArray(record.highlights) &&
            record.highlights.every((item) => typeof item === 'string'),
          'languages.highlights deve essere un elenco di testi.');
        }
      } else {
        validateProfileRecord(record, key);
      }
    }
  }
}

function yamlString(value) {
  // JSON strings are valid YAML double-quoted scalars and escape quotes/newlines safely.
  return JSON.stringify(value);
}

function projectMarkdown(data) {
  return `---
locale: ${data.locale}
routeSlug: ${yamlString(data.routeSlug)}
translationSlug: ${yamlString(data.translationSlug)}
title: ${yamlString(data.title)}
description: ${yamlString(data.description)}
category: ${yamlString(data.category)}
order: ${data.order}${data.image === undefined ? '' : `\nimage: ${yamlString(data.image)}`}${data.imageAlt === undefined ? '' : `\nimageAlt: ${yamlString(data.imageAlt)}`}
tags:
${data.tags.map((tag) => `  - ${yamlString(tag)}`).join('\n')}
featured: ${data.featured}
---

${data.body.trim()}
`;
}

function noteMarkdown(data) {
  return `---
locale: ${data.locale}
routeSlug: ${yamlString(data.routeSlug)}
translationSlug: ${yamlString(data.translationSlug)}
title: ${yamlString(data.title)}
description: ${yamlString(data.description)}
date: ${yamlString(data.date)}
tags:${data.tags.length ? `\n${data.tags.map((tag) => `  - ${yamlString(tag)}`).join('\n')}` : ' []'}
draft: ${data.draft}
---

${data.body.trim()}
`;
}

function parseList(value) {
  return value.split(';').map((item) => item.trim()).filter(Boolean);
}

function createPrompter() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let closed = false;
  let inputEnded = false;
  rl.on('close', () => { closed = true; });
  rl.on('SIGINT', () => rl.close());
  process.stdin.on('end', () => {
    inputEnded = true;
    rl.close();
  });

  async function ask(label, { trim = true } = {}) {
    if (closed || inputEnded || process.stdin.readableEnded) throw new Cancelled();
    let onClose;
    try {
      const closedPromise = new Promise((_, reject) => {
        onClose = () => reject(new Cancelled());
        rl.once('close', onClose);
      });
      const answer = await Promise.race([rl.question(label), closedPromise]);
      rl.off('close', onClose);
      if (closed || inputEnded || process.stdin.readableEnded) throw new Cancelled();
      return trim ? answer.trim() : answer;
    } catch (error) {
      if (onClose) rl.off('close', onClose);
      if (closed || inputEnded || process.stdin.readableEnded ||
        error?.name === 'AbortError' || error?.code === 'ABORT_ERR') {
        throw new Cancelled();
      }
      throw error;
    }
  }

  async function required(label, validate = (value) => checkString(value, label)) {
    while (true) {
      const value = await ask(`${label}: `);
      try {
        validate(value);
        return value;
      } catch (error) {
        console.log(`  ${error.message}`);
      }
    }
  }

  async function optional(label, validate = (value) => checkString(value, label)) {
    while (true) {
      const value = await ask(`${label} (facoltativo, Invio per omettere): `);
      if (!value) return undefined;
      try {
        validate(value);
        return value;
      } catch (error) {
        console.log(`  ${error.message}`);
      }
    }
  }

  async function yesNo(label, defaultValue) {
    while (true) {
      const answer = (await ask(`${label} [${defaultValue ? 'S/n' : 's/N'}]: `)).toLowerCase();
      if (!answer) return defaultValue;
      if (['s', 'si', 'sì', 'y', 'yes'].includes(answer)) return true;
      if (['n', 'no'].includes(answer)) return false;
      console.log('  Rispondi sì oppure no.');
    }
  }

  async function body(locale) {
    while (true) {
      console.log(`Corpo Markdown ${locale.toUpperCase()} (termina con un punto . su una riga):`);
      const lines = [];
      while (true) {
        const line = await ask('> ', { trim: false });
        if (line === '.') break;
        lines.push(line);
      }
      if (lines.join('\n').trim()) return lines.join('\n');
      console.log('  Inserisci almeno una riga di contenuto.');
    }
  }

  function close() {
    if (!closed) rl.close();
  }

  return { ask, required, optional, yesNo, body, close };
}

async function askBilingual(prompts, label, validator) {
  const values = {};
  for (const locale of LOCALES) {
    values[locale] = await prompts.required(`${label} (${locale.toUpperCase()})`, validator);
  }
  return values;
}

async function askOptionalBilingual(prompts, label, validator) {
  const values = {};
  for (const locale of LOCALES) {
    const value = await prompts.optional(`${label} (${locale.toUpperCase()})`, validator);
    if (value !== undefined) values[locale] = value;
  }
  return values;
}

async function askTags(prompts, locale, optional = false) {
  const ask = optional ? prompts.optional.bind(prompts) : prompts.required.bind(prompts);
  const raw = await ask(`Tag ${locale.toUpperCase()} (separati da punto e virgola)`,
    (value) => assert(parseList(value).length > 0, 'Inserisci almeno un tag, separandoli con ;.'));
  return raw ? parseList(raw) : [];
}

async function askBodyPair(prompts) {
  return {
    it: await prompts.body('it'),
    en: await prompts.body('en'),
  };
}

async function choose(prompts, entries, title) {
  console.log(`\n${title}`);
  entries.forEach(([key, label], index) => console.log(`  ${index + 1}) ${label}`));
  const answer = await prompts.required('Scelta', (value) => {
    assert(/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= entries.length,
      `scegli un numero da 1 a ${entries.length}.`);
  });
  return entries[Number(answer) - 1][0];
}

async function promptProject(prompts) {
  const slug = await prompts.required('Slug condiviso della coppia (minuscolo, numeri e trattini)', checkSlug);
  const routeSlug = slug;
  const translationSlug = slug;
  const common = {
    routeSlug,
    translationSlug,
    image: await prompts.optional('Percorso immagine (es. /images/projects/nome.webp o URL HTTPS)', (value) => {
      assert(value.startsWith('/') || /^https?:\/\//.test(value),
        'usa un percorso che inizia con / oppure un URL HTTP/HTTPS.');
    }),
    order: Number(await prompts.required('Ordine (intero positivo)', (value) => {
      assert(/^[1-9]\d*$/.test(value), 'inserisci un intero positivo.');
    })),
    featured: await prompts.yesNo('Mostrare in evidenza', false),
  };
  const titles = await askBilingual(prompts, 'Titolo', (value) => checkString(value, 'Titolo', { min: 5 }));
  const descriptions = await askBilingual(prompts, 'Descrizione (40–170 caratteri)', checkDescription);
  const categories = await askBilingual(prompts, 'Categoria (almeno 2 caratteri)', (value) =>
    checkString(value, 'Categoria', { min: 2 }));
  const alts = await askOptionalBilingual(prompts, 'Testo alternativo immagine (almeno 8 caratteri)', (value) =>
    checkString(value, 'Testo alternativo', { min: 8 }));
  const tags = { it: await askTags(prompts, 'it'), en: await askTags(prompts, 'en') };
  const bodies = await askBodyPair(prompts);
  const documents = {};
  for (const locale of LOCALES) {
    const data = {
      locale, ...common, title: titles[locale], description: descriptions[locale],
      category: categories[locale], tags: tags[locale], body: bodies[locale],
    };
    if (alts[locale] !== undefined) data.imageAlt = alts[locale];
    validateProject(data, locale);
    documents[locale] = data;
  }
  return {
    type: 'project',
    paths: LOCALES.map((locale) => path.join(ROOT, 'src', 'content', 'projects', `${slug}-${locale}.md`)),
    documents,
    render: projectMarkdown,
  };
}

async function promptNote(prompts) {
  const slug = await prompts.required('Slug condiviso della coppia (minuscolo, numeri e trattini)', checkSlug);
  const titles = await askBilingual(prompts, 'Titolo', (value) => checkString(value, 'Titolo', { min: 5 }));
  const descriptions = await askBilingual(prompts, 'Descrizione (40–170 caratteri)', checkDescription);
  const date = await prompts.required('Data di pubblicazione (AAAA-MM-GG)', checkDate);
  const tags = { it: await askTags(prompts, 'it', true), en: await askTags(prompts, 'en', true) };
  const draft = await prompts.yesNo('Salvare come bozza (non pubblicata)', false);
  const bodies = await askBodyPair(prompts);
  const documents = {};
  for (const locale of LOCALES) {
    const data = {
      locale, routeSlug: slug, translationSlug: slug, title: titles[locale],
      description: descriptions[locale], date, tags: tags[locale], draft, body: bodies[locale],
    };
    validateNote(data, locale);
    documents[locale] = data;
  }
  return {
    type: 'note',
    paths: LOCALES.map((locale) => path.join(ROOT, 'src', 'content', 'notes', `${slug}-${locale}.md`)),
    documents,
    render: noteMarkdown,
  };
}

async function optionalShared(prompts, label) {
  return prompts.optional(label);
}

async function promptProfileRecord(prompts, key) {
  const records = { it: {}, en: {} };
  if (key === 'skillGroups') {
    const category = await askBilingual(prompts, 'Categoria del gruppo', (value) => checkString(value, 'Categoria'));
    for (const locale of LOCALES) records[locale].category = category[locale];
    console.log('Inserisci almeno una competenza; lascia vuoto il nome per terminare l’elenco.');
    const skills = [];
    while (true) {
      const nameIt = await prompts.optional('Competenza (IT)');
      if (!nameIt) {
        if (skills.length) break;
        console.log('  Inserisci almeno una competenza.');
        continue;
      }
      const nameEn = await prompts.required('Competenza (EN)');
      const levelIt = await prompts.optional(`Livello IT per «${nameIt}»`);
      const levelEn = await prompts.optional(`Livello EN per «${nameEn}»`);
      const skill = { it: { name: nameIt }, en: { name: nameEn } };
      if (levelIt) skill.it.level = levelIt;
      if (levelEn) skill.en.level = levelEn;
      skills.push(skill);
    }
    for (const locale of LOCALES) records[locale].skills = skills.map((skill) => skill[locale]);
    return records;
  }

  if (key === 'languages') {
    const names = await askBilingual(prompts, 'Nome della lingua', (value) => checkString(value, 'Nome'));
    const levels = await askOptionalBilingual(prompts, 'Livello', (value) => checkString(value, 'Livello'));
    for (const locale of LOCALES) {
      records[locale].name = names[locale];
      if (levels[locale]) records[locale].level = levels[locale];
    }
    for (const locale of LOCALES) {
      const highlights = await prompts.optional(`Note facoltative ${locale.toUpperCase()} (separate da ;)`);
      if (highlights) records[locale].highlights = parseList(highlights);
    }
    return records;
  }

  const titles = await askBilingual(prompts, 'Titolo / intestazione', (value) =>
    checkString(value, 'Titolo'));
  for (const locale of LOCALES) records[locale].title = titles[locale];
  const roles = await askOptionalBilingual(prompts, 'Ruolo', (value) => checkString(value, 'Ruolo'));
  const names = await askOptionalBilingual(prompts, 'Nome', (value) => checkString(value, 'Nome'));
  const descriptions = await askOptionalBilingual(prompts, 'Descrizione', (value) =>
    checkString(value, 'Descrizione'));
  for (const locale of LOCALES) {
    if (roles[locale]) records[locale].role = roles[locale];
    if (names[locale]) records[locale].name = names[locale];
    if (descriptions[locale]) records[locale].description = descriptions[locale];
  }

  for (const field of ['organization', 'location', 'period', 'issuer', 'date', 'credentialId', 'url']) {
    const value = await optionalShared(prompts, `${field} (valore condiviso tra le lingue)`);
    if (value) {
      for (const locale of LOCALES) records[locale][field] = value;
    }
  }
  const levels = await askOptionalBilingual(prompts, 'Livello', (value) => checkString(value, 'Livello'));
  const highlights = {};
  for (const locale of LOCALES) {
    const raw = await prompts.optional(`Evidenziazioni ${locale.toUpperCase()} (separate da ;)`);
    if (raw) highlights[locale] = parseList(raw);
  }
  for (const locale of LOCALES) {
    if (levels[locale]) records[locale].level = levels[locale];
    if (highlights[locale]?.length) records[locale].highlights = highlights[locale];
  }
  if (key === 'experience') {
    for (const locale of LOCALES) {
      const raw = await prompts.optional(`Competenze ${locale.toUpperCase()} (separate da ;)`);
      if (raw) records[locale].skills = parseList(raw);
    }
  }
  for (const locale of LOCALES) validateProfileRecord(records[locale], key, { newRecord: true });
  return records;
}

function describeRecord(record, key) {
  if (key === 'skillGroups') return `${record.category} — ${record.skills.map((skill) => skill.name).join(', ')}`;
  if (key === 'languages') return `${record.name}${record.level ? ` (${record.level})` : ''}`;
  return record.title || record.role || record.name;
}

async function confirmSummary(prompts, title, entries) {
  console.log(`\nRIEPILOGO ${title}`);
  for (const [locale, item] of Object.entries(entries)) {
    console.log(`\n${locale.toUpperCase()}:`);
    for (const [label, value] of Object.entries(item)) {
      console.log(`  ${label}: ${Array.isArray(value) ? value.join(', ') : value}`);
    }
  }
  return prompts.yesNo('\nConfermi il salvataggio?', false);
}

async function ensureCollectionNoCollision(collection, docs, targets) {
  const files = await readdir(collection, { withFileTypes: true });
  const targetSet = new Set(targets.map((target) => path.resolve(target)));
  for (const target of targets) {
    try {
      await readFile(target);
      throw new Error(`Esiste già il file ${path.relative(ROOT, target)}; non verrà sovrascritto.`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  for (const entry of files) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const file = path.join(collection, entry.name);
    if (targetSet.has(path.resolve(file))) continue;
    const text = await readFile(file, 'utf8');
    const locale = text.match(/^locale:\s*["']?(it|en)["']?\s*$/m)?.[1];
    const routeSlug = text.match(/^routeSlug:\s*["']?([a-z0-9-]+)["']?\s*$/m)?.[1];
    for (const expected of Object.values(docs)) {
      if (locale === expected.locale && routeSlug === expected.routeSlug) {
        throw new Error(`routeSlug «${expected.routeSlug}» è già usato per ${expected.locale.toUpperCase()} in ${path.relative(ROOT, file)}.`);
      }
    }
  }
}

async function stageFile(target, content) {
  const temporary = `${target}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(temporary, content, { flag: 'wx' });
  return temporary;
}

async function createPair(paths, contents) {
  const temporaries = [];
  const created = [];
  try {
    for (let index = 0; index < paths.length; index += 1) {
      temporaries.push(await stageFile(paths[index], contents[index]));
    }
    for (let index = 0; index < paths.length; index += 1) {
      // Hard-link creation is atomic and refuses to replace a file created concurrently.
      await link(temporaries[index], paths[index]);
      created.push(paths[index]);
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const target of created) {
      try {
        await rm(target, { force: true });
      } catch (rollbackError) {
        rollbackErrors.push(`${path.relative(ROOT, target)}: ${rollbackError.message}`);
      }
    }
    if (rollbackErrors.length) {
      throw new Error(`${error.message} Ripristino incompleto: ${rollbackErrors.join('; ')}`);
    }
    throw error;
  } finally {
    for (const temporary of temporaries) await rm(temporary, { force: true }).catch(() => {});
  }
}

async function replacePair(paths, contents, originalBuffers) {
  const temporaries = [];
  const replaced = [];
  try {
    for (let index = 0; index < paths.length; index += 1) {
      temporaries.push(await stageFile(paths[index], contents[index]));
    }
    for (let index = 0; index < paths.length; index += 1) {
      const current = await readFile(paths[index]);
      assert(current.equals(originalBuffers[index]),
        `${path.relative(ROOT, paths[index])} è cambiato durante la procedura; riprova.`);
      await rename(temporaries[index], paths[index]);
      replaced.push(index);
    }
  } catch (error) {
    for (const index of replaced.reverse()) {
      try {
        const restore = await stageFile(paths[index], originalBuffers[index]);
        await rename(restore, paths[index]);
      } catch (rollbackError) {
        throw new Error(`${error.message} Inoltre, il ripristino di ${path.relative(ROOT, paths[index])} è fallito: ${rollbackError.message}`);
      }
    }
    throw error;
  } finally {
    for (const temporary of temporaries) await rm(temporary, { force: true }).catch(() => {});
  }
}

async function runContentFlow(prompts, type) {
  const result = type === 'project' ? await promptProject(prompts) : await promptNote(prompts);
  const collection = path.dirname(result.paths[0]);
  await ensureCollectionNoCollision(collection, result.documents, result.paths);
  const entries = {};
  for (const locale of LOCALES) {
    const data = result.documents[locale];
    entries[locale] = type === 'project'
      ? {
          'File': path.relative(ROOT, result.paths[LOCALES.indexOf(locale)]),
          'Titolo': data.title, 'Descrizione': data.description, 'Slug URL': data.routeSlug,
          'Categoria': data.category, ...(data.image ? { 'Immagine': data.image } : {}),
          ...(data.imageAlt ? { 'Alt': data.imageAlt } : {}),
          'Tag': data.tags, 'Ordine': data.order, 'In evidenza': data.featured ? 'sì' : 'no',
          'Corpo': data.body,
        }
      : {
          'File': path.relative(ROOT, result.paths[LOCALES.indexOf(locale)]),
          'Titolo': data.title, 'Descrizione': data.description, 'Slug URL': data.routeSlug,
          'Data': data.date, 'Tag': data.tags, 'Bozza': data.draft ? 'sì' : 'no', 'Corpo': data.body,
        };
  }
  const confirmed = await confirmSummary(prompts, type === 'project' ? 'PROGETTO' : 'APPUNTO', entries);
  if (!confirmed) {
    console.log('Operazione annullata; nessun file creato.');
    return;
  }
  await createPair(result.paths, LOCALES.map((locale) => result.render(result.documents[locale])));
  console.log('File creati:');
  result.paths.forEach((target) => console.log(`  ${path.relative(ROOT, target)}`));
}

async function runProfileFlow(prompts) {
  const key = await choose(prompts, Object.entries(PROFILE_GROUPS), 'Quale voce vuoi aggiungere al profilo?');
  const records = await promptProfileRecord(prompts, key);
  const paths = LOCALES.map((locale) => path.join(ROOT, 'src', 'data', `site.${locale}.json`));
  const buffers = await Promise.all(paths.map((file) => readFile(file)));
  const data = buffers.map((buffer, index) => {
    let parsed;
    try {
      parsed = JSON.parse(buffer.toString('utf8'));
    } catch (error) {
      throw new Error(`${path.relative(ROOT, paths[index])}: JSON non valido (${error.message}).`);
    }
    assert(parsed.profile && typeof parsed.profile === 'object', `${path.relative(ROOT, paths[index])}: profile mancante.`);
    validateProfile(parsed.profile);
    return parsed;
  });

  for (let index = 0; index < LOCALES.length; index += 1) {
    const locale = LOCALES[index];
    data[index].profile[key].push(records[locale]);
    validateProfileRecord(records[locale], key, { newRecord: key !== 'languages' && key !== 'skillGroups' });
    validateProfile(data[index].profile);
  }
  const entries = {};
  LOCALES.forEach((locale, index) => {
    entries[locale] = {
      'Gruppo': key,
      'Voce': describeRecord(records[locale], key),
      'Dettagli': JSON.stringify(records[locale], null, 2),
      'Nuovo totale': String(data[index].profile[key].length),
    };
  });
  if (!await confirmSummary(prompts, 'PROFILO', entries)) {
    console.log('Operazione annullata; nessun file modificato.');
    return;
  }
  const contents = data.map((item) => `${JSON.stringify(item, null, 2)}\n`);
  await replacePair(paths, contents, buffers);
  console.log('File aggiornati:');
  paths.forEach((target) => console.log(`  ${path.relative(ROOT, target)}`));
}

function smokeTest() {
  const project = {
    locale: 'it', routeSlug: 'test-pair', translationSlug: 'test-pair',
    title: 'Progetto "di prova"', description: 'Descrizione di prova valida con almeno quaranta caratteri per lo schema.',
    category: 'IT · LAB', order: 1,
    tags: ['Test'], featured: false, body: '## Prova\n\nTest.',
  };
  validateProject(project, 'it');
  const projectSource = projectMarkdown(project);
  assert(projectSource.includes(`title: ${yamlString(project.title)}`), 'Serializzazione YAML progetto non valida.');
  assert(projectSource.includes('tags:\n  - "Test"'), 'Serializzazione dei tag progetto non valida.');

  const note = {
    locale: 'en', routeSlug: 'test-pair', translationSlug: 'test-pair',
    title: 'Test note', description: 'A valid test description with more than forty characters for the schema.',
    date: '2026-12-07', tags: [], draft: true, body: '## Test\n\nBody.',
  };
  validateNote(note, 'en');
  assert(noteMarkdown(note).includes('tags: []'), 'Serializzazione dei tag appunto non valida.');
  validateProfileRecord({ title: 'Record di prova' }, 'experience', { newRecord: true });
  validateProfile({
    experience: [], education: [], certifications: [],
    languages: [{ name: 'Italiano', level: 'Madrelingua' }],
    skillGroups: [{ category: 'Reti', skills: [{ name: 'TCP/IP' }] }],
    volunteering: [], drivingLicense: [],
  });
  console.log('Smoke test superato: schemi, slug, descrizioni, data, YAML e record profilo verificati; nessun file modificato.');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    help();
    return;
  }
  if (args.includes('--smoke')) {
    assert(args.length === 1, '--smoke non può essere combinato con altre opzioni.');
    smokeTest();
    return;
  }
  assert(args.length === 0, `Opzione non riconosciuta: ${args.join(' ')}. Usa --help.`);

  const prompts = createPrompter();
  try {
    const type = await choose(prompts, [
      ['project', 'Creare una coppia di schede progetto IT + EN'],
      ['note', 'Creare una coppia di appunti IT + EN'],
      ['profile', 'Aggiungere una voce di profilo bilingue'],
    ], 'Che cosa vuoi fare?');
    if (type === 'profile') await runProfileFlow(prompts);
    else await runContentFlow(prompts, type);
  } finally {
    prompts.close();
  }
}

main().catch((error) => {
  if (error instanceof Cancelled) {
    console.log('\nOperazione annullata; nessun salvataggio effettuato.');
    process.exitCode = 0;
  } else {
    console.error(`Errore: ${error.message}`);
    process.exitCode = 1;
  }
});

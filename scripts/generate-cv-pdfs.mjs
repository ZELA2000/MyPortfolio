import { createWriteStream } from 'node:fs';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const root = fileURLToPath(new URL('../', import.meta.url));
const outputDirectory = path.join(root, 'dist', 'files');
const regularFont = path.join(root, 'node_modules', '@fontsource', 'noto-sans', 'files', 'noto-sans-latin-400-normal.woff');
const boldFont = path.join(root, 'node_modules', '@fontsource', 'noto-sans', 'files', 'noto-sans-latin-700-normal.woff');

const translations = {
  it: {
    filename: 'gabriele-bovina-cv-it.pdf',
    title: 'Curriculum vitae',
    objective: 'Obiettivo professionale',
    summary: 'Profilo',
    experience: 'Esperienza professionale',
    education: 'Istruzione e formazione',
    skills: 'Competenze',
    languages: 'Lingue',
    certifications: 'Certificazioni',
    volunteering: 'Volontariato',
    drivingLicense: 'Patente',
    note: 'Struttura ispirata alle indicazioni di chiarezza Europass; documento indipendente, non ufficiale.'
  },
  en: {
    filename: 'gabriele-bovina-cv-en.pdf',
    title: 'Curriculum vitae',
    objective: 'Career objective',
    summary: 'Profile',
    experience: 'Work experience',
    education: 'Education and training',
    skills: 'Skills',
    languages: 'Languages',
    certifications: 'Certifications',
    volunteering: 'Volunteering',
    drivingLicense: 'Driving licence',
    note: 'Structure inspired by Europass clarity guidance; an independent, unofficial document.'
  }
};

const readProfile = async (locale) => {
  const contents = await readFile(
    path.join(root, 'src', 'data', `site.${locale}.json`),
    'utf8'
  );
  return JSON.parse(contents).profile;
};

const optionalText = (...values) => values.filter((value) => typeof value === 'string' && value.trim()).join(' · ');

async function generatePdf(profile, locale) {
  const labels = translations[locale];
  const outputPath = path.join(outputDirectory, labels.filename);
  const document = new PDFDocument({
    size: 'A4',
    margins: { top: 46, right: 48, bottom: 55, left: 48 },
    bufferPages: true,
    tagged: true,
    lang: locale,
    displayTitle: true,
    pdfVersion: '1.7',
    info: {
      Title: `${profile.name} — ${labels.title} (${locale.toUpperCase()})`,
      Author: profile.name,
      Subject: `${labels.title} in ${locale === 'it' ? 'Italian' : 'English'}`,
      Keywords: 'CV, curriculum vitae, IT Specialist, Network Engineer',
      Creator: 'Gabriele Bovina portfolio',
      Producer: 'PDFKit'
    }
  });
  const output = createWriteStream(outputPath);
  const documentStructure = document.struct('Document');
  document.addStructure(documentStructure);
  let activeStructure = documentStructure;
  const pageWidth = () => document.page.width - document.page.margins.left - document.page.margins.right;
  const contentLeft = () => document.page.margins.left;
  const contentBottom = () => document.page.height - document.page.margins.bottom;

  const ensureSpace = (height) => {
    if (document.y + height > contentBottom()) {
      document.addPage();
      document.y = document.page.margins.top;
    }
  };

  const writeBlock = (text, {
    font = regularFont,
    size = 9.7,
    color = '#263445',
    indent = 0,
    gap = 2,
    lineGap = 2,
    structType = 'P',
    structParent = activeStructure
  } = {}) => {
    if (typeof text !== 'string' || !text.trim()) return;

    document.font(font).fontSize(size);
    const options = { width: pageWidth() - indent, lineGap };
    const height = document.heightOfString(text, options);
    ensureSpace(height + gap);
    document.font(font).fontSize(size).fillColor(color);
    document.text(`${text} `, contentLeft() + indent, document.y, {
      ...options,
      structParent,
      structType
    });
    document.y += gap;
  };

  const section = (heading, reserve = 34) => {
    ensureSpace(reserve);
    const sectionStructure = document.struct('Sect');
    activeStructure.add(sectionStructure);
    activeStructure = sectionStructure;
    const y = document.y;
    writeBlock(heading, {
      font: boldFont,
      size: 13,
      color: '#153d59',
      gap: 0,
      structType: 'H2'
    });
    const ruleY = document.y + 3;
    document.markContent('Artifact', { type: 'Layout' });
    document.moveTo(contentLeft(), ruleY)
      .lineTo(contentLeft() + pageWidth(), ruleY)
      .lineWidth(0.7)
      .strokeColor('#8ba8bb')
      .stroke();
    document.endMarkedContent();
    document.y = ruleY + 6;
  };

  const entry = (item, { organization, date, location } = {}) => {
    if (!item || typeof item !== 'object') return;

    // Keep an entry heading with at least its organization/date where possible.
    ensureSpace(38);
    const parentStructure = activeStructure;
    const entryStructure = document.struct('Sect');
    parentStructure.add(entryStructure);
    activeStructure = entryStructure;
    writeBlock(item.title, { font: boldFont, size: 10.5, color: '#173b55', gap: 1, structType: 'H3' });
    writeBlock(organization, { font: boldFont, size: 9.3, color: '#40566a', gap: 1 });
    writeBlock(optionalText(date, location), { size: 9, color: '#586b7a', gap: 1 });
    writeBlock(item.description, { gap: 1 });

    if (Array.isArray(item.highlights)) {
      for (const highlight of item.highlights) {
        writeBlock(`– ${highlight}`, { indent: 10, size: 9.5, gap: 1 });
      }
    }
    document.y += 2;
    activeStructure = parentStructure;
  };

  document.pipe(output);

  const finished = new Promise((resolve, reject) => {
    output.once('finish', resolve);
    output.once('error', reject);
    document.once('error', reject);
  });

  writeBlock(profile.name, {
    font: boldFont,
    size: 25,
    color: '#153d59',
    gap: 3,
    structType: 'H1'
  });
  writeBlock(profile.role, { font: boldFont, size: 11, color: '#285d7b', gap: 2 });
  writeBlock(`${labels.objective}: ${profile.goal}`, { size: 9.8, color: '#40566a', gap: 2 });
  writeBlock(optionalText(profile.location, profile.email), { size: 9.2, color: '#586b7a', gap: 4 });
  writeBlock(labels.note, { size: 8.3, color: '#586b7a', gap: 1 });

  const dividerY = document.y;
  document.markContent('Artifact', { type: 'Layout' });
  document.moveTo(contentLeft(), dividerY)
    .lineTo(contentLeft() + pageWidth(), dividerY)
    .lineWidth(1.4)
    .strokeColor('#285d7b')
    .stroke();
  document.endMarkedContent();
  document.y = dividerY + 13;

  if (profile.summary) {
    section(labels.summary);
    writeBlock(profile.summary, { size: 10, gap: 6, lineGap: 3 });
  }

  if (Array.isArray(profile.experience) && profile.experience.length) {
    section(labels.experience);
    for (const item of profile.experience) {
      entry(item, {
        organization: item.organization,
        date: item.period,
        location: item.location
      });
    }
  }

  if (Array.isArray(profile.education) && profile.education.length) {
    section(labels.education);
    for (const item of profile.education) {
      entry(item, {
        organization: item.organization,
        date: item.period,
        location: item.location
      });
    }
  }

  if (Array.isArray(profile.skillGroups) && profile.skillGroups.length) {
    section(labels.skills, 95);
    for (const group of profile.skillGroups) {
      if (!group || !Array.isArray(group.skills) || !group.skills.length) continue;
      const skills = group.skills
        .filter((skill) => skill && typeof skill.name === 'string')
        .map((skill) => optionalText(skill.name, skill.level))
        .join(' · ');
      ensureSpace(34);
      const groupStructure = document.struct('Sect');
      activeStructure.add(groupStructure);
      const parentStructure = activeStructure;
      activeStructure = groupStructure;
      writeBlock(group.category, {
        font: boldFont,
        size: 9.8,
        color: '#173b55',
        gap: 2,
        structType: 'H3'
      });
      writeBlock(skills, { size: 9.5, gap: 3 });
      activeStructure = parentStructure;
    }
  }

  if (Array.isArray(profile.languages) && profile.languages.length) {
    section(labels.languages);
    for (const language of profile.languages) {
      entry({
        title: optionalText(language.name, language.level),
        highlights: language.highlights
      });
    }
  }

  if (Array.isArray(profile.certifications) && profile.certifications.length) {
    section(labels.certifications);
    for (const item of profile.certifications) {
      entry(item, { organization: item.issuer, date: item.date });
    }
  }

  if (Array.isArray(profile.volunteering) && profile.volunteering.length) {
    section(labels.volunteering);
    for (const item of profile.volunteering) {
      entry(item, {
        organization: item.organization,
        date: item.period,
        location: item.location
      });
    }
  }

  if (Array.isArray(profile.drivingLicense) && profile.drivingLicense.length) {
    section(labels.drivingLicense, 62);
    for (const item of profile.drivingLicense) {
      entry(item, { date: item.date });
    }
  }

  const pages = document.bufferedPageRange();
  for (let index = 0; index < pages.count; index += 1) {
    document.switchToPage(pages.start + index);
    const bottomMargin = document.page.margins.bottom;
    document.page.margins.bottom = 0;
    const footerY = document.page.height - 31;
    document.markContent('Artifact', { type: 'Pagination', attached: ['Bottom'] });
    document.font(regularFont).fontSize(8).fillColor('#586b7a');
    document.text(
      `${profile.name}  ·  ${labels.title}  ·  ${index + 1} / ${pages.count} `,
      contentLeft(),
      footerY,
      { width: pageWidth(), align: 'right', lineBreak: false }
    );
    document.endMarkedContent();
    document.page.margins.bottom = bottomMargin;
  }

  document.end();
  await finished;

  const pdf = await readFile(outputPath);
  const pageCount = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
  if (!pdf.subarray(0, 5).equals(Buffer.from('%PDF-')) || !pdf.includes(Buffer.from('%%EOF')) || pageCount < 1) {
    throw new Error(`PDF non valido o vuoto: ${outputPath}`);
  }
}

await mkdir(outputDirectory, { recursive: true });
const outputs = Object.values(translations).map(({ filename }) => path.join(outputDirectory, filename));
await Promise.all(outputs.map((filename) => rm(filename, { force: true })));

try {
  await generatePdf(await readProfile('it'), 'it');
  await generatePdf(await readProfile('en'), 'en');
} catch (error) {
  await Promise.all(outputs.map((filename) => rm(filename, { force: true })));
  throw error;
}

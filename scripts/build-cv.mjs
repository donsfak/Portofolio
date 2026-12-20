// Build Portfolio and ATS PDFs plus editable ATS Word documents from the same HTML.
// - Reproducible: Chromium stamps the generation time in /CreationDate and
//   /ModDate, so two builds of the same content differed. Both dates are set
//   to the source's <meta name="cv-date"> (same byte length, so the PDF's
//   cross-reference offsets stay valid): unchanged content → identical bytes.
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';

const atsDir = resolve(homedir(), 'Documents', 'Portfolio', 'CV-ATS');
const CVS = [
  { source: 'cv/cv-fr.html', output: 'public/assets/CV_Falibeta_Soro.pdf' },
  { source: 'cv/cv-en.html', output: 'public/assets/CV_Falibeta_Soro_EN.pdf' },
];

/** 'YYYY-MM-DD' from <meta name="cv-date" content="…"> → 'YYYYMMDD000000' */
function pdfDateFrom(html, source) {
  const m = html.match(/<meta\s+name="cv-date"\s+content="(\d{4})-(\d{2})-(\d{2})"/);
  if (!m) throw new Error(`${source}: missing <meta name="cv-date" content="YYYY-MM-DD">.`);
  return `${m[1]}${m[2]}${m[3]}000000`;
}

/** Replace the 14 digits of every /CreationDate and /ModDate, in place. */
function pinDates(pdf, digits) {
  const text = pdf.toString('latin1');
  let count = 0;
  const pinned = text.replace(/\/(CreationDate|ModDate) \(D:\d{14}/g, (_, key) => { count++; return `/${key} (D:${digits}`; });
  if (count !== 2) throw new Error(`Expected 2 PDF dates to pin, found ${count}: Chromium's PDF format changed.`);
  const out = Buffer.from(pinned, 'latin1');
  if (out.length !== pdf.length) throw new Error('Pinning dates changed the PDF length.');
  return out;
}

import { ConcreteHyperlink, Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import JSZip from 'jszip';

async function word(page, date) {
  const blocks = await page.evaluate(() => Array.from(document.querySelectorAll('h1,h2,h3,p'), el => ({
    tag: el.className || el.tagName,
    runs: Array.from(el.childNodes, n => ({ text: n.textContent, href: n.href, bold: ['STRONG','MARK'].includes(n.nodeName) })),
  })));
  const links = [];
  const levels = { H1: HeadingLevel.TITLE, H2: HeadingLevel.HEADING_1, H3: HeadingLevel.HEADING_2 };
  const children = blocks.map(({tag, runs}) => new Paragraph({
    heading: levels[tag],
    spacing: { before: tag === 'H2' ? 165 : tag === 'H3' ? 70 : 30, after: 0, line: 268 },
    children: runs.map(({ href, text, bold }) => {
      const run = new TextRun({
        text, font: 'Arial', color: '121A2B', bold: bold || tag !== 'P',
        size: ({ H1: 40, H2: 24, H3: 21, role: 24 })[tag] ?? 21,
        underline: href ? {} : undefined,
      });
      if (!href) return run;
      // ExternalHyperlink uses random relationship IDs. Use stable IDs for reproducible DOCX.
      const link = new ConcreteHyperlink([run], 'cvLink' + links.length, undefined, href);
      links.push({ id: link.linkId, href });
      return link;
    }),
  }));
  const doc = new Document({
    creator: 'Soro Falibeta Adam Khalif', title: await page.title(),
    sections: [{ properties: { page: {
      size: { width: 11906, height: 16838 },
      margin: { top: 720, bottom: 720, left: 800, right: 800 },
    } }, children }],
  });
  for (const { id, href } of links) {
    doc.Document.Relationships.addRelationship(id,
      'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',
      href, 'External');
  }
  // Pin Word metadata and ZIP timestamps as well as the PDF dates.
  const zip = await JSZip.loadAsync(await Packer.toBuffer(doc));
  const core = 'docProps/core.xml';
  const xml = await zip.file(core).async('string');
  zip.file(core, xml.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, date.toISOString()));
  zip.forEach((_, entry) => { entry.date = date; });
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

const browser = await chromium.launch();
const files = new Map();
try {
  for (const { source, output } of CVS) {
    const digits = pdfDateFrom(readFileSync(source, 'utf8'), source);
    const page = await browser.newPage();
    await page.goto(pathToFileURL(resolve(source)).href);
    const date = new Date(await page.locator('meta[name=cv-date]').getAttribute('content'));
    const ats = resolve(atsDir, basename(output, '.pdf') + '_ATS');
    for (const name of [output, ats + '.pdf']) {
      if (name !== output) await page.evaluate(() => document.body.classList.add('ats'));
      const raw = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
      const pages = (raw.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
      if (pages !== 1) throw new Error(name + ' has ' + pages + ' pages');
      files.set(name, pinDates(raw, digits));
    }
    files.set(ats + '.docx', await word(page, date));
    await page.close();
  }
} finally {
  await browser.close();
}
mkdirSync(atsDir, { recursive: true });
for (const [name, contents] of files) {
  writeFileSync(name, contents);
  console.log('✓', name);
}

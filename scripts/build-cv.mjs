// Builds the CV PDFs from cv/cv-<lang>.html with headless Chromium
// (playwright-core). Run with `npm run cv`.
//
// - Fails if a CV spills onto a second A4 page or the Archivo font did not load.
// - Reproducible: Chromium stamps the generation time in /CreationDate and
//   /ModDate, so two builds of the same content differed. Both dates are set
//   to the source's <meta name="cv-date"> (same byte length, so the PDF's
//   cross-reference offsets stay valid): unchanged content → identical bytes.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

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

const browser = await chromium.launch();
try {
  for (const { source, output } of CVS) {
    const html = readFileSync(resolve(source), 'utf8');
    const page = await browser.newPage();
    await page.goto(pathToFileURL(resolve(source)).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const fontOk = await page.evaluate(() => document.fonts.check('800 25pt Archivo'));
    if (!fontOk) throw new Error(`${source}: Archivo did not load (network?), the PDF would fall back to Arial.`);

    const raw = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    const pages = (raw.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (pages !== 1) throw new Error(`${source} runs over ${pages} pages: shorten it to fit one A4 page.`);

    const pdf = pinDates(raw, pdfDateFrom(html, source));
    writeFileSync(resolve(output), pdf);
    console.log(`✓ ${output} (${Math.round(pdf.length / 1024)} KB, 1 page)`);
    await page.close();
  }
} finally {
  await browser.close();
}

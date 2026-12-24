// Suite de tests de résistance du portfolio (Playwright, Chromium headless).
// Usage : npm run build && npm run preview -- --port 4173  puis  npm run test:resilience
// (premier lancement : npx playwright-core install chromium)
import deployment from '../vercel.json' with { type: 'json' };
import snapshot from '../src/data/github-snapshot.json' with { type: 'json' };
import { chromium } from 'playwright-core';

const BASE = process.argv[2] || 'http://localhost:4173';
const results = [];
const record = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const browser = await chromium.launch();

async function newPage({ realGithub = false, ...opts } = {}, init) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, ...opts });
  if (init) await ctx.addInitScript(init);
  if (!realGithub) await ctx.route('**/api/github-stats', r => r.fulfill({ json: snapshot }));
  const page = await ctx.newPage();
  const log = { errors: [], csp: [], failed: [], dialogs: [] };
  page.on('pageerror', e => log.errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error') {
      const txt = m.text();
      (/Content Security Policy/i.test(txt) ? log.csp : log.errors).push(txt.slice(0, 160));
    }
  });
  page.on('response', r => { if (r.status() >= 400) log.failed.push(`${r.status()} ${r.url().replace(BASE, '')}`); });
  page.on('dialog', async d => { log.dialogs.push(d.message()); await d.dismiss(); });
  return { ctx, page, log };
}
const rootFilled = page => page.evaluate(() => (document.getElementById('root')?.innerText || '').length > 500);

// 1. Chargement nominal ──────────────────────────────────────────────────────
{
  const { ctx, page, log } = await newPage();
  const t0 = Date.now();
  const response = await page.goto(BASE, { waitUntil: 'networkidle' });
  const loadMs = Date.now() - t0;
  const headers = response.headers();
  const protectedResponse = values => deployment.headers[0].headers.every(
    ({ key, value }) => values[key.toLowerCase()] === value,
  );
  record('En-têtes HTTP : accueil', protectedResponse(headers));
  for (const path of ['/api/github-stats', '/assets/CV_Falibeta_Soro.pdf', '/assets/CV_Falibeta_Soro_EN.pdf', '/signal.svg']) {
    const resource = await page.request.get(BASE + path);
    record(`En-têtes HTTP : ${path}`, resource.ok() && protectedResponse(resource.headers()));
  }
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } });
  await page.waitForTimeout(1500);
  const broken = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')));
  record('Chargement nominal (networkidle)', await rootFilled(page), `${loadMs} ms`);
  record('Aucune erreur JS', log.errors.length === 0, log.errors.slice(0, 3).join(' | '));
  record('Aucune violation CSP', log.csp.length === 0, log.csp.slice(0, 3).join(' | '));
  record('Aucune ressource en erreur (4xx/5xx)', log.failed.length === 0, log.failed.slice(0, 5).join(', '));
  record('Aucune image cassée', broken.length === 0, broken.join(', '));
  const toggle = page.getByRole('button', { name: 'Rapport au hasard' });
  const chart = page.locator('.result [aria-live]');
  await toggle.press('Enter');
  record('Comparaison au clavier avec le hasard', await toggle.getAttribute('aria-pressed') === 'true'
    && (await chart.innerText()).includes('4,6×') && (await chart.innerText()).includes('1,0×'));
  await toggle.press('Space');
  record('Retour aux PR-AUC absolues', await toggle.getAttribute('aria-pressed') === 'false'
    && (await chart.innerText()).includes('0,46') && (await chart.innerText()).includes('0,10'));
  await ctx.close();
}

// Deferred code should not block the initial render or take the whole page down.
{
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 } });
  const chunks = [];
  await ctx.route(/\/assets\/.*\.js$/, route => {
    const url = route.request().url();
    chunks.push(url);
    return /ProjectModal-|CaseStudyDataTour-/.test(url) ? route.abort() : route.continue();
  });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  record('Accueil mobile : un seul fichier JavaScript initial', chunks.length === 1, chunks.join(', '));

  await page.getByRole('button', { name: /Captures/i }).first().click();
  const notice = page.getByRole('alert').filter({ hasText: 'indisponible' });
  await notice.waitFor({ timeout: 5000 });
  await page.keyboard.press('Escape');
  await notice.waitFor({ state: 'hidden' });
  record('Galerie indisponible : fermeture avec Échap', chunks.some(url => url.includes('ProjectModal-')));

  await page.evaluate(() => { location.hash = '#/etude-de-cas/data-tour-2026'; });
  await notice.waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  await notice.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => !document.body.style.overflow);
  record('Étude indisponible : retour au portfolio et au CV',
    chunks.some(url => url.includes('CaseStudyDataTour-')) && await page.locator('.hero a[download]').isVisible());
  await ctx.close();
}

// 2. Services tiers indisponibles (GitHub API, skillicons, Google Fonts, calendrier)
{
  const { ctx, page, log } = await newPage();
  await ctx.route(/github-stats|jogruber|skillicons\.dev|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const sections = await page.evaluate(() => ['about', 'experience', 'projects', 'skills', 'contact'].every(id => document.getElementById(id)));
  record('Tiers coupés : la page reste utilisable', (await rootFilled(page)) && sections && log.errors.filter(e => !/Failed to fetch|net::|GitHub/i.test(e)).length === 0);
  await ctx.close();
}

// 3. Fichiers de traduction indisponibles
{
  const { ctx, page } = await newPage();
  await ctx.route(/\/locales\//, r => r.fulfill({ status: 404, body: '' }));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const rawKeys = await page.evaluate(() => (document.body.innerText.match(/\b(nav|hero|about|contact)\.[a-zA-Z]+/g) || []).length);
  record('Traductions en 404 : pas de clés brutes affichées', rawKeys === 0, `${rawKeys} clés i18n brutes visibles (ex. "nav.about")`);
  await ctx.close();
}

// 4. Réseau lent (≈ 3G : 400 kb/s, 400 ms RTT)
{
  const { ctx, page } = await newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForSelector('h1', { timeout: 90_000 });
  const ms = Date.now() - t0;
  // Shared CI runners are slower and noisier than a dev machine: wider budget there
  const budget = process.env.CI ? 15_000 : 10_000;
  record(`Réseau 3G : titre visible en < ${budget / 1000} s`, ms < budget, `${(ms / 1000).toFixed(1)} s`);
  await ctx.close();
}

// 5. localStorage / sessionStorage corrompus
for (const [label, init] of [
  ['thème invalide avec espace', () => localStorage.setItem('theme', 'dark mode')],
  ['thème = payload HTML', () => localStorage.setItem('theme', '"><img src=x onerror=alert(1)>')],
  ['cache GitHub JSON corrompu', () => localStorage.setItem('github-stats-cache', '{not json')],
]) {
  const { ctx, page, log } = await newPage({}, init);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  record(`Stockage corrompu (${label}) : pas d'écran blanc`, await rootFilled(page), log.errors.slice(0, 1).join(''));
  await ctx.close();
}

// The first visit has dated data even when the proxy is offline. Refresh once
// near the calendar, and never replace newer local data with a stale response.
for (const scenario of ['offline', 'stale', 'fresh', 'malformed']) {
  const { ctx, page } = await newPage({ realGithub: true });
  const data = { followers: 42, publicRepos: 15, totalStars: 3, totalCommits: 120, recentRepos: [] };
  const cached = { timestamp: snapshot.timestamp + 1, data };
  await ctx.addInitScript(({ cached, scenario }) => {
    const now = Date.now;
    Date.now = () => Math.max(now(), cached.timestamp + 3_600_000);
    if (scenario !== 'offline') localStorage.setItem('github-stats-cache', JSON.stringify(cached));
  }, { cached, scenario });
  let calls = 0;
  await ctx.route('**/api/github-stats', route => {
    calls++;
    if (scenario === 'offline') return route.abort();
    const fresh = { timestamp: cached.timestamp + 1000, data: { ...data, followers: 73 } };
    return route.fulfill({ json: scenario === 'stale' ? snapshot : scenario === 'fresh' ? fresh : { ...fresh, data: {} } });
  });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const followers = page.locator('#github dd').first();
  const initial = scenario === 'offline' ? snapshot.data.followers : 42;
  record(`GitHub (${scenario}) : statistiques avant défilement`, calls === 0 && await followers.textContent() === String(initial));
  await page.locator('#github').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => performance.getEntriesByType('resource').some(r => r.name.endsWith('/api/github-stats')));
  // The response can finish before React commits the updated count.
  if (scenario === 'fresh') await followers.filter({ hasText: /^73$/ }).waitFor({ state: 'attached' });
  await page.waitForLoadState('networkidle');
  record(`GitHub (${scenario}) : données après actualisation`,
    calls === 1 && await followers.textContent() === String(scenario === 'fresh' ? 73 : initial));
  await ctx.close();
}

// 6. Injections XSS : formulaire de contact + hash d'URL
{
  const { ctx, page, log } = await newPage();
  await ctx.route(/^mailto:/, r => r.abort());
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const payload = `<img src=x onerror="alert('xss')"><script>alert(1)</script>"';--`;
  await page.fill('input[name=from_name]', payload);
  await page.fill('input[name=from_email]', 'a@b.co');
  await page.fill('input[name=subject]', payload);
  await page.fill('textarea[name=message]', payload.repeat(200));
  const msgLen = await page.$eval('textarea[name=message]', el => el.value.length);
  await page.evaluate(() => { window.open = () => null; });
  await page.click('form button[type=submit]');
  await page.waitForTimeout(500);
  record('Formulaire : payload XSS non exécuté', log.dialogs.length === 0);
  record('Formulaire : maxLength appliqué (3000)', msgLen <= 3000, `${msgLen} caractères acceptés`);

  for (const h of ['#<img src=x onerror=alert(1)>', '#javascript:alert(1)', '#/etude-de-cas/data-tour-2026', '#/etude-de-cas/../../etc', '#' + 'A'.repeat(50_000)]) {
    await page.evaluate(x => { window.location.hash = x; }, h);
    await page.waitForTimeout(150);
  }
  await page.evaluate(() => { window.location.hash = ''; });
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.body.style.overflow);
  record('Hash d’URL piégés : rien exécuté', log.dialogs.length === 0);
  record('Étude de cas ouverte puis fermée : scroll restauré', overflow === '', `body.overflow="${overflow}"`);
  await ctx.close();
}

// 7. Honeypot anti-spam
{
  const { ctx, page } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  let opened = false;
  await page.exposeFunction('__opened', () => { opened = true; });
  await page.evaluate(() => { window.open = () => { window.__opened(); return null; }; });
  await page.$eval('input[name=company]', el => { el.value = 'SpamBot Inc'; });
  for (const [s, v] of [['input[name=from_name]', 'Bot'], ['input[name=from_email]', 'b@b.co'], ['input[name=subject]', 'x'], ['textarea[name=message]', 'spam']]) await page.fill(s, v);
  await page.click('form button[type=submit]');
  await page.waitForTimeout(300);
  record('Honeypot : un bot ne déclenche pas d’envoi', !opened);
  await ctx.close();
}

// 8. Stress d’interactions + fuite mémoire
{
  const { ctx, page, log } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const cdp = await ctx.newCDPSession(page);
  const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return (await page.evaluate(() => performance.memory.usedJSHeapSize)) / 1e6; };
  const before = await heap();
  const t0 = Date.now();
  // Instant scroll + one frame per step: the site's `scroll-behavior: smooth` made each
  // scrollTo() wait for the animation (~1.1 s with Playwright 1.66), and without the
  // frame wait Chromium coalesces the 300 scrolls into a few dozen scroll events.
  for (let i = 0; i < 300; i++) {
    await page.evaluate(y => { window.scrollTo({ top: y, behavior: 'instant' }); return new Promise(r => requestAnimationFrame(r)); }, (i % 2) ? 0 : 4000 + i);
  }
  const themeBtn = page.locator('nav .hidden.xl\\:flex button').last();
  for (let i = 0; i < 100; i++) await themeBtn.click();
  const langBtn = page.locator('nav .hidden.xl\\:flex button').first();
  for (let i = 0; i < 40; i++) await langBtn.click();
  const demo = page.getByRole('button', { name: /Captures|Screenshots/i }).first();
  for (let i = 0; i < 30; i++) {
    await demo.click();
    await page.getByRole('dialog').waitFor();
    await page.mouse.click(5, 5);
    await page.getByRole('dialog').waitFor({ state: 'detached' });
  }
  const after = await heap();
  record('Stress (300 scrolls, 100 thèmes, 40 langues, 30 modales) : 0 erreur', log.errors.length === 0, `${((Date.now() - t0) / 1000).toFixed(1)} s, ${log.errors.slice(0, 2).join(' | ')}`);
  record('Pas de fuite mémoire notable (< +10 Mo)', after - before < 10, `${before.toFixed(1)} → ${after.toFixed(1)} Mo`);
  await ctx.close();
}

// 9. Rendus pendant le scroll (coût CPU)
{
  const { ctx, page } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const res = await page.evaluate(async () => {
    let longTasks = 0;
    new PerformanceObserver(l => { longTasks += l.getEntries().length; }).observe({ type: 'longtask', buffered: false });
    const t0 = performance.now();
    for (let y = 0; y < 6000; y += 40) { window.scrollTo(0, y); await new Promise(r => requestAnimationFrame(r)); }
    return { ms: performance.now() - t0, longTasks };
  });
  record('Scroll fluide (aucune tâche > 50 ms)', res.longTasks === 0, `${res.longTasks} long tasks sur ${Math.round(res.ms)} ms`);
  await ctx.close();
}

// 10. Mobile 360 px
{
  const { ctx, page } = await newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  record('Mobile 360 px : pas de scroll horizontal', over <= 0, `${over}px de débordement`);
  // Estimated section heights must not displace the target of a menu link.
  await page.locator('nav button[aria-expanded]').click();
  await page.locator('nav a[href="#contact"]:visible').click();
  await page.waitForFunction(() => location.hash === '#contact' && window.scrollY > 0);
  await page.waitForFunction(() => {
    const target = document.getElementById('contact');
    return Math.abs(target.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)) < 2;
  }, undefined, { timeout: 5000 });
  record('Mobile : le menu mène au formulaire sous la barre de navigation',
    await page.locator('#contact h2').evaluate(el => el.getBoundingClientRect().bottom < innerHeight));
  await ctx.close();
}

// 11. Accessibilité de base
{
  const { ctx, page } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const a11y = await page.evaluate(() => ({
    unnamedButtons: [...document.querySelectorAll('button')].filter(b => !b.textContent.trim() && !b.getAttribute('aria-label')).length,
    unlabeled: [...document.querySelectorAll('input:not([type=hidden]):not([name=company]), textarea')].filter(i => !(i.id && document.querySelector(`label[for="${i.id}"]`)) && !i.getAttribute('aria-label')).length,
    nestedInteractive: document.querySelectorAll('a button, button a').length,
    unnamedLinks: [...document.querySelectorAll('a')].filter(a => !a.textContent.trim() && !a.getAttribute('aria-label')).length,
  }));
  record('A11y : boutons ont un nom accessible', a11y.unnamedButtons === 0, `${a11y.unnamedButtons} sans nom`);
  record('A11y : liens icônes ont un nom accessible', a11y.unnamedLinks === 0, `${a11y.unnamedLinks} sans nom`);
  for (const area of ['.hero', 'footer', '#projects']) {
    const brands = area === '#projects' ? ['GitHub'] : ['GitHub', 'LinkedIn'];
    for (const name of brands) {
      const links = page.locator(area).getByRole('link', { name, exact: true });
      const valid = await links.evaluateAll((items, brand) => items.length > 0 && items.every(link => {
        const url = new URL(link.href);
        const host = brand === 'GitHub' ? 'github.com' : 'www.linkedin.com';
        const icon = link.querySelector('svg[aria-hidden="true"]');
        return url.protocol === 'https:' && url.hostname === host && link.relList.contains('noreferrer')
          && icon?.querySelector('path') && icon.getBoundingClientRect().width > 0;
      }), name);
      record(`Liens et icônes ${name} dans ${area}`, valid);
    }
  }
  record('A11y : champs reliés à un <label>', a11y.unlabeled === 0, `${a11y.unlabeled} non reliés`);
  record('HTML valide : pas de <button> dans <a>', a11y.nestedInteractive === 0, `${a11y.nestedInteractive} imbrications`);
  await page.getByRole('button', { name: /Captures|Screenshots/i }).first().click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  record('A11y : la modale se ferme avec Échap', await page.getByRole('dialog').count() === 0);
  await ctx.close();
}

// 12. Version anglaise : contenus traduits
{
  const { ctx, page } = await newPage({}, () => localStorage.setItem('i18nextLng', 'en'));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const text = await page.evaluate(() => ['experience', 'projects', 'contact'].map(id => document.getElementById(id).innerText).join(' '));
  const french = ['En cours', 'Reconnaissance faciale', 'Suivi des tickets', 'Ouvre votre messagerie'].filter(w => text.includes(w));
  record('Version EN : expériences, projets et contact traduits', french.length === 0 && text.includes('Present'), french.join(', '));
  await page.evaluate(() => { window.location.hash = '#/etude-de-cas/data-tour-2026'; });
  await page.locator('#cs-results').waitFor({ state: 'attached' });
  const cs = await page.evaluate(() => document.body.innerText);
  const csFrench = ['Retour au portfolio', 'Décisions techniques', 'Ce que j'].filter(w => cs.includes(w));
  record('Version EN : étude de cas traduite', csFrench.length === 0 && cs.includes('Key technical decisions'), csFrench.join(', '));
  await ctx.close();
}

// 13. La modale reste dans l'écran après défilement
{
  const { ctx, page } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: /Captures|Screenshots/i }).first().click();
  await page.waitForTimeout(400);
  const box = await page.locator('[role=dialog]').boundingBox();
  record('Modale plein écran, alignée sur la fenêtre', !!box && Math.abs(box.y) < 1 && Math.abs(box.height - 900) < 2, box ? `y=${Math.round(box.y)} h=${Math.round(box.height)}` : 'absente');
  await ctx.close();
}

// 14. Formulaire : état d'erreur accessible
{
  const { ctx, page } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  let opened = false;
  await page.exposeFunction('__opened', () => { opened = true; });
  await page.evaluate(() => { window.open = () => { window.__opened(); return null; }; });
  await page.click('form button[type=submit]');
  await page.waitForTimeout(200);
  const empty = await page.evaluate(() => {
    const invalid = [...document.querySelectorAll('form [aria-invalid="true"]')];
    return {
      count: invalid.length,
      linked: invalid.every(el => { const m = document.getElementById(el.getAttribute('aria-describedby') || ''); return m && m.textContent.trim().length > 0; }),
      focused: document.activeElement?.getAttribute('name'),
      summary: document.querySelector('form [aria-live]')?.textContent.trim() || '',
    };
  });
  record('Formulaire vide : 4 champs en erreur, messages reliés (aria-describedby)', empty.count === 4 && empty.linked, `${empty.count} champs`);
  record('Formulaire vide : focus sur le premier champ en erreur + récapitulatif', empty.focused === 'from_name' && empty.summary.length > 0, `focus=${empty.focused}`);
  record('Formulaire vide : aucun envoi déclenché', !opened);

  await page.fill('input[name=from_email]', 'awa@banque');
  await page.locator('input[name=from_email]').blur();
  const badEmail = await page.getAttribute('input[name=from_email]', 'aria-invalid');
  for (const [sel, v] of [['input[name=from_name]', 'Awa'], ['input[name=from_email]', 'awa@banque.ci'], ['input[name=subject]', 'Stage data'], ['textarea[name=message]', 'Bonjour, une offre de stage en data science.']]) await page.fill(sel, v);
  const left = await page.evaluate(() => document.querySelectorAll('form [aria-invalid="true"]').length);
  record('Formulaire : e-mail incomplet signalé, erreurs effacées une fois corrigées', badEmail === 'true' && left === 0, `restantes=${left}`);
  await page.click('form button[type=submit]');
  await page.waitForTimeout(300);
  record('Formulaire corrigé : envoi déclenché', opened);
  // Without EmailJS the form only opens a draft: it must not claim the message was sent
  const after = await page.evaluate(() => ({
    claimsSent: /Message envoyé|Message sent/.test(document.getElementById('contact').innerText),
    status: document.querySelector('#contact [role=status]')?.textContent || '',
    formKept: (document.querySelector('input[name=from_name]')?.value || '') === 'Awa',
  }));
  record('Mode messagerie : ne prétend pas que le message est envoyé, explique l’étape suivante', !after.claimsSent && /messagerie|email app/i.test(after.status), after.status.slice(0, 60));
  record('Mode messagerie : le formulaire reste rempli pour réessayer', after.formKept);
  await ctx.close();
}

// 15. Compétences : chaque compétence a un logo (ou un monogramme), aucun cassé
{
  const { ctx, page } = await newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const res = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('#skills ol ul:not([aria-label]) > li')];
    return {
      rows: rows.length,
      withMark: rows.filter(r => r.querySelector('img, span[aria-hidden]')).length,
      broken: [...document.querySelectorAll('#skills img')].filter(i => i.complete && i.naturalWidth === 0).length,
    };
  });
  record('Compétences : un logo ou monogramme par compétence, aucun cassé', res.rows > 0 && res.withMark === res.rows && res.broken === 0, `${res.rows} compétences, ${res.broken} cassés`);
  await ctx.close();
}

// 16. Étude de cas : le sommaire fait défiler sans fermer la page
{
  const { ctx, page } = await newPage();
  await page.goto(BASE + '/#/etude-de-cas/data-tour-2026', { waitUntil: 'networkidle' });
  const toc = page.locator('nav[aria-label] ol button');
  await toc.first().waitFor();
  const count = await toc.count();
  await toc.nth(4).click();
  await page.waitForTimeout(1200);
  const res = await page.evaluate(() => {
    const sc = document.querySelector('.z-70');
    const target = sc?.querySelector('#cs-results');
    return {
      open: !!sc,
      hash: location.hash,
      top: target ? Math.round(target.getBoundingClientRect().top) : null,
      current: document.querySelector('nav[aria-label] [aria-current]')?.textContent || '',
    };
  });
  record('Étude de cas : sommaire à 6 entrées', count === 6, `${count} entrées`);
  record('Étude de cas : le sommaire mène à la section sans fermer la page', res.open && res.hash.includes('etude-de-cas') && res.top !== null && res.top < 300, `ouverte=${res.open}, top=${res.top}`);
  record('Étude de cas : la section lue est signalée dans le sommaire', /0?5/.test(res.current), res.current);
  await ctx.close();
}

// 17. Barre de navigation : une seule ligne à toutes les largeurs de bureau
for (const width of [1024, 1100, 1280, 1440]) {
  const { ctx, page } = await newPage({ viewport: { width, height: 800 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const h = await page.evaluate(() => Math.round(document.querySelector('nav').firstElementChild.getBoundingClientRect().height));
  record(`Navigation à ${width} px : 64 px de haut, rien ne passe à la ligne`, h === 64, `${h} px`);
  await ctx.close();
}

// 18. Formulaire en mode EmailJS (le mode de la production)
// Needs a second build made with dummy VITE_EMAILJS_* values, served at
// EMAILJS_BASE (CI does it). The EmailJS API is intercepted: nothing is sent.
const EMAILJS_BASE = process.env.EMAILJS_BASE;
if (!EMAILJS_BASE) {
  console.log('SKIP  Formulaire EmailJS — EMAILJS_BASE non défini (voir le job CI resilience)');
} else {
  const { ctx, page } = await newPage();
  await page.clock.install();
  const calls = [];
  let status = 200;
  await ctx.route(/api\.emailjs\.com/, r => { calls.push(r.request().postData() || ''); r.fulfill({ status, body: status === 200 ? 'OK' : 'Bad request' }); });
  const fill = async () => {
    for (const [sel, v] of [['input[name=from_name]', 'Awa Kone'], ['input[name=from_email]', 'awa@banque.ci'], ['input[name=subject]', 'Stage data'], ['textarea[name=message]', 'Bonjour, une offre de stage en data science.']]) await page.fill(sel, v);
  };
  await page.goto(EMAILJS_BASE, { waitUntil: 'networkidle' });

  // Honeypot: a bot filling the hidden field must not reach EmailJS
  await page.$eval('input[name=company]', el => { el.value = 'SpamBot Inc'; });
  await fill();
  await page.click('form button[type=submit]');
  await page.waitForTimeout(400);
  record('EmailJS : le honeypot bloque l’envoi', calls.length === 0, `${calls.length} appel(s)`);

  // Real send: the request must carry the four template variables
  await page.goto(EMAILJS_BASE, { waitUntil: 'networkidle' });
  await fill();
  await page.click('form button[type=submit]');
  await page.waitForTimeout(800);
  const body = calls[0] || '';
  const fields = ['from_name', 'from_email', 'subject', 'message'].filter(f => body.includes(`name="${f}"`));
  const sent = await page.evaluate(() => /Message envoyé|Message sent/.test(document.getElementById('contact').innerText));
  record('EmailJS : la requête porte from_name, from_email, subject, message', calls.length === 1 && fields.length === 4 && body.includes('awa@banque.ci'), `champs=${fields.join(',')}`);
  record('EmailJS : succès confirmé seulement après réponse 200', sent);

  const submit = page.locator('form button[type=submit]');
  const alert = page.locator('#contact [role=alert]');
  // A reload must not immediately consume another delivery from the quota.
  await page.reload({ waitUntil: 'networkidle' });
  await fill();
  await submit.click();
  await alert.waitFor({ timeout: 5000 });
  record('EmailJS : deuxième envoi suspendu après rechargement',
    calls.length === 1 && await submit.isDisabled() && (await alert.textContent()).includes('Envoi suspendu'));
  await page.clock.fastForward(31_000);
  record('EmailJS : envoi de nouveau disponible', await submit.isEnabled());

  // Service failure: visible error, no success claim
  status = 500;
  await page.goto(EMAILJS_BASE, { waitUntil: 'networkidle' });
  await fill();
  await page.click('form button[type=submit]');
  await page.waitForTimeout(800);
  const err = await page.evaluate(() => ({
    alert: document.querySelector('#contact [role=alert]')?.textContent || '',
    claimsSent: /Message envoyé|Message sent/.test(document.getElementById('contact').innerText),
  }));
  record('EmailJS : une erreur 5xx affiche l’alerte, sans prétendre l’envoi', calls.length === 2 && err.alert.length > 0 && !err.claimsSent, err.alert.slice(0, 60));
  await page.clock.fastForward(11_000);
  status = 429;
  await page.locator('#contact form').evaluate(form => {
    form.requestSubmit();
    form.requestSubmit();
  });
  await alert.filter({ hasText: 'Envoi suspendu' }).waitFor({ timeout: 5000 });
  record('EmailJS : double soumission bloquée et brouillon conservé après 429',
    calls.length === 3 && await submit.isDisabled() && (await page.inputValue('textarea[name=message]')).includes('stage'));
  await page.clock.fastForward(61_000);
  status = 200;
  await submit.click();
  await page.getByText('Message envoyé', { exact: true }).waitFor({ timeout: 5000 });
  record('EmailJS : nouvel envoi possible après le délai 429', calls.length === 4);

  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
    window.open = url => { window.draft = url; return null; };
  });
  await page.reload({ waitUntil: 'networkidle' });
  await fill();
  await submit.click();
  const draft = await page.evaluate(() => window.draft);
  record('EmailJS : accès au stockage interdit, brouillon sans annonce de succès',
    calls.length === 4 && draft?.startsWith('mailto:') &&
    (await page.locator('#contact [role=status]').innerText()).includes('depuis votre messagerie') &&
    !(await page.locator('#contact').innerText()).includes('Message envoyé'));
  await ctx.close();
}

// 19. CV : le lien suit la langue du site et le PDF est bien servi
for (const [lang, file] of [['fr', 'CV_Falibeta_Soro.pdf'], ['en', 'CV_Falibeta_Soro_EN.pdf']]) {
  const { ctx, page } = await newPage();
  await page.addInitScript(l => localStorage.setItem('i18nextLng', l), lang);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const links = await page.$$eval('a[download]', as => as.map(a => a.getAttribute('href')));
  const main = '/assets/' + file;
  const res = await page.request.get(BASE + main);
  record(`CV ${lang.toUpperCase()} : PDF Portfolio servi`,
    res.ok() && (await res.body()).subarray(0, 5).toString() === '%PDF-');
  record(`CV ${lang.toUpperCase()} : uniquement le PDF dans la langue choisie`,
    links.length >= 3 && links.every(h => h === main) && await page.locator('a[href*="_ATS"]').count() === 0);
  for (const ext of ['pdf', 'docx']) {
    const path = main.replace('.pdf', '_ATS.' + ext);
    const old = await page.request.get(BASE + path);
    // Some SPA hosts return index.html for unknown paths.
    record(`Ancien CV absent : ${path}`, old.status() === 404 ||
      (old.ok() && old.headers()['content-type']?.includes('text/html')));
  }
  await ctx.close();
}

await browser.close();
const ok = results.filter(r => r.pass).length;
console.log(`\n${ok}/${results.length} tests réussis`);
process.exitCode = ok === results.length ? 0 : 1;

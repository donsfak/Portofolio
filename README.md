# Soro Falibeta — Portfolio

[![CI](https://github.com/donsfak/Portofolio/actions/workflows/ci.yml/badge.svg)](https://github.com/donsfak/Portofolio/actions/workflows/ci.yml)

Personal portfolio website built with React, TypeScript, and Tailwind CSS. Features bilingual support (EN/FR), dark/light mode, animated stats, GitHub contribution graph, and a project showcase.

## Live Demo

[falibeta-soro-portofolio.vercel.app](https://falibeta-soro-portofolio.vercel.app/) — deployed on Vercel

## Tech Stack

| Layer | Tools |
|---|---|
| Framework | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Build | Vite 8 (Node 22.13+ LTS or 24+, see `.nvmrc`) |
| i18n | i18next (EN / FR) |
| Animations | Framer Motion (modal), CSS animations |
| Icons | Lucide React |
| GitHub stats | react-github-calendar |

## Features

- **"Annotated report" design** — one typeface (Archivo), ink on paper, measured results highlighted; see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- **Light / dark mode** — follows the system setting, choice persisted in localStorage
- **Bilingual (EN / FR)** — full translation via i18next
- **Active nav highlighting** — IntersectionObserver tracks current section
- **Projects** — featured case study, filters with empty state, screenshot modal
- **GitHub activity** — live contribution calendar + stats, themed light/dark
- **Contact form** — accessible error state (`aria-invalid`, `aria-describedby`, focus + live summary), EmailJS or mailto fallback
- **Responsive & accessible** — mobile menu, skip link, visible keyboard focus, reduced motion respected

## Getting Started

```bash
# Node 22.13+ LTS or 24+ required (nvm users: `nvm use`). npm scripts that need it (dev, build,
# preview, cv, test:resilience) re-run themselves with nvm's Node 22 if the shell's node is older.
nvm use

# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── App.tsx                  # Global state (theme, scroll, routing) + page layout
├── index.css                # Global styles & utility classes
├── i18n.ts                  # i18next setup (translations bundled)
├── main.tsx                 # React entry point
├── data/
│   └── portfolio.ts         # All content: projects, experience, skills, contact (FR + EN)
├── sections/                # One component per page section
│   ├── Navbar.tsx  Hero.tsx  About.tsx  Experience.tsx
│   ├── KeyFigures.tsx  Projects.tsx  Method.tsx  Skills.tsx
│   └── Contact.tsx  Footer.tsx
├── components/
│   ├── CaseStudyDataTour.tsx # Data Tour 2026 case study page
│   ├── Certifications.tsx   # Certificates list
│   ├── GithubStats.tsx      # GitHub calendar + stats
│   └── ProjectModal.tsx     # Screenshot gallery modal
├── lib/                     # useLocalized hook
└── locales/
    ├── en/translation.json  # English UI strings
    └── fr/translation.json  # French UI strings
public/
└── assets/                  # Images, PDF resume, certificates
```

## Adding a Project

In `src/data/portfolio.ts`, add an entry to the `PROJECTS` array (experiences go in `EXPERIENCES`):

```ts
{
  title: { fr: "Mon projet", en: "My Project" },
  description: { fr: "Description courte...", en: "Short description..." },
  image: "assets/my-project.png",
  screenshots: ["assets/my-project.png"],
  technologies: ["React", "TypeScript"],
  category: "web", // "web" | "mobile" | "dataScience"
  github: "https://github.com/donsfak/my-project",
  demo: "details",
}
```

Drop the image into `public/assets/` and it will appear in the Projects section.

## Customisation

- **Colors & styles** — design tokens live in the `@theme` block of `src/index.css` (Tailwind v4: no `tailwind.config.js`). See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the token list and component states
- **Translations** — edit `src/locales/en/translation.json` and `fr/translation.json`
- **Skills** — update the `SKILL_CATEGORIES` array in `src/data/portfolio.ts` (the stats row counts them automatically)
- **Resume** — edit `cv/cv-fr.html` and `cv/cv-en.html` and update each
  `cv-date`. Keep all content in h1, h2, h3 and p elements, with inline emphasis
  and visible URLs. Run `npm run cv` with Chromium installed to generate the
  Portfolio PDFs in `public/assets`. The single-column ATS PDFs and editable DOCX files
  are written only to `~/Documents/Portfolio/CV-ATS/`. Keep tailored copies elsewhere
  because the generator replaces its four outputs on each run.
  Check the Word layout in a compatible editor. PDF builds enforce one A4 page.
  The site selects the language in `src/lib/useCv.ts`.
  Run `python3 tests/cv.py` with Node 22, Chromium and Poppler installed to check the committed CVs and compare two isolated builds.

## GitHub activity

The page displays a dated snapshot of public statistics from `src/data/github-snapshot.json`.
When the calendar approaches the viewport, the browser checks `/api/github-stats` unless it has a recent local copy.
Vercel caches successful responses for 30 minutes and retries fallback responses after one minute.
Each warm function instance also shares one in-flight refresh and keeps the last successful
response. After a failure it waits 60 seconds before retrying. Cold instances start with the
checked-in snapshot. This protects the upstream quota per instance, without tracking visitor IPs.
The endpoint reads only public data for donsfak, with a four-second timeout and no access token.
Stars cover up to 100 recently pushed repositories. Commit search can fall back independently.
The contribution calendar uses its own provider.

Plain Vite serves the checked-in snapshot. To refresh it, save a successful response from the deployed
endpoint after verifying its timestamp, public repository names and counts. Run `npm run test:unit`.

## Contact form (EmailJS)

Without configuration the form falls back to **mailto**: it opens the visitor's email app with
a pre-filled draft, and the message only arrives if they send it from there (the page says so).
To receive messages directly in your inbox:

1. Create a free account on [emailjs.com](https://www.emailjs.com/), add an **Email service**
   (e.g. Gmail) and an **Email template** whose content uses these variables:
   `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}` (set *Reply-To* to `{{from_email}}`).
2. In Vercel → Project → Settings → Environment Variables, add for **Production** (and Preview):

   | Name | Where to copy the value from |
   |---|---|
   | `VITE_EMAILJS_SERVICE_ID` | Email Services → your service → *Service ID* (e.g. `service_a1b2c3d`) |
   | `VITE_EMAILJS_TEMPLATE_ID` | Email Templates → your template → Settings → *Template ID* (e.g. `template_x9y8z7w`) |
   | `VITE_EMAILJS_PUBLIC_KEY` | Account → API keys → the value under *Public Key* (e.g. `AbCdEf123GhIjK456`) |

   Paste the real values, not these examples or the field labels.

3. **Redeploy**: `VITE_*` variables are inlined at build time, so a new build is required.
4. Check: the submit button reads "Envoyer le message" (not "Ouvrir ma messagerie").
   In EmailJS → Account → Security, restrict the key to your domain.

The browser rejects concurrent submissions and stores only a retry timestamp in local storage.
The initial cooldown is 10 seconds, extended to 30 seconds after success or 60 seconds on HTTP 429.
When writes are blocked the current tab keeps the deadline in memory. If the browser denies access
to the storage object entirely, the SDK cannot initialize and the form offers the mailto fallback.
These are duplicate-send safeguards. Provider-side abuse controls and account quotas remain necessary.
The Vercel firewall does not govern direct browser calls to EmailJS.

For local development, put the same three lines in a `.env.local` file (git-ignored).

**Build guard.** `vite build` checks these variables (`scripts/emailjs-env.mjs`, unit-tested in
`tests/emailjs-env.test.mjs`): none set is fine (mailto fallback), but a partial setup or a value
that is clearly not an EmailJS id (spaces, quotes, `…`, a copied label such as `Public Key` or
`YOUR_SERVICE_ID`) **fails the deploy** with a message naming the variable to fix — instead of
shipping a form that errors in production.

## Contributing & CI

Every change goes through a pull request; GitHub Actions runs lint, typecheck, the design-token guard,
`npm audit`, the build and the Playwright resilience suite. CodeQL, Gitleaks and dependency review run separately. Workflow and review checklist: [CONTRIBUTING.md](CONTRIBUTING.md).

```bash
npm run check   # same gates as CI, minus the browser suite
```

## License

© 2025–2026 Soro Falibeta. All rights reserved.

This public portfolio is available for review under a [proprietary license (FR / EN)](./LICENSE).
You may inspect the code, share the portfolio link and circulate the résumé for recruitment.
For other uses, [request written permission](https://falibeta-soro-portofolio.vercel.app/#contact).

Previously granted rights, including MIT permissions for earlier versions, remain in effect.
Third-party materials retain their own terms, including [Archivo](public/fonts/Archivo-LICENSE.txt)
and the [Lucide brand icons](public/lucide-brand-icons-LICENSE.txt).

## Resilience tests

`tests/resilience.mjs` runs browser checks against the production build: third-party
APIs down, GitHub rate-limit, slow 3G, corrupted localStorage, XSS payloads in the form and
URL hash, interaction stress + memory, mobile overflow and basic accessibility.

```bash
npx playwright-core install chromium   # once
npm run build && npm run preview -- --port 4173
npm run test:resilience                # in another terminal
```

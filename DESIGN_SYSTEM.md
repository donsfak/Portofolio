# Design System

**Direction.** A data portfolio with an editorial layout. Condensed typography sets
the hierarchy. The yellow frame, headings and accents connect the grayscale portrait
to the results grid. The dotted signal is decorative and hidden from assistive
technology. Only the comparison chart represents model scores.

All tokens live in **`src/index.css`**. Raw values sit in `:root` (light) and `.dark`;
`@theme inline` maps them to Tailwind utilities, so `bg-paper`, `text-ink`, `border-rule`…
switch with the theme on their own — no `dark:` twins in components.

> If you are about to type `#`, `rgba(` or `text-[NNpx]` in a component, you need a token.
> `npm run lint:tokens` (also in CI) rejects those values.

---

## 1. Tokens

### Colour

| Token | Light | Dark | Utility | Use for |
|---|---|---|---|---|
| `--paper` | `#f5f6f8` | `#0f1522` | `bg-paper` | Page background |
| `--paper-raised` | `#ffffff` | `#161e2e` | `bg-paper-raised` | Panels: project cards, form |
| `--ink` | `#121a2b` | `#e7ebf2` | `text-ink`, `bg-ink` | Text, primary button, heading rules |
| `--slate` | `#4a5468` | `#b3bccb` | `text-slate` | Body copy, secondary text |
| `--mute` | `#636c7e` | `#8a94a8` | `text-mute` | Dates, captions, `dt` labels |
| `--rule` | `#d5dae3` | `#283249` | `border-rule` | Hairlines, panel borders (default border colour) |
| `--marker` | `#ffd84d` | `#e8c547` | `bg-marker` | Brand accents and measured results |
| `--marker-ink` | `#121a2b` | `#121a2b` | `text-marker-ink` | Text on the marker, both themes |
| `--focus` | `#2f5bd3` | `#7d9cf5` | `outline-focus` | Keyboard focus ring, input focus |
| `--danger` | `#b42318` | `#ff8a7a` | `text-danger`, `border-danger` | Form errors |
| `--danger-soft` | `#fdecea` | `#3a1d1d` | `bg-danger-soft` | Error summary / send-failure banner |
| `--success` | `#146c43` | `#5fd49a` | `text-success`, `bg-success` | Availability dot, "message sent" |
| `--band` | `#121a2b` | `#070b14` | `bg-band` | Ink band (key figures, footer) — dark in **both** themes |
| `--tile` / `--tile-ink` | `#242938` / `#ffffff` | same | `bg-tile`, `text-tile-ink` | Skill logo tile — matches skillicons.dev so monograms sit in the same grid |
| `--band-ink` / `--band-mute` / `--band-rule` | `#f5f6f8` / `#a9b2c3` / `#2b3650` | `#f5f6f8` / `#9aa3b5` / `#222b40` | `text-band-ink`… | Text and rules on the ink band |

`--mute` (light) is `#636c7e`, not lighter: `#6b7487` measured 4.34:1 on paper, below AA.

There is no brand gradient and no per-section accent colour. Colour carries meaning
(marker = emphasis, red = error, green = available) and nothing else.

**Contrast is enforced, not assumed.** `npm run lint:contrast` (`scripts/check-contrast.mjs`)
reads the tokens from `src/index.css` and checks every text/background pair the UI uses, in
both themes, against WCAG AA (4.5:1 text, 3:1 large text and UI). It runs in CI.

### Typography

One family, **Archivo** (Google Fonts, variable width 62–125), used at different widths:

| Role | Class / utility | Size | Width | Weight |
|---|---|---|---|---|
| Name in hero | `.display` | `clamp(2.75rem, 14vw, 7.5rem) / min(9vw, 6.5rem) from md`, leading 0.84 | 72 % | 800 |
| Key figure | `.figure` (+ `.figure-sup` for ordinals) | `clamp(2.75rem, 6vw, 4.5rem)` | 75 % | 800 |
| Section heading | `.section-heading` (marker dot) | `text-4xl` → `md:text-6xl` | 78 % | 800 |
| Card / entry title | `text-xl`–`text-3xl font-bold tracking-tight` | — | 100 % | 700 |
| Long-form paragraph | `text-body` | 17 px / 1.65 | 100 % | 400 |
| UI text | `text-sm` | 14 px | 100 % | 400–600 |
| Tags, footnotes | `text-2xs` | 12 px | 100 % | 400 |

Rules: sentence case for headings except the contact label, no single word accented inside a
headline, line length capped with `max-w-[34ch]`–`max-w-[68ch]`.

### Layout

- **Grid** — `max-w-6xl`, 12 columns from `md`. Left-aligned throughout.
- **Section** — `.section-container` (`py-12 md:py-16`) + `.section-head` (heading left, optional action right).
- **Panels** group individual projects, timeline entries, approach steps, skills and certificates.
  Use the same rounded corners, fine rule and raised surface across themes.
- **Timeline** uses a vertical line and a node for each role. Dates occupy the first column from lg.
- **Results** use a yellow award card, two supporting metrics and an ink comparison chart.
  PR-AUC uses a 0–1 scale. Relative mode divides each score by the chance baseline and scales
  the bars to the leading model. Both modes show exact values and support keyboard activation.
- **Contact** uses the marker band with local light tokens in both themes.
- **Page order** — hero, key figures, projects, about, approach, experience, skills,
  certifications, GitHub, contact.

### CSS layers

Component classes (`.btn-*`, `.panel`, `.tag`, `.form-*`, `.section-heading`…) live in
`@layer components`. Utilities in markup therefore override them (`panel border-2 border-ink`,
`btn-primary !py-2`). Never add a component class outside that layer: an unlayered class beats
every utility and silently cancels overrides — this happened once and hid the featured
project's border.

### Motion

The hero enters once. Moving the pointer over the portrait shifts the decorative
signal. Cards lift on hover and the chart changes scale on request.
Reduced motion keeps the signal static and removes entrance and hover movement.

---

## 2. Components

| Component | Class | States | Notes |
|---|---|---|---|
| Primary button | `.btn-primary` | default · hover · focus-visible · disabled | Ink fill. One per view. |
| Secondary button | `.btn-secondary` | default · hover · focus-visible · disabled | Ink outline. |
| Text action | `.action-link` | default · hover · focus-visible | Underlined; for card / row actions. |
| Icon button | `.icon-btn` | default · hover · focus-visible | Needs `aria-label`. |
| Filter chip | `.filter-btn` | `aria-pressed="true|false"` | Style is driven by `aria-pressed`. |
| Panel | `.panel` | — | Raised surface + rule border. |
| Tag | `.tag` | — | Neutral chip, no colour coding. |
| Measured result | `.marked` | — | Only on numbers that come from a real evaluation (project metric line). |
| Key figures grid | `KeyFigures` + `.figure` | — | 4 results; each must be traceable to a source on the site. |
| Skill logo | `SkillIcon` (`src/lib/skillIcon.tsx`) | image · monogram fallback | skillicons.dev, else self-hosted SVG (`public/assets/icons`, paths from simple-icons, CC0), else a monogram on `bg-tile`. An image that fails to load falls back to its monogram. |
| Skills pipeline | `Skills` | — | Five stages (data → models → back end → deployment → interfaces) in numbered panels; numbered because it is a sequence. |
| Approach steps | `Method` | — | Numbered because it is a real sequence; each step names the project it was applied in. |
| Contact panel | `shadow-xl` | — | Soft shadow against the marker background. |
| Input / textarea | `.form-input`, `.form-textarea` | default · hover · focus · **invalid** · disabled | Invalid style is driven by `aria-invalid="true"`. |
| Field error | `.form-error` | — | `id` referenced by the field's `aria-describedby`. |

### Form error state (contact form)

| Moment | Behaviour |
|---|---|
| Submit with problems | Every invalid field gets `aria-invalid="true"` + a message linked by `aria-describedby`; focus moves to the first one; a summary ("2 champs à corriger avant l'envoi.") is announced through an `aria-live="polite"` region. Nothing is sent. |
| Leaving a field | Flags a malformed value (e.g. `awa@banque`). Leaving it **empty** does not — no scolding before the first submit. |
| Typing in a flagged field | Re-validated on every keystroke; the message disappears as soon as the value is valid and the summary count updates. |
| Send failure (EmailJS) | `role="alert"` banner naming the fallback: the email address to write to directly. |

Messages say what to do, not what went wrong in system terms: *"Cette adresse e-mail est
incomplète. Exemple : nom@entreprise.com"*. Covered by the resilience suite (checks 30–34).

### Do / don't

| ✅ Do | ❌ Don't |
|---|---|
| Mark only measured results (`0 faux positif sur 109 inconnus`) | Mark adjectives or titles for emphasis |
| Use a ruled list for anything that is a list | Wrap every item in its own card |
| Let `aria-invalid` / `aria-pressed` drive the visual state | Toggle a separate `.is-error` / `.active` class |
| Write labels and buttons in sentence case, saying what happens ("Envoyer le message") | All-caps eyebrow labels, "Submit", "→" in buttons |

---

## 3. Audit log

### 2026-12-18 — case study as a technical report

The Data Tour case study moved from stacked panels to a report layout: condensed title and
standfirst with a project sheet (`dl`), the ink key-figures band, a sticky numbered contents
rail that follows the reading position, numbered sections, decisions as "what we did / why"
pairs, numbered figures with captions, and a marker band to act (contact, CV).
Rule learned: the page scrolls inside its overlay, so the contents use buttons and an
IntersectionObserver rooted on the overlay — `#anchors` would change the route and close it.
Sub-components (`Section`, `Figure`) live at module level so they do not remount on state
changes. Covered by resilience checks 36–38.

### 2026-12-18 — review round 2

Photo badge removed; "junior" removed from all copy and metadata (title, description,
Open Graph, Twitter). Skills rebuilt as a pipeline with logos: 44 px tiles, monograms for
tools with no open logo (LightGBM, XGBoost, CatBoost, ArcFace, FAISS, Power BI, Tableau,
Riverpod). Two "logos" in `public/assets` turned out to be screenshots of search results
(`rive.png`, `tableau.png`) and were replaced or dropped.

### 2026-12-18 — impact pass

Feedback: "too plain for a selective market". Kept the system, used it with more conviction:
ink key-figures band, portrait on a marker block with the Data Tour badge, real PR curve as the
featured project visual, metric line per project, marker contact band, ink footer, CV button in
the nav, Data Tour certificate added. "Services" (freelance tone) replaced by **Approach**, five
steps drawn from the projects. Rigour: every figure cross-checked against its source (PR-AUC
is LightGBM's out-of-fold score, not the ensemble's; 1.3M is approximate), contrast guard
added (found and fixed `--mute` at 4.34:1), component classes moved to `@layer components`.

### 2026-12-18 — redesign (annotated report)

Replaced the purple/pink gradient, glassmorphism, particles, rotating roles, count-up stats,
digital clock and per-section icon badges with the system above. Token set rebuilt as semantic
light/dark pairs. Contact form gained the accessible error state. Removed `Stats`,
`DigitalClock` and `skillIcon` (skills are now text, so no third-party icon requests on the
skills section).

### 2026-12-18 — first audit (tokens)

Moved hardcoded hex/rgba/px values into `@theme` and added the `lint:tokens` CI guard.

### Backlog

1. **Project images** — several are app screenshots on busy backgrounds; a consistent crop
   (device frame or plain background) would make the grid calmer.
2. **Self-hosted font** — Archivo comes from Google Fonts; self-hosting would remove a
   third-party request and the CSP entry.

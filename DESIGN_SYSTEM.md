# Design System

The portfolio's visual language lives in one file: **`src/index.css`**.
Tailwind CSS 4 reads the `@theme` block there and turns every token into both a utility class
(`bg-surface-dark`, `text-2xs`, `shadow-glow`) and a CSS variable (`var(--color-brand)`).

> Rule of thumb: if you are about to type `#`, `rgba(` or `text-[NNpx]` in a component, you need a token.
> `npm run lint:tokens` (also in CI) rejects those values.

---

## 1. Tokens

### Colour

| Token | Value | Utility | Use for |
|---|---|---|---|
| `--color-brand` | purple-600 | `bg-brand`, `text-brand` | Primary actions, links, focus |
| `--color-brand-strong` | purple-700 | `bg-brand-strong` | Hover of primary |
| `--color-brand-soft` | purple-500 | `text-brand-soft` | Icons, tints (`/10`, `/20`) |
| `--color-brand-alt` | pink-500 | `bg-brand-alt` | Second stop of the brand gradient |
| `--color-brand-alt-strong` | pink-600 | — | Hover gradient |
| `--color-brand-accent` | blue-500 | `text-brand-accent` | Blue gradient, progress bar |
| `--color-surface` | gray-50 | `bg-surface` | Page background, light |
| `--color-surface-dark` | `#080810` | `bg-surface-dark` | Page background, dark |
| `--color-surface-raised` | `#0f1115` | `bg-surface-raised` | Always-dark panels (GitHub card) |

Brand tokens are **aliases** of the Tailwind palette, so `bg-purple-600` in a component and
`var(--color-brand)` in CSS are guaranteed to be the same colour.

Section accents (cyan, orange, green, yellow) stay on the raw Tailwind palette: each section owns
one accent, and the class maps in `Skills.tsx` / `Experience.tsx` are the place to change them.

### Gradients (plain CSS variables, `:root`)

| Variable | Stops | Used by |
|---|---|---|
| `--gradient-brand` | brand → brand-alt, 135° | `.btn-primary`, `.gradient-text`, `.stat-number`, `.scroll-top-btn` |
| `--gradient-brand-hover` | brand-strong → brand-alt-strong | `.btn-primary:hover` |
| `--gradient-brand-blue` | brand-accent → brand | `.gradient-text-blue` |

### Typography

Font: Inter, system fallback. Scale = Tailwind's default plus two off-scale sizes the UI needs:

| Token | Size | Utility | Use for |
|---|---|---|---|
| `--text-2xs` | 11 px / 16 px | `text-2xs` | Tags, badges, footnotes |
| `--text-body` | 15 px / 1.625 | `text-body` | Long-form paragraphs (About) |

### Elevation

| Token | Utility | Use for |
|---|---|---|
| `--shadow-glow-sm` | `shadow-glow-sm` | Small chrome (clock) |
| `--shadow-glow` | `shadow-glow` | Project card hover |
| `--shadow-glow-md` | — (CSS) | Service card hover |
| `--shadow-glow-lg` | — (CSS) | `.project-card:hover` |
| `--shadow-dot` | `shadow-dot shadow-<colour>/60` | Timeline dots — colour comes from the shadow-colour utility |

### Radius, spacing, motion

Tailwind defaults. Conventions in use:

- **Radius** — `rounded-full` pills/buttons · `rounded-2xl` cards · `rounded-xl` inputs and icon tiles · `rounded-lg` icon buttons.
- **Spacing** — sections use `.section-container` (`py-16 md:py-24`, `max-w-7xl`); cards `p-5`/`p-6`.
- **Motion** — `duration-300` for hover, `--ease-standard` for card lifts, 0.7 s for reveals.
  `prefers-reduced-motion` neutralises every animation globally.

---

## 2. Components

| Component | Class | Variants | States covered | Notes |
|---|---|---|---|---|
| Button | `.btn-primary` | — | default · hover (sheen, lift) · active · focus-visible · **disabled** | Gradient fill. Disabled state is built in. |
| Button | `.btn-secondary` | — | default · hover · active · focus-visible | Outline. No disabled state yet. |
| Filter chip | `.filter-btn` + `-active` / `-inactive` | 2 | default · hover · selected (`aria-pressed`) | Projects filter |
| Card | `.glass-card` | `.stat-card`, `.service-card` | default · hover | All built on `@utility glass-interactive` |
| Surface | `.glass` | — | — | `@utility glass-surface`; nav, panels |
| Input | `.form-input`, `.form-textarea` | — | default · focus · placeholder | **No invalid state** — see backlog |
| Label | `.form-label` | — | — | Always paired via `htmlFor` |
| Nav link | `.nav-link` | `.nav-link-active` | default · hover · active (underline) | |
| Section header | `.section-title-bar` + `.section-icon` | per-accent icon tint | — | |

### Button — usage

| ✅ Do | ❌ Don't |
|---|---|
| One `.btn-primary` per view (main CTA) | Two primary buttons side by side |
| `<button disabled>` and let the class handle it | Re-add `disabled:opacity-*` at the call site |
| `<a className="btn-primary">` for navigation | `<a><button/></a>` (invalid HTML, caught by the resilience tests) |

Accessibility: native `<button>`/`<a>`; focus ring comes from the global `:focus-visible` rule;
icon-only buttons need `aria-label` (checked by the resilience tests).

### Adding a token or component

1. Add the token to `@theme` in `src/index.css` (or a `@utility` for a reusable bundle of utilities).
2. Document it in the tables above.
3. `npm run check` must stay green.

---

## 3. Audit — 2026-12-18

**Scope:** `src/index.css`, 5 components, 11 sections · **Score before → after:** 58 → 86 / 100

### Token coverage

| Category | Before | After |
|---|---|---|
| Hardcoded hex in arbitrary classes | 5 (`#080810` ×4, `#0f1115`) | 0 outside `GithubStats` (GitHub's own palette, allow-listed) |
| Raw `rgb()/rgba()` | 21 (14 CSS, 7 TSX) | 1 (white sheen on `.btn-primary`, intentional) |
| Off-scale font sizes | 11 (`text-[11px]` ×9, `text-[15px]` ×2) | 0 → `text-2xs`, `text-body` |
| Arbitrary shadows | 4 | 0 → `shadow-glow*`, `shadow-dot` |
| Dead tokens | 3 (`--color-primary/secondary/accent`, never read) | 0 |
| Duplicated glass recipe | 5 copies | 1 (`@utility glass-surface` / `glass-interactive`) |

### Component completeness

| Component | States | Variants | A11y | Docs | Score |
|---|---|---|---|---|---|
| `.btn-primary` | ✅ incl. disabled | ✅ | ✅ | ✅ | 10/10 |
| `.btn-secondary` | ⚠️ no disabled | ✅ | ✅ | ✅ | 8/10 |
| Filter chip | ✅ | ✅ | ✅ `aria-pressed` added | ✅ | 10/10 |
| Glass cards | ✅ | ✅ | n/a | ✅ | 9/10 |
| Form input | ⚠️ no invalid/error | — | ✅ labels | ✅ | 6/10 |
| Navbar icon buttons | ⚠️ `hover:bg-white/10` invisible in light mode | — | ✅ | ⚠️ | 6/10 |

### Backlog (priority order)

1. **Form error state** — `.form-input` needs `aria-invalid` styling (`aria-[invalid=true]:border-red-500`) and an error message slot linked with `aria-describedby`.
2. **Navbar icon buttons** — hover is invisible on the light theme; use `hover:bg-gray-900/5 dark:hover:bg-white/10`.
3. **`.btn-secondary` disabled state** — mirror the primary one.
4. **Raw `white/[0.03]`–`white/[0.07]` opacities** on cards — fold into the `glass-*` utilities so cards share one surface recipe.
5. **Section accent maps** (`Skills`, `Experience`) — extract one shared `ACCENTS` map in `src/lib/` so accents stay in sync.

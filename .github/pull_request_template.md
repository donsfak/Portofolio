## Why
<!-- The problem this PR solves, in one or two sentences. Link the issue if any. -->

## What changed
<!-- Bullet list of the visible changes. Screenshots (light + dark) for any UI change. -->

## How it was verified
- [ ] `npm run check` passes (lint · typecheck · design tokens · contrast · build)
- [ ] `npm run test:resilience` passes against `npm run preview`
- [ ] Checked in light **and** dark mode, FR **and** EN
- [ ] Checked at 360 px wide (no horizontal scroll)

## Design system
- [ ] No new hardcoded colour, font size or shadow (tokens live in `src/index.css` → `@theme`)
- [ ] New token or component documented in `DESIGN_SYSTEM.md`

## Risk & rollback
<!-- What could break in production, and how to undo it (usually: revert this PR, Vercel redeploys). -->

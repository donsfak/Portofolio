# Contributing

`main` is what Vercel serves in production. Nothing lands there without a pull request that is green in CI.

## Workflow

```bash
git switch main && git pull --ff-only     # always start from the latest main
git switch -c feat/short-description      # one topic per branch
# … work …
npm run check                             # lint · typecheck · tokens · build
git push -u origin HEAD
gh pr create --fill                       # the PR template opens with the checklist
```

| Branch prefix | For |
|---|---|
| `feat/` | New section, project, feature |
| `fix/` | Bug fix |
| `chore/` | Tooling, deps, CI |
| `docs/` | README, case studies, design-system docs |

**Commits** follow [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `chore(deps):`, `docs:`, `refactor:`, `ci:`.

**Merge** with *Squash and merge* so `main` keeps one commit per PR, then delete the branch.
Vercel builds a preview URL for every PR — open it before merging.

## What CI checks

| Job | Command | Fails when |
|---|---|---|
| quality | `npm run lint` | ESLint error |
| quality | `npm run typecheck` | TypeScript error |
| quality | `npm run lint:tokens` | Hardcoded colour / font size / shadow in a component |
| quality | `npm run lint:contrast` | A design-token text/background pair drops below WCAG AA |
| audit (non-blocking, also weekly) | `npm audit --audit-level=high` | A high or critical advisory in dependencies — shows red but does not block the merge |
| quality | `npm run build` | Vite build fails |
| resilience | `npm run test:resilience` | Any of the Playwright checks fails (offline GitHub API, corrupted storage, XSS, form error state, a11y, 360 px layout, memory) |

### Security review

The DevSecOps workflow runs on pull requests, pushes to main, Monday at 05:23 UTC and manual dispatch.
CodeQL analyzes JavaScript/TypeScript and Actions workflows without running the build. Check the
Security tab for findings even if analysis completed successfully. Only CodeQL can upload security events.

Gitleaks checks the fetched Git history with full redaction. Run `gitleaks git --redact=100 --log-opts=--all .`
locally with Gitleaks 8.30.1. When upgrading, update the version and the release archive's SHA-256 together.
Never post a detected credential in an issue or PR. Revoke or rotate it immediately and follow the provider's
incident procedure before removing it from the repository.

Dependency review checks PR changes for newly introduced high or critical advisories.
The existing npm audit covers the full lockfile including optional dependencies. Dependabot checks
npm and Actions weekly. Security update PRs require review like any other change.
The repository's branch protection settings determine which checks are mandatory.

Run the resilience suite locally:

```bash
npm run build && npm run preview -- --port 4173 &
npm run test:resilience
```

## Code review checklist

Reviewers (and authors, before asking) go through this:

**Correctness** — does it work in FR *and* EN, light *and* dark, at 360 px and desktop? Any new text in both `src/locales/*/translation.json`?

**Design system** — uses tokens from `src/index.css` and existing classes (`.btn-primary`, `.glass-card`…) rather than one-off values? New patterns documented in `DESIGN_SYSTEM.md`?

**Accessibility** — real `<button>`/`<a>`, `aria-label` on icon-only controls, inputs linked to labels, keyboard reachable, focus visible?

**Security** — no secret in the client bundle (EmailJS keys are public by design; anything else is not), external links use `rel="noreferrer"`, nothing loosens the CSP in `index.html`?

**Performance** — images in WebP and sized, no new heavy dependency without a reason in the PR?

Leave comments as **blocking** (must fix), **suggestion** (worth doing), or **nit** (style), so the author knows what gates the merge.

## Repository settings (one-time, owner)

Protect `main` so these rules are enforced rather than remembered:

```bash
gh api -X PUT repos/donsfak/Portofolio/branches/main/protection \
  --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["Lint · Types · Tokens · Build", "Resilience tests (Playwright)"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0, "require_code_owner_reviews": false },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

(Approval count stays at 0 because GitHub does not let you approve your own PR; raise it when a second maintainer joins.)

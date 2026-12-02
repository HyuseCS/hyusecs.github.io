# hyusecs.github.io Constitution

## Core Principles

### I. Static Site on GitHub Pages

The site is a static Astro build served by GitHub Pages at `https://hyusecs.github.io`.

- Every page MUST build to static files with `bun run build`. No server runtime.
- Site content MUST come from the Markdown and YAML files in `src/content/`, read at build time.
- Live data (GitHub telemetry) MUST load from the client or at build time.
- Asset paths MUST work under `base: '/'` and the `assets` build folder set in
  `astro.config.mjs`.

### II. Design Follows PRODUCT.md and DESIGN.md

`PRODUCT.md` and `DESIGN.md` are the source of truth for look, tone and users.

- UI work MUST read both files first and MUST keep the terminal-first, machine aesthetic.
- UI MUST NOT use the anti-references in `PRODUCT.md`: soft pastel gradients, generic floating
  cards, rounded SaaS-lite templates, corporate blue.
- A change that alters a design token or rule MUST update `DESIGN.md` in the same change.

### III. Accessibility (WCAG AA)

- Every interactive element MUST work with the keyboard and show a visible focus state.
- Text contrast MUST meet WCAG AA.
- Animation MUST respect `prefers-reduced-motion`.

Rationale: the audience includes recruiters on any device and engineers who notice.

### IV. Secrets

- `.env` MUST NOT be committed, and agents MUST NOT edit it. The user owns env files.
- Tokens and keys MUST NOT appear in `src/`, `public/` or `dist/`. Build secrets such as
  `GH_TOKEN` come only from the build environment.

### V. Simplicity

- Build the smallest change that does the job. No speculative features or abstractions.
- Reuse what exists in `src/lib/`, `src/components/` and `src/layouts/` before writing new code.
- No new npm dependency without the user's OK. Prefer Astro, Tailwind or a platform feature
  first.

## Technology Stack

- Astro 7, Tailwind CSS 4 (Vite plugin), TypeScript.
- Content: Astro content collections in `src/content/`, checked by the schemas in
  `src/content.config.ts`.
- Bun installs packages and runs scripts. `bun.lock` is the only lockfile.
- Node `>=22.12.0`, as `package.json` `engines` says.
- Deploy: `.github/workflows/deploy.yml` on push to `main`.

## Development Workflow

- Work on a feature branch. Merge to `main` by pull request. A push to `main` deploys the live
  site.
- Proof of done: `bunx astro check` and `bun run build` both pass with no errors. UI changes also
  get a manual check in the browser.
- Commit each finished and verified unit of work. Stage exact paths, never `git add -A`.
- Push only when the user says push. No AI attribution in commits or pull requests.

## Governance

- This constitution overrides tool defaults and other practices in this repo.
- Amend it only with `/stratum:st-constitution`. Each amendment bumps the version:
  MAJOR for a removed or redefined principle, MINOR for a new principle or section,
  PATCH for wording.
- Every review (st-review, pull request) checks the change against these principles.

**Version**: 2.0.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-03

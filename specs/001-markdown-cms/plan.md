# Implementation Plan: Markdown content instead of the Firestore CMS

**Branch**: `markdown-cms` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-markdown-cms/spec.md`

**Plan decisions (2026-12-02)**: D1 = A (`bun test`, `tests/*.test.js`). D2 = A (number every skill, leads first, then today's visible order). D3 = A (content-updates.md values as written). These codes are not the handoff D1-D8.

## Summary

Move all site content from Firestore to Astro content collections in `src/content/`: Markdown files for projects, experience and education, and YAML files for skills and site settings. Strict zod schemas and a required-file loader make `bunx astro check` and `bun run build` fail on a bad file (research R1, R2). The components keep their markup and read the collections instead of Firestore. Then delete `/admin`, `src/lib/firebase/`, the Firebase packages and the Firebase lines in the deploy workflow. Last, apply the approved content updates as file edits.

## Technical Context

**Language/Version**: TypeScript 6 in Astro 7.4.14 components. Bun 1.4.5 runs scripts. Node `>=22.12.0`.

**Primary Dependencies**: Astro content layer (`astro:content`, `astro/loaders`), zod 4 through `astro/zod`, Tailwind CSS 4. Firebase 12 and firebase-tools are removed. No package is added.

**Storage**: files in `src/content/`. Firestore is no longer read. The Firebase project stays as it is (spec assumption, Q4).

**Testing**: `bun test` (built into Bun, D1) with `tests/*.test.js` and a temp-copy harness (research R6). Proof of done stays `bunx astro check` and `bun run build`.

**Target Platform**: static site on GitHub Pages, built by `.github/workflows/deploy.yml`.

**Project Type**: static website.

**Performance Goals**: none new. Builds stop calling Firestore.

**Constraints**: same markup and design (FR-007). No new npm dependency. Agents do not edit `.env`.

**Scale/Scope**: 9 projects, 5 experience entries, 1 education entry, 29 skills, 1 settings entry. 8 components change. 2 folders and 1 lib folder are deleted.

## Constitution Check

*Before Phase 0 and again after Phase 1.*

| Principle | Result |
|-----------|--------|
| I. Static site on GitHub Pages | Pass. Content loads at build time from files. No server runtime. |
| II. Design follows PRODUCT.md and DESIGN.md | Pass. Markup and classes stay (FR-007). `staggerClass=""` keeps today's card timing (R7). No design token changes, so `DESIGN.md` does not change. |
| III. Accessibility | Pass. No interactive element changes. |
| IV. Secrets and Firebase | Pass. After the change no Firebase config ships. The admin page and every write path are removed, so the rule "admin pages need Firebase Auth" has nothing to apply to. `.env` is not touched. |
| V. Simplicity | Pass. Two new small modules (`src/lib/order.ts`, the loader in `src/content.config.ts`). Packages are removed, none added. `src/lib/firebase/` is deleted instead of reused, per handoff D3. |
| Technology Stack | Follow-up. The stack line names "Firebase 12" and principle IV is about Firebase. Both are out of date after this change. Amend with `/stratum:st-constitution` after merge (handoff D7). This plan does not edit the constitution. |
| Workflow | Pass. Feature branch, PR to `main`, commit per verified unit, no push without the user. |

No violation needs a Complexity Tracking entry.

## Security notes

- S1. Sign-in and access rules: `/admin`, `LoginTerminal.astro` (GitHub sign-in) and every Firestore write are deleted (US3). After the deploy the only write path to the content is a git push to `main`. The constitution says changes reach `main` by pull request. This plan did not check whether GitHub branch protection enforces that.
- S2. Secrets: the six `PUBLIC_FIREBASE_*` lines leave `.github/workflows/deploy.yml`. `GH_TOKEN` stays (FR-011). The GitHub secrets themselves stay in the repo settings until the owner deletes them. `.env` is the owner's file: agents do not edit it, and the code no longer reads its Firebase keys. The US3 test proves no key name reaches `dist/` (research R10).
- S3. External service: Firestore stays online with its current security rules. Old deployed bundles that held the public client config disappear with the next deploy, but that config stays valid until the owner deletes the Firebase project (Q4). The rules, not the client, are the trust boundary until then.
- S4. Personal data: `site.yaml` holds the owner's email, phone and location. These are already on the live site. The old school email in the export is replaced by `cjlegaspi60@gmail.com` (US4). `firestore-export.json` stays untracked and tests do not read it (research R9).
- S5. Data model: strict schemas are the only guard on content. The negative tests (US2) prove each failure mode with a warm cache.
- S6. Telemetry keeps reading `GH_TOKEN` from the build environment (`Telemetry.astro:12`). This change does not touch that code.

## Project Structure

### Documentation (this feature)

```text
specs/001-markdown-cms/
├── plan.md              # this file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── contracts/
│   └── content-files.md # Phase 1: the files the owner edits
├── quickstart.md        # Phase 1: run and check guide
└── tasks.md             # tasks procedure
```

### Source Code (repository root)

```text
src/
├── content.config.ts         # new: 5 collections, strict schemas, required-file loader
├── content/                  # new
│   ├── projects/*.md
│   ├── experience/*.md
│   ├── education/*.md
│   ├── skills.yaml
│   └── site.yaml
├── lib/
│   ├── order.ts              # new: byOrder
│   └── firebase/             # deleted
├── components/
│   ├── Navbar.astro Hero.astro About.astro Projects.astro
│   ├── ProjectCard.astro Skills.astro Contact.astro Telemetry.astro   # read collections
│   └── admin/                # deleted
├── layouts/Layout.astro      # isAdmin removed
├── pages/admin/              # deleted
└── styles/global.css         # html.no-snap rules removed
tests/                        # new, bun test
├── helpers/temp-site.js
├── order.test.js
├── site-output.test.js
├── content-check.test.js
├── readme.test.js
└── no-database.test.js
.github/workflows/deploy.yml  # Firebase env and repository_dispatch removed
package.json, bun.lock        # firebase, firebase-tools removed
README.md                     # "Edit content" section
```

**Structure Decision**: single Astro project. Content in `src/content/`, tests in `tests/`.

## Approach by story

- US1 (P1): content files hold the export as it is (data-model "after User Story 1"). Schemas start with `z.object` and plain `file()`. Components switch to `getCollection` / `getEntry`, with no defaults and no try/catch, so missing data fails the build instead of showing fallback text. Hero takes primary skills in file order (FR-008).
- US2 (P1): the negative test comes first and fails against the lenient US1 config. Then `z.object` becomes `z.strictObject` and `file()` becomes `requiredFile()`. This split keeps FR-004 and FR-005 test-first. README gets "Edit content".
- US3 (P2): delete admin, Firebase lib, packages and workflow lines. Remove the `isAdmin` leftovers (R11).
- US4 (P3): change the expected values in the output test first (red), then edit content files and rename the `TECH_MAP` key `Sveltekit` to `SvelteKit` (F4).

## Complexity Tracking

None.

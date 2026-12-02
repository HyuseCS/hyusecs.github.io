# Implementation Plan: Markdown content instead of the Firestore CMS

**Branch**: `markdown-cms` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-markdown-cms/spec.md`

**Plan decisions (2026-12-02)**, cited as "plan D1" to "plan D3" in all feature docs:

- plan D1 = A: tests run with `bun test`, test files are `tests/*.test.js`.
- plan D2 = A: every skill gets a sort number, the five lead skills first, then today's visible order.
- plan D3 = A: the content-updates.md values marked "confirm" are used as written.

`firestore-export.json` stays tracked (owner's choice, commit 5042c97).

## Summary

Move all site content from Firestore to Astro content collections in `src/content/`: Markdown files for projects, experience and education, and YAML files for skills and site settings. Strict zod schemas and a required-file loader make `bunx astro check` and `bun run build` fail on a bad file (research R1, R2). The components keep their markup and read the collections instead of Firestore. Then delete `/admin`, `src/lib/firebase/`, the Firebase packages and the Firebase lines in the deploy workflow. Last, apply the approved content updates as file edits.

## Technical Context

**Language/Version**: TypeScript 6 in Astro 7.4.14 components. Bun 1.4.5 runs scripts. Node `>=22.12.0`.

**Primary Dependencies**: Astro content layer (`astro:content`, `astro/loaders`), zod 4 through `astro/zod`, Tailwind CSS 4. Firebase 12 and firebase-tools are removed. No package is added.

**Storage**: files in `src/content/`. Firestore is no longer read. The Firebase project stays as it is. The owner decides later whether to delete it (spec Assumptions).

**Testing**: `bun test` (built into Bun, plan D1) with `tests/*.test.js` and a temp-copy harness (research R6). Proof of done stays `bunx astro check` and `bun run build`.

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
| V. Simplicity | Pass. Two new small modules (`src/lib/order.ts`, the loader in `src/content.config.ts`). Packages are removed, none added. `src/lib/firebase/` is deleted instead of reused, because FR-010 removes the database client. |
| Technology Stack | Follow-up. The stack line names "Firebase 12", principle IV is about Firebase, and principle V still says to reuse `src/lib/firebase/`. All three are out of date after this change. Amend with `/stratum:st-constitution` after merge (spec Assumptions). This plan does not edit the constitution. |
| Workflow | Pass. Feature branch, PR to `main`, commit per verified unit, no push without the user. |

No violation needs a Complexity Tracking entry.

## Security notes

- S1. Sign-in and access rules: `/admin`, `LoginTerminal.astro` (GitHub sign-in) and every Firestore write are deleted (US3). After the deploy the only write path to the content is a git push to `main`. The constitution says changes reach `main` by pull request. This plan did not check whether GitHub branch protection enforces that.
- S2. Secrets: the six `PUBLIC_FIREBASE_*` lines leave `.github/workflows/deploy.yml`. `GH_TOKEN` stays (FR-011). The GitHub secrets themselves stay in the repo settings until the owner deletes them. `.env` is the owner's file: agents do not edit it, and the code no longer reads its Firebase keys. The US3 test proves no key name reaches `dist/` (research R10). Test builds get an env with no `PUBLIC_FIREBASE_*` and no `GH_TOKEN` (research R6), so they never use the owner's keys.
- S2b. Admin token: the admin deploy control (`src/components/admin/SystemDeployControl.astro:68,74,97`) kept a GitHub personal access token in browser `localStorage` under `GITHUB_PAT` and used it to call the repository dispatch API. After the deploy that removes `repository_dispatch`, the owner revokes that token on GitHub and clears `localStorage` for https://hyusecs.github.io in each browser that used `/admin` (quickstart.md §6).
- S3. External service: Firestore stays online with its current security rules. Old deployed bundles that held the public client config disappear with the next deploy, but that config stays valid until the owner deletes the Firebase project (a later owner decision). The rules, not the client, are the trust boundary until then.
- S4. Personal data: `site.yaml` holds the owner's email, phone and location. These are already on the live site. The old school email in the export is replaced by `cjlegaspi60@gmail.com` (US4). `firestore-export.json` is tracked (commit 5042c97, owner's choice). It holds the old school email, the phone, Firestore document ids and timestamps, all already public on the live site, and no secrets. Content tasks read it. Tests do not (research R9).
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

- US1 (P1): content files hold the export as it is (data-model "after User Story 1"). Schemas start with `z.object` and plain `file()`. Components switch to `getCollection` / `getEntry`, with no defaults and no try/catch, so missing data fails the build instead of showing fallback text. Hero takes primary skills in the Skills section order (FR-008, research R5).
- US2 (P1): the negative test comes first and fails against the lenient US1 config. Then `z.object` becomes `z.strictObject` and `file()` becomes `requiredFile()`. This split keeps FR-004 and FR-005 test-first. README gets "Edit content".
- US3 (P2): delete admin, Firebase lib, packages and workflow lines. Remove the `isAdmin` leftovers (R11), and the unused `isBuild` and `isGitHubActions` lines in `astro.config.mjs` (research R12).
- US4 (P3): change the expected values in the output test first (red), then edit content files and rename the `TECH_MAP` key `Sveltekit` to `SvelteKit` and delete the `Postgresql` key, so the map matches the new skill names.

## Rollback

- Rollback is a revert of the merge commit on `main`. The reverted site reads Firestore again, so it needs the `PUBLIC_FIREBASE_*` repo secrets and the Firebase project.
- Keep those secrets and the project until the owner has checked the new live site (quickstart.md §6).
- A revert also drops the US4 content updates: Firestore still holds the old content.

## Complexity Tracking

None.

## Drift at Close (2026-12-03)

- Hero order: built as group, then sort position, not file order (FR-008, research R5). Owner approval is open.
- `astro.config.mjs`: `isBuild` and `isGitHubActions` removed (research R12).
- `src/components/Hero.astro` `TECH_MAP`: the `Postgresql` key removed (plan US4, T029).

## Validate

Date: 2026-12-03. Verdict: BLOCKED

| Check | Verdict | Findings |
|-------|---------|----------|
| 1. Setup and dependencies | PASS | none. Bun 1.4.5, Node 24.14.1, astro 7.4.14, zod 4.6.7, TypeScript 6.0.3, @astrojs/check 0.9.9 are installed. `astro/loaders` exports `file` and `glob`. `astro/zod` has `strictObject`, `email`, `url`. `bun test`, `HTMLRewriter` and `Bun.spawn` exist. A keyless temp copy of today's tree: `astro check` exit 0 (3.8 s), `astro build` exit 1 (`auth/invalid-api-key`). |
| 2. Test coverage per requirement | FAIL | F1, F5, F6, F7 |
| 3. Breaking changes | CONCERN | F4 |
| 4. Security and privacy | CONCERN | F2, F3 |

Note: findings F1 to F7 were addressed in commit d9e2a1a.

F1. tasks.md:12, tasks.md:28 (T001), tasks.md:51 (T004), research.md:49 (R6). The "no `.env`" builds are not keyless. Bun loads the repo `.env` into `process.env` when it starts in the repo root, also with `NODE_ENV=test`. `Bun.spawn` passes that env to the child. Proof, with `bun -e` from the repo root (T001's own check command): a spawned child sees all 7 names `PUBLIC_FIREBASE_*` and `GH_TOKEN`. `bun test` itself was not run. Vite copies every `PUBLIC_*` key from `process.env` into `import.meta.env` (`node_modules/vite/dist/node/chunks/config.js:9417`), and `deploy.yml` gives the keys to the build only as process env, so a process-env key counts. Result: SC-002 and the "no database keys" part of US3 scenario 3 have no test that can fail. The T004 red run calls Firestore with the owner's keys, and every test build calls GitHub with the owner's `GH_TOKEN`. -> st-plan: in T001, `astro()` passes an explicit `env`: `process.env` without `PUBLIC_FIREBASE_*` and `GH_TOKEN`. Add a negative control: the T001 check asserts the child env has none of these names, and T004's red run expects `auth/invalid-api-key` in `out`.

F2. plan.md:54 (S4), research.md:67-68 (R9). Both say `firestore-export.json` stays untracked. Commit 5042c97 tracks it. It holds the old school email, phone, Firestore document ids and timestamps. The values are already on the live site and it has no secrets. Branch `markdown-cms` has no upstream yet, so a new commit that untracks it would still publish it through 5042c97. -> user decision. A: keep it tracked and fix the S4 and R9 wording (recommended: the data is already public, and T006-T009 read it). B: remove it from 5042c97 before the first push, keep a local copy for T006-T009, and fix S4 and R9 to say so.

F3. `src/components/admin/SystemDeployControl.astro:68,74,97`. The admin deploy control keeps a GitHub personal access token in browser `localStorage` (`GITHUB_PAT`) and calls the repository dispatch API with it. S1, S2 and quickstart.md §6 do not say to revoke that token after `repository_dispatch` is removed. -> st-plan: add to S2 and quickstart.md §6: the owner revokes the token on GitHub and clears `localStorage` on the old `/admin` origin.

F4. plan.md (no rollback note), quickstart.md:55. The plan moves the data source and has no rollback note. Rollback is to revert the merge, which needs the `PUBLIC_FIREBASE_*` repo secrets and the Firebase project. Quickstart §6 invites deleting the secrets and gives no wait condition. A revert also loses the US4 updates, because Firestore holds the old content. -> st-plan: add a rollback note to plan.md and tell the owner to keep the secrets until the live site is checked.

F5. tasks.md:155 (T029). No test can catch T029. `Svelte` already maps to `svelte`, so the US4 hero list in T025 is the same with or without the rename. -> st-plan: drop T029 (principle V) or accept it as not tested.

F6. tasks.md:51-57 (T004), tasks.md:144 (T025). No test checks body text for 4 projects (Jojo Mobile, Border-Tech, Library Management, Happsay), the 5 experience entries or the education entry. T025 checks only the first line of the 4 updated bodies. A wrong copy in T006 or T007 passes. research.md:68 says "a typo in either one fails the test", which is true only for the checked values. -> st-plan: T004 asserts the first and last line of each body and the bullet count of each experience entry.

F7. spec.md:107 (FR-007), spec.md:29 (US1 scenario 3). The only automatic markup check is "no `stagger-1`". The rest depends on the T031 browser gate. -> no change needed if T031 stays a merge gate. Recorded so the gate is not dropped.

# Research: Markdown content instead of the Firestore CMS

Date: 2026-12-02. Installed versions checked in `node_modules`: astro 7.4.14, zod 4.6.7 (through `astro/zod`), yaml 2 (through `@astrojs/internal-helpers/yaml`), Bun 1.4.5, Node 24.14.1.

Probes ran in a throwaway Astro project in the session scratchpad. It had its own `cacheDir` and a symlink to this repo's `node_modules`. No repo file changed. `node_modules/.astro` in the repo kept its old timestamps.

## Sources

- `spec.md`, `decisions.md` (G1-G4: the owner's answers on project order, Parasat links, dropped skills and the HRIS date), `content-updates.md`, `firestore-export.json`.
- Review notes from an earlier planning pass on the `file()` loader, the `TECH_MAP` key, plain-text bodies, `hasLiveUrl` and the compare baseline. Each one is checked against the source below.
- Plan decisions plan D1-D3 are defined in plan.md.
- `node_modules/astro/dist/content/loaders/file.js`, `content-layer.js`, `utils.js`, `runtime.js`, `data-store.js`, `dist/cli/check/index.js`, `dist/zod.js`.

## Decisions

### R1. Content collections, zod 4, strict schemas

- Decision: `src/content.config.ts` with `glob()` for `projects/`, `experience/`, `education/` (`*.md`) and `file()` for `skills.yaml` and `site.yaml`. `z` comes from `astro/zod` (zod 4). Every schema is `z.strictObject(...)`.
- Rationale: `astro check` runs `sync` first (`dist/cli/check/index.js:26-30`). A schema error throws `InvalidContentEntryDataError` (`dist/content/utils.js:113-136`). The probe proved that a missing field, a wrong type and an unknown field each make `bunx astro check` and `bunx astro build` exit 1. The message names the collection, the entry id (the file name) and the field, for example `projects → alpha ... Unrecognized key: "titel"`.
- Zod calls checked on the installed 4.6.7 with export values: `z.email()` accepts `christianjohn.legaspi@1.ustp.edu.ph` and `cjlegaspi60@gmail.com`. `z.url()` accepts `https://github.com/seodowa/Deezcord.git` and `https://talk.deezcord.online/` and rejects `not a url`. `z.string().regex(/^\d{4}-\d{2}$/)` accepts `2025-09` and rejects `Sep 2025`. `z.strictObject` rejects an unknown key.
- Alternatives: `z.object` lets an unknown field pass, which breaks FR-004.

### R2. A required-file loader replaces the plain `file()` loader (not a read module, as an earlier review suggested)

- Decision: wrap `file()` in a small loader in `src/content.config.ts`: clear the store, run `file()`, then throw when the store is empty or a named id is missing. `site` uses `requiredFile('src/content/site.yaml', 'site')`. `skills` uses `requiredFile('src/content/skills.yaml')`. Components read settings with `(await getEntry('site', 'site'))!.data`. No separate read module.
- Rationale: `file()` logs and returns on a missing file, a YAML error or a duplicate key (yaml 2 rejects duplicate keys). It returns before `store.clear()`, so the old entries stay. Astro saves the store in `cacheDir/data-store.json` between runs. Probe: with plain `file()` and a warm cache, a deleted `site.yaml` still built with the old email and exit 0. A read module that throws on a missing entry cannot see this. The wrapper made `astro check` and `astro build` each exit 1, with a warm cache, for: a missing file, a YAML error, a duplicate key, a renamed top-level key (`sitee:`) and a missing required field. Every case ran under both commands.
- Alternatives: a read module that throws on a missing entry (misses stale data and the renamed key at check time); a custom YAML parser (needs `yaml` as a direct dependency).
- Limit: in `astro dev` the file watcher calls the inner loader, so a broken YAML file keeps old data until restart. Check and build are not affected.

### R3. YAML quoting rules

- Decision: quote every string that YAML could read as another type or that has `: `, `[`, `]`, `"` or `#`. `date: "2026"` must be quoted.
- Rationale: probe: `date: 2026` parsed as a number and failed the schema (`Expected type "string", received "number"`). `startDate: 2025-09` parsed as a string, but quote it too for one rule. Titles such as `HRIS: HR and Payroll for Three Companies` and names such as `Linux [ Server: "Debian" ]` need quotes.

### R4. Long text is the file body, shown as plain text

- Decision: projects pass `entry.body?.trim()` to `ProjectCard` as `description`. `ProjectCard.astro:56` stays as it is (`whitespace-pre-line`). Education passes `entry.body?.trim()`. Experience splits `entry.body` into lines and strips `^[-•]\s*` (today `About.astro:67` strips only `•`). Experience files use `- ` lines.
- Rationale: `render()` would output HTML and change the card markup (FR-007). Probe: `entry.body` holds the raw body. Blank lines between paragraphs show as they do today, because Firestore text was also shown with `whitespace-pre-line`.
- Note: Markdown syntax in a body is not rendered. The README says so.

### R5. Sort rules

- Decision: `src/lib/order.ts` exports `byOrder(a, b)`: `order` ascending, a missing `order` counts as `Infinity` (last), ties by `id` with `localeCompare`. Projects and skills use it. Experience and education keep `startDate` descending, as `About.astro:55,60` does today.
- Rationale: FR-006. A pure module can be unit-tested without `astro:content`.
- Hero (FR-008, G3, changed at Close): primary skills from `getCollection('skills')`, sorted by group (languages, frameworks, tools), then `byOrder`. That is the Skills section order (`Hero.astro:36-42`). G3 asked for file order, so this changes that answer. The earlier plan said `getCollection` keeps insert order (`data-store.js:45-47`). Astro sorts entries by id when it writes the data store (`data-store-writer.js:14-15`), so `getCollection` does not keep file order. Moving lines in `skills.yaml` does not change the hero. `decisions.md` records no owner approval of this change. The owner was told at Close. Owner to confirm (`advisor.md`, decisions review of 2026-12-02T16:46:39Z).
- Ids: entry ids are file names (glob) and map keys (`skills.yaml`). Ids must not be all digits, because JavaScript puts integer-like object keys first.

### R6. Test harness (`bun test`, plan D1 = A)

- Decision: tests copy `src/`, `public/`, `astro.config.mjs`, `tsconfig.json` and `package.json` to a new temp folder, symlink `node_modules`, write `astro.test.config.mjs` (`import config from './astro.config.mjs'; export default { ...config, cacheDir: './.cache' };`) and run `bunx astro check|build --config astro.test.config.mjs` there, with the temp folder as `cwd`. The child gets an explicit `env`: `process.env` without every `PUBLIC_FIREBASE_*` key and without `GH_TOKEN`. With no keys in the env and no `.env` in the copy, a build there proves SC-002.
- Why the explicit env: Bun loads the repo `.env` into `process.env` when `bun test` or `bun -e` starts in the repo root, and `Bun.spawn` passes `process.env` to the child by default. The coordinator confirmed that a spawned child sees the six `PUBLIC_FIREBASE_*` names. Vite copies every `PUBLIC_*` key from `process.env` into `import.meta.env`, and CI gives the keys only as process env, so a process-env key counts. The child must also run with the temp folder as `cwd`, because a Bun child started in the repo root loads `.env` again.
- Negative controls: T004 checks that a child spawned with this env and `cwd` has no `PUBLIC_FIREBASE_*` or `GH_TOKEN` name. The T004 red run (before US1) must fail with `auth/invalid-api-key` in the output. If it fails another way, or passes, the harness leaks keys or is broken.
- Rationale: probe: the `--config` override works, and the cache went to the temp folder, not to the repo's `node_modules/.astro`. Each case has its own `cacheDir` and `dist/`, so cases do not share state and need no `[lock]`. A temp copy of the real tree (Tailwind plugin through the symlink) passed `bunx astro check` in 3 s.
- Before US1, the tree did not build without Firebase keys. This is true only before User Story 1. In the temp copy (no `.env`), `bunx astro build` failed in 1 s: `getAuth` in `src/lib/firebase/client.ts:17` throws at import, and the home components import that file at build time. The coordinator's validation run got the error text: `auth/invalid-api-key`. So the US1 output test is red before US1, and it turns green only when no home component imports `src/lib/firebase/`. US1 removed those imports, so from US1 on the tree builds with no keys. The admin pages import Firebase only in client `<script>` tags, which do not run at build. Real build time is not measured yet. The tests use a 180 s timeout (180000 ms) for build cases.
- Test files must be `.js`. Probe: a `.ts` file that imports `bun:test` made `bunx astro check` fail with `ts(2307) Cannot find module 'bun:test'`. A `.js` file passed (`allowJs` is on, `checkJs` is off).
- Bun has `HTMLRewriter` built in (`typeof HTMLRewriter === 'function'`), so tests can read `dist/index.html` with no new dependency. Text in the HTML is escaped (`&amp;`, `&#39;`), so tests decode those or compare escaped text.

### R7. `staggerClass` is dropped, cards keep no delay

- Decision: `Projects.astro` passes `staggerClass=""` to `ProjectCard`.
- Rationale: the export uses `stagger-6`, `stagger-8` and `stagger-9`. `src/styles/global.css:193-197` defines only `stagger-1` to `stagger-5`, and `DESIGN.md` does not name `stagger`, so cards have no delay today. The card default `stagger-1` would add 50 ms to every card (FR-007).

### R8. `hasLiveUrl` is dropped

- Decision: remove the `hasLiveUrl` prop from `ProjectCard.astro` and stop passing it in `Projects.astro`.
- Rationale: in the export every `hasLiveUrl: false` record also has `liveUrl: ""`. `ProjectCard` already hides a link that is not `http(s)`.

### R9. Expected values for the output test

- Decision: `tests/site-output.test.js` holds the expected values as literals: first from the export (US1), then from the export plus the approved updates in the G1 order (US4). It does not read `firestore-export.json` and does not compare with the live site.
- Rationale: `firestore-export.json` is tracked (commit 5042c97, owner's choice). It holds the old school email, the phone, Firestore document ids and timestamps. These are already public on the live site, and the file has no secrets. Content tasks T006-T009 read it. The test does not, so the literals are a second, separate copy of the content files: a typo in a checked value fails the test. T004 checks titles, dates, tags, links, the first and last line of every body, the bullet count of every experience entry and the education text.
- US1 order: the export `order` values as they are, ties by file name. So US1 shows Parasat, Radius, Deezcord, Jojo Mobile, Border-Tech, JRJC, Library Management, Happsay. The live site breaks ties by Firestore document id (Jojo before Deezcord). This passing state goes away in US4.
- US1 skill order also differs from the live site (Languages starts with C++) until US4 sets the numbers (plan D2). Nothing ships before US4: the PR merges after all stories.

### R10. What the built files must not contain (SC-005)

- Decision: the US3 test searches `dist/` for `firebase/`, `firestore`, `PUBLIC_FIREBASE`, `initializeApp`, `firebaseapp.com`, `identitytoolkit` and `AIza`. It does not search for the word `Firebase`.
- Rationale: the kept skill `Firebase` (tools group, export id `wpcP52HgjBlY7T2cl5UI`) is page text, not the database client.

### R11. Admin leftovers outside `src/components/admin/`

- Decision: remove `isAdmin` and its `no-snap` class from `src/layouts/Layout.astro:16,22`, and the `html.no-snap` rules from `src/styles/global.css:67-73`.
- Rationale: only `/admin` used them. With `/admin` gone they are dead code that this change creates. `DESIGN.md` does not name `no-snap`, so it does not change.

### R12. Packages

- Decision: `bun remove firebase firebase-tools`. It updates `package.json` and `bun.lock`. No package is added.
- Note: `specs/001-markdown-cms/export-firestore.mjs` imports `firebase` and cannot run after this. It already did its job.
- Drift (found at Close): `astro.config.mjs` also lost its unused `isBuild` and `isGitHubActions` lines and the blank line after them. The lines were unused. `@types/node`, which types `process`, came through `firebase` (`@firebase/firestore`, then `@grpc/grpc-js`) on `main`, and the lock has no `@types/node` entry now. The config no longer uses `process`.

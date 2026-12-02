# Research: Markdown content instead of the Firestore CMS

Date: 2026-12-02. Installed versions checked in `node_modules`: astro 7.4.14, zod 4.6.7 (through `astro/zod`), yaml 2 (through `@astrojs/internal-helpers/yaml`), Bun 1.4.5, Node 24.14.1.

Probes ran in a throwaway Astro project in the session scratchpad. It had its own `cacheDir` and a symlink to this repo's `node_modules`. No repo file changed. `node_modules/.astro` in the repo kept its old timestamps.

## Sources

- `spec.md`, `decisions.md` (G1-G4), `.stratum/handoff.md` (D1-D8), `content-updates.md`, `firestore-export.json`.
- Orchestrator findings F2, F4-F7 (checked against the source below).
- `node_modules/astro/dist/content/loaders/file.js`, `content-layer.js`, `utils.js`, `runtime.js`, `data-store.js`, `dist/cli/check/index.js`, `dist/zod.js`.

## Decisions

### R1. Content collections, zod 4, strict schemas

- Decision: `src/content.config.ts` with `glob()` for `projects/`, `experience/`, `education/` (`*.md`) and `file()` for `skills.yaml` and `site.yaml`. `z` comes from `astro/zod` (zod 4). Every schema is `z.strictObject(...)`.
- Rationale: `astro check` runs `sync` first (`dist/cli/check/index.js:26-30`). A schema error throws `InvalidContentEntryDataError` (`dist/content/utils.js:113-136`). The probe proved that a missing field, a wrong type and an unknown field each make `bunx astro check` and `bunx astro build` exit 1. The message names the collection, the entry id (the file name) and the field, for example `projects → alpha ... Unrecognized key: "titel"`.
- Zod calls checked on the installed 4.6.7 with export values: `z.email()` accepts `christianjohn.legaspi@1.ustp.edu.ph` and `cjlegaspi60@gmail.com`. `z.url()` accepts `https://github.com/seodowa/Deezcord.git` and `https://talk.deezcord.online/` and rejects `not a url`. `z.string().regex(/^\d{4}-\d{2}$/)` accepts `2025-09` and rejects `Sep 2025`. `z.strictObject` rejects an unknown key.
- Alternatives: `z.object` lets an unknown field pass, which breaks FR-004.

### R2. A required-file loader replaces the plain `file()` loader (changes F2)

- Decision: wrap `file()` in a small loader in `src/content.config.ts`: clear the store, run `file()`, then throw when the store is empty or a named id is missing. `site` uses `requiredFile('src/content/site.yaml', 'site')`. `skills` uses `requiredFile('src/content/skills.yaml')`. Components read settings with `(await getEntry('site', 'site'))!.data`. No separate read module.
- Rationale: `file()` logs and returns on a missing file, a YAML error or a duplicate key (yaml 2 rejects duplicate keys). It returns before `store.clear()`, so the old entries stay. Astro saves the store in `cacheDir/data-store.json` between runs. Probe: with plain `file()` and a warm cache, a deleted `site.yaml` still built with the old email and exit 0. A read module that throws on a missing entry cannot see this. The wrapper made `astro check` and `astro build` each exit 1, with a warm cache, for: a missing file, a YAML error, a duplicate key, a renamed top-level key (`sitee:`) and a missing required field. Every case ran under both commands.
- Alternatives: F2's read module (misses stale data and the renamed key at check time); a custom YAML parser (needs `yaml` as a direct dependency).
- Limit: in `astro dev` the file watcher calls the inner loader, so a broken YAML file keeps old data until restart. Check and build are not affected.

### R3. YAML quoting rules

- Decision: quote every string that YAML could read as another type or that has `: `, `[`, `]`, `"` or `#`. `date: "2026"` must be quoted.
- Rationale: probe: `date: 2026` parsed as a number and failed the schema (`Expected type "string", received "number"`). `startDate: 2025-09` parsed as a string, but quote it too for one rule. Titles such as `HRIS: HR and Payroll for Three Companies` and names such as `Linux [ Server: "Debian" ]` need quotes.

### R4. Long text is the file body, shown as plain text (F5)

- Decision: projects pass `entry.body?.trim()` to `ProjectCard` as `description`. `ProjectCard.astro:56` stays as it is (`whitespace-pre-line`). Education passes `entry.body?.trim()`. Experience splits `entry.body` into lines and strips `^[-•]\s*` (today `About.astro:67` strips only `•`). Experience files use `- ` lines.
- Rationale: `render()` would output HTML and change the card markup (FR-007). Probe: `entry.body` holds the raw body. Blank lines between paragraphs show as they do today, because Firestore text was also shown with `whitespace-pre-line`.
- Note: Markdown syntax in a body is not rendered. The README says so.

### R5. Sort rules

- Decision: `src/lib/order.ts` exports `byOrder(a, b)`: `order` ascending, a missing `order` counts as `Infinity` (last), ties by `id` with `localeCompare`. Projects and skills use it. Experience and education keep `startDate` descending, as `About.astro:55,60` does today.
- Rationale: FR-006. A pure module can be unit-tested without `astro:content`.
- Hero (FR-008, G3): primary skills from `getCollection('skills')` with no sort, so file order. `getCollection` returns `store.values()`, a `Map` in insert order (`data-store.js:45-47`), and the wrapper clears the store first, so moved lines take effect. `skills.yaml` is written group by group (languages, frameworks, tools) in sort order, so file order and sort order agree.
- Ids: entry ids are file names (glob) and map keys (`skills.yaml`). Ids must not be all digits, because JavaScript puts integer-like object keys first.

### R6. Test harness (`bun test`, plan decision D1 = A)

- Decision: tests copy `src/`, `public/`, `astro.config.mjs`, `tsconfig.json` and `package.json` to a new temp folder, symlink `node_modules`, write `astro.test.config.mjs` (`import config from './astro.config.mjs'; export default { ...config, cacheDir: './.cache' };`) and run `bunx astro check|build --config astro.test.config.mjs` there. The copy has no `.env`, so a build there proves SC-002.
- Rationale: probe: the `--config` override works, and the cache went to the temp folder, not to the repo's `node_modules/.astro`. Each case has its own `cacheDir` and `dist/`, so cases do not share state and need no `[lock]`. A temp copy of the real tree (Tailwind plugin through the symlink) passed `bunx astro check` in 3 s.
- Today's tree does not build without Firebase keys. In the temp copy (no `.env`), `bunx astro build` failed in 1 s: `getAuth` in `src/lib/firebase/client.ts:17` throws at import, and the home components import that file at build time. So the US1 output test is red before US1, and it turns green only when no home component imports `src/lib/firebase/`. The admin pages import Firebase only in client `<script>` tags, which do not run at build. Real build time is not measured yet. Use a 120 s timeout for build cases until it is.
- Test files must be `.js`. Probe: a `.ts` file that imports `bun:test` made `bunx astro check` fail with `ts(2307) Cannot find module 'bun:test'`. A `.js` file passed (`allowJs` is on, `checkJs` is off).
- Bun has `HTMLRewriter` built in (`typeof HTMLRewriter === 'function'`), so tests can read `dist/index.html` with no new dependency. Text in the HTML is escaped (`&amp;`, `&#39;`), so tests decode those or compare escaped text.

### R7. `staggerClass` is dropped, cards keep no delay

- Decision: `Projects.astro` passes `staggerClass=""` to `ProjectCard`.
- Rationale: the export uses `stagger-6`, `stagger-8` and `stagger-9`. `src/styles/global.css:193-197` defines only `stagger-1` to `stagger-5`, and `DESIGN.md` does not name `stagger`, so cards have no delay today. The card default `stagger-1` would add 50 ms to every card (FR-007).

### R8. `hasLiveUrl` is dropped (F6)

- Decision: remove the `hasLiveUrl` prop from `ProjectCard.astro` and stop passing it in `Projects.astro`.
- Rationale: in the export every `hasLiveUrl: false` record also has `liveUrl: ""`. `ProjectCard` already hides a link that is not `http(s)`.

### R9. Expected values for the output test (F7)

- Decision: `tests/site-output.test.js` holds the expected values as literals: first from the export (US1), then from the export plus the approved updates in the G1 order (US4). It does not read `firestore-export.json` and does not compare with the live site.
- Rationale: the export is untracked and holds an old school email. The literals are a second, separate copy of the content files, so a typo in either one fails the test.
- US1 order: the export `order` values as they are, ties by file name. So US1 shows Parasat, Radius, Deezcord, Jojo Mobile, Border-Tech, JRJC, Library Management, Happsay. The live site breaks ties by Firestore document id (Jojo before Deezcord). This passing state goes away in US4.

### R10. What the built files must not contain (SC-005)

- Decision: the US3 test searches `dist/` for `firebase/`, `firestore`, `PUBLIC_FIREBASE`, `initializeApp`, `firebaseapp.com`, `identitytoolkit` and `AIza`. It does not search for the word `Firebase`.
- Rationale: the kept skill `Firebase` (tools group, export id `wpcP52HgjBlY7T2cl5UI`) is page text, not the database client.

### R11. Admin leftovers outside `src/components/admin/`

- Decision: remove `isAdmin` and its `no-snap` class from `src/layouts/Layout.astro:16,22`, and the `html.no-snap` rules from `src/styles/global.css:67-73`.
- Rationale: only `/admin` used them. With `/admin` gone they are dead code that this change creates. `DESIGN.md` does not name `no-snap`, so it does not change.

### R12. Packages

- Decision: `bun remove firebase firebase-tools`. It updates `package.json` and `bun.lock`. No package is added.
- Note: `specs/001-markdown-cms/export-firestore.mjs` imports `firebase` and cannot run after this. It already did its job.

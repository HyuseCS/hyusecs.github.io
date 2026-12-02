---

description: "Task list for 001-markdown-cms"
---

# Tasks: Markdown content instead of the Firestore CMS

**Input**: `specs/001-markdown-cms/` (plan.md, spec.md, research.md, data-model.md, contracts/content-files.md, quickstart.md)

**Tests**: required. Each FR has a test task before the task that builds it. Runner: `bun test` (plan D1, defined in plan.md). Test files are `.js` (research R6). No task runs the full suite (`bun test` with no path).

**Harness**: tests that check or build use `tests/helpers/temp-site.js`. It copies the site to a new temp folder with no `.env`, its own `cacheDir` and its own `dist/`, and runs Astro there with an env that has no `PUBLIC_FIREBASE_*` and no `GH_TOKEN` (Bun loads the repo `.env` into `process.env`, so the env must be cleaned, research R6). So no test needs `[lock]`, and no test uses the owner's keys.

## Format: `- [ ] T### [P?] [Story] What. Owns: <files, [P] only>. Test: <cmd>.`

- **[P]**: no shared file in the phase and no other task's result. The task ends with `Owns:`.
- **[Story]**: US1-US4 from spec.md.
- **Security**: a task that touches sign-in, access, the data model, secrets, personal data or an external service names its note in plan.md (S1-S6).
- No task makes a new page, so no task has `[screen]`.
- A task that creates the first file in a new folder (`tests/`, `src/content/...`) is not `[P]`: a worker checks that every `Owns:` folder exists in the base commit.

---

## Phase 1: Setup

**Purpose**: test harness and the sort-rule test. Neither task is `[P]`: both create the first files in `tests/`.

- [X] T001 Create `tests/helpers/temp-site.js`. Export `makeTempSite()`: make a folder with `fs.mkdtempSync(path.join(os.tmpdir(), 'site-'))`; copy `src/`, `public/`, `astro.config.mjs`, `tsconfig.json`, `package.json` from the repo root (`path.resolve(import.meta.dir, '../..')`) into it with `fs.cpSync(..., { recursive: true })`; do not copy `.env`; symlink `node_modules` to the repo's `node_modules`; write `astro.test.config.mjs` with exactly `import config from './astro.config.mjs';` and `export default { ...config, cacheDir: './.cache' };`; return the folder path. Export `cleanEnv()`: a copy of `process.env` with every key that starts with `PUBLIC_FIREBASE_` and the key `GH_TOKEN` removed (Bun loads the repo `.env` into `process.env`, research R6). Export `astro(dir, args)`: run `bunx astro ...args --config astro.test.config.mjs` with `Bun.spawn` (cwd `dir`, `env: cleanEnv()`, stdout and stderr piped), return `{ code, out }` where `out` is stdout plus stderr. Never spawn with the repo root as cwd: a Bun child there loads `.env` again. No new dependency. Security: plan.md S2. Test: `bun -e "const m = await import('./tests/helpers/temp-site.js'); const bad = Object.keys(m.cleanEnv()).filter((k) => k.startsWith('PUBLIC_FIREBASE_') || k === 'GH_TOKEN'); const d = m.makeTempSite(); const r = await m.astro(d, ['check']); console.log({ bad, code: r.code }); process.exit(bad.length || r.code)"` (expect `bad: []` and `code: 0` on today's tree).
- [X] T002 Write `tests/order.test.js` for FR-006. Import `{ byOrder }` from `../src/lib/order.ts`. Sort `[{ id: 'b', data: {} }, { id: 'a', data: { order: 2 } }, { id: 'c', data: { order: 1 } }, { id: 'a2', data: {} }, { id: 'z', data: { order: 0 } }, { id: 'y', data: { order: 2 } }]` and expect ids `z, c, a, y, a2, b`: items with no `order` last and kept, ties by id. Fails now: the module does not exist. Test: `bun test ./tests/order.test.js`.

---

## Phase 2: Foundational

**Purpose**: the sort helper all list sections use. Blocks US1.

- [X] T003 Create `src/lib/order.ts` exporting `byOrder(a, b)` for `{ id: string; data: { order?: number } }`: `(a.data.order ?? Infinity) - (b.data.order ?? Infinity) || a.id.localeCompare(b.id)` (research R5). Test: `bun test ./tests/order.test.js`.

**Checkpoint**: `bun test ./tests/order.test.js` passes.

---

## Phase 3: User Story 1 - Visitors see the same site, read from files (P1) MVP

**Goal**: every section reads `src/content/`. Content is the export as it is (data-model "state after User Story 1").

**Independent Test**: `bun test ./tests/site-output.test.js` builds a temp copy with no `.env` and checks every section against the export.

### Test for User Story 1

- [X] T004 [US1] Write `tests/site-output.test.js` (FR-001, FR-002, FR-003, FR-006, FR-007, FR-008, SC-001, SC-002). First test, the key negative control: spawn `process.execPath -e "console.log(JSON.stringify(Object.keys(process.env)))"` with `Bun.spawn`, `cwd` a `makeTempSite()` folder and `env: cleanEnv()`, and expect no name that starts with `PUBLIC_FIREBASE_` and no `GH_TOKEN`. In `beforeAll` (timeout 180000 ms): `makeTempSite()`, `astro(dir, ['build'])`, expect `code` 0 (no `.env` and no keys in the env, so this proves SC-002), read `dist/index.html`. Read sections with Bun's built-in `HTMLRewriter` or string search, and decode `&amp;`, `&#39;`, `&quot;`. Expected values are literals from the export (research R9), not read from `firestore-export.json`:
  - Projects (`#projects h3`, in order): `Parasat Website`, `Radius by Parafiber Captive Portal System`, `Deezcord`, `Jojo Mobile System`, `Border-Tech`, `JRJC Car Rental Booking`, `Library Management & QR Scanner`, `Happsay`. Per card: the export `date` and `tags`; buttons: Parasat Live only, Radius Source only, Deezcord both, Jojo Source only, Border-Tech Source only, JRJC both, Library Source only, Happsay both. No project `<article>` has class `stagger-1` (research R7). Each card's description holds the first and the last line of that project's export `description` (all 8 export bodies are one line, so this is the whole line).
  - Experience (`#about`, in order, title then subtitle): Veent Apps Inc., Deezcord, JRJC Car Rental Booking System, Biboy Book Keeping Co., Happsay; text `5 ENTRIES`; each entry has exactly 2 bullets (as in the export), and its first and last bullet text match the export lines without the `• ` prefix; no bullet text starts with `•` or `- `. Education: the USTP title, `Dean's Lister`, `Ongoing - 3rd Year`, `1 ENTRIES`, and the full export education `description` after `QUERY:`. Ongoing project: `Jojo Mobile`, `ALPHA_BUILD`, `Developing an Administration Module for Jojo Potato Mobile App`.
  - Skills (`#skills`, per group in order): languages `C++, Java, Python, CSS, HTML, JavaScript, Kotlin, PHP, Svelte, TypeScript` with `[ 10 LOADED ]`; frameworks `Astro, Express.js, NextJS, React, Sveltekit, TailwindCSS, VueJS` with `[ 7 LOADED ]`; tools `Cloudflare, Drizzle ORM, Firebase, Git, Linux [ OS ], Linux [ Server: "Debian" ], MySQL, Node.js, Postgresql, Sentry, Supabase` with `[ 11 LOADED ]`. Each level matches the export.
  - Hero icons (`cdn.simpleicons.org/<icon>/` in `#hero`, in order): `python, svelte, typescript, nextdotjs, react, cloudflare, postgresql, supabase`.
  - Contact: `mailto:christianjohn.legaspi@1.ustp.edu.ph`, `+63 968 301 3514`, `Cagayan de Oro City, Philippines`. Resume links (navbar, hero, contact) point to `/LEGASPI_RESUME.pdf`. Telemetry: `Status: Online`, `Employed (Probationary)`, status dot class `bg-caution-yellow`.
  Fails now, and must fail this way: the build exits 1 and `out` contains `auth/invalid-api-key`, because the tree before US1 cannot build without keys (research R6; true only before User Story 1). Any other failure, or a pass, means the harness leaks keys or is broken: fix T001 first. Security: plan.md S2, S4. Test: `bun test ./tests/site-output.test.js`.

### Implementation for User Story 1

- [X] T005 [US1] Create `src/content.config.ts` with 5 collections. Import `defineCollection` from `astro:content`, `glob` and `file` from `astro/loaders`, `z` from `astro/zod`. Use `z.object` for now (US2 makes them strict). `projects`, `experience`, `education`: `glob({ pattern: '*.md', base: './src/content/<name>' })`. `skills`: `file('src/content/skills.yaml')`. `site`: `file('src/content/site.yaml')`. Schemas from data-model.md, verbatim: project `title` `z.string()`, `date` `z.string()`, `tags` `z.array(z.string())`, `order` `z.number().int().optional()`, `repoUrl` `z.url().optional()`, `liveUrl` `z.url().optional()`. Experience `title` `z.string()`, `subtitle` `z.string().optional()`, `dateDisplay` `z.string()`, `startDate` `z.string().regex(/^\d{4}-\d{2}$/)`. Education: experience fields plus `status` `z.string().optional()`, `rank` `z.string().optional()`. Skill `name` `z.string()`, `group` `z.enum(['languages', 'frameworks', 'tools'])`, `level` `z.enum(['primary', 'familiar'])`, `order` `z.number().int().optional()`. Site: `email` `z.email()`, `statusColor` `z.enum(['green', 'yellow', 'red'])`, and `phone`, `location`, `resumeUrl`, `statusMessage`, `statusState`, `ongoingProjectTitle`, `ongoingProjectStatus`, `ongoingProjectDesc` as required `z.string()`. Security: plan.md S5. Test: `bunx astro check`.
- [X] T006 [US1] Create the 8 project files from `specs/001-markdown-cms/firestore-export.json` (data-model "state after User Story 1" table): `src/content/projects/parasat.md`, `radius.md`, `deezcord.md`, `jojo-mobile.md`, `border-tech.md`, `jrjc.md`, `library-management.md`, `happsay.md`. Front matter: `title`, `date` (quoted), `tags`, `order` (export value), `repoUrl` and `liveUrl` only when not empty. Body: the export `description`, word for word. Drop `hasLiveUrl`, `staggerClass`, `className`, `type`, `id`. Quote per contracts/content-files.md §Quoting. Test: `bunx astro check`.
- [X] T007 [US1] Create `src/content/experience/veent.md`, `deezcord.md`, `jrjc.md`, `biboy.md`, `happsay.md` and `src/content/education/ustp.md` from the export (ids in data-model.md). Fields `title`, `subtitle`, `dateDisplay`, `startDate` (quoted, `"YYYY-MM"`); education adds `status`, `rank`. Body: export `description`; each `• ` line becomes a `- ` line, text otherwise word for word. Drop `createdAt`, `updatedAt`, `type`. Test: `bunx astro check`.
- [X] T008 [US1] Create `src/content/skills.yaml`: the 28 export skills with `category` `languages`, `frameworks` or `tools`, keyed as in data-model.md ("state after User Story 1"), with `name`, `group` (from `category`), `level`, and `order` only where the export has one. Write groups in the order languages, frameworks, tools, and each group in sort order (`order`, then key). Do not write the 22 skills in `frontend`, `backend`, `infra`, `libraries` (FR-009, G3). Single-quote `'Linux [ OS ]'` and `'Linux [ Server: "Debian" ]'`. Test: `bunx astro check`.
- [X] T009 [US1] Create `src/content/site.yaml` with one top-level key `site:` holding the 10 export `config` fields (not `updatedAt`), values word for word, `phone` quoted. Security: plan.md S4. Test: `bunx astro check`.
- [X] T010 [P] [US1] `src/components/Navbar.astro`: replace lines 2-5 with `import { getEntry } from 'astro:content';` and `const { resumeUrl } = (await getEntry('site', 'site'))!.data;`. Markup unchanged. Owns: `src/components/Navbar.astro`. Test: `bunx astro check`.
- [X] T011 [P] [US1] `src/components/Hero.astro`: remove the Firebase imports (lines 2-4) and the try/catch (lines 41-64). Read `resumeUrl` with `(await getEntry('site', 'site'))!.data`. Build `heroTech` from `await getCollection('skills')`, sorted by group then `byOrder` (FR-008, as built; research R5): keep `level === 'primary'` and names in `TECH_MAP`, map to icons, drop repeats with `new Set`, `slice(0, POSITIONS.length)`, then add positions and delays as today. Do not change `TECH_MAP` yet (US4 task T029 renames a key). Owns: `src/components/Hero.astro`. Test: `bunx astro check`.
- [X] T012 [P] [US1] `src/components/About.astro`: remove the Firebase imports, the `ongoingProject` default and the try/catch (lines 2-3, 20-65). `ongoingProject` = `{ title, status, desc }` from `site` `ongoingProjectTitle`, `ongoingProjectStatus`, `ongoingProjectDesc`. `experiences` and `educations` = `getCollection(...)` sorted by `b.data.startDate.localeCompare(a.data.startDate)` (newest first, as today). Bullet regex becomes `/^[-•]\s*/`, applied to `exp.body`. Template reads `exp.data.*` and `edu.data.*`; education description is `edu.body?.trim()`, still shown only when not empty. Markup unchanged. Owns: `src/components/About.astro`. Test: `bunx astro check`.
- [X] T013 [P] [US1] `src/components/Projects.astro`: remove the Firebase imports and try/catch (lines 3-32). `projects = (await getCollection('projects')).sort(byOrder)` with `byOrder` from `../lib/order`. Pass `title`, `date`, `tags`, `repoUrl`, `liveUrl` from `p.data`, `description={p.body?.trim()}` (plain text, research R4, no `render()`), `staggerClass=""` (research R7), the same `className`. Stop passing `hasLiveUrl`. In `src/components/ProjectCard.astro` remove the `hasLiveUrl` prop (lines 9, 22) and use `const showLive = isLink(liveUrl);` (research R8). Line 56 stays. Owns: `src/components/Projects.astro`, `src/components/ProjectCard.astro`. Test: `bunx astro check`.
- [X] T014 [P] [US1] `src/components/Skills.astro`: remove the Firebase imports and try/catch (lines 2-27). `allSkills = (await getCollection('skills')).sort(byOrder)`. Groups filter on `s.data.group === g.key`. Template reads `skill.data.name` and `skill.data.level`. Markup unchanged. Owns: `src/components/Skills.astro`. Test: `bunx astro check`.
- [X] T015 [P] [US1] `src/components/Contact.astro`: replace lines 2-5 with a `getEntry('site', 'site')` read of `resumeUrl`, `email`, `location`, `phone`. Owns: `src/components/Contact.astro`. Test: `bunx astro check`.
- [X] T016 [P] [US1] `src/components/Telemetry.astro`: replace lines 2-5 with a `getEntry('site', 'site')` read of `statusMessage`, `statusState`, `statusColor`. Do not change the `GH_TOKEN` code (FR-011, plan.md S6). Owns: `src/components/Telemetry.astro`. Test: `bunx astro check`.

**Checkpoint**: `bunx astro check` and `bun test ./tests/site-output.test.js` pass.

---

## Phase 4: User Story 2 - The owner edits content as a text file (P1)

**Goal**: a bad content file fails the check and the build. README tells the owner which file holds what.

**Independent Test**: `bun test ./tests/content-check.test.js` and `bun test ./tests/readme.test.js`.

### Tests for User Story 2

- [X] T017 [P] [US2] Write `tests/content-check.test.js` (FR-004, FR-005, SC-003, SC-004). Each case gets its own `makeTempSite()`, edits files in that copy only, and has timeout 180000 ms. Cases may run at the same time. "Warm" means: run `astro(dir, ['check'])` once and expect 0 before the edit. Expect `code !== 0` and the listed text in `out`:
  1. No edit: `check` exits 0 (negative control).
  2. `src/content/projects/radius.md` without the `title:` line: `radius`, `title`.
  3. `radius.md` with `order: "first"`: `order`.
  4. `radius.md` with an extra `titel: x` line: `titel`.
  5. `src/content/experience/veent.md` without `startDate:`: `startDate`.
  6. `src/content/education/ustp.md` with an extra `grade: x` line: `grade`.
  7. `src/content/skills.yaml`, the `level:` line of `typescript` removed: `typescript`, `level`.
  8. `skills.yaml`, `color: red` added under `typescript`: `color`.
  9. `src/content/site.yaml` without the `email:` line: `email`.
  10. Warm, then `site.yaml` gets an unclosed quote: `src/content/site.yaml`.
  11. Warm, then `site.yaml` deleted: `src/content/site.yaml`.
  12. Warm, then `site.yaml` deleted, run `build` instead of `check`: `src/content/site.yaml`.
  13. `site.yaml` top key renamed to `sitee:`: `"site"`.
  14. Warm, then the `typescript:` block appended a second time to `skills.yaml`: `src/content/skills.yaml`.
  15. Warm, then `skills.yaml` deleted: `src/content/skills.yaml`.
  16. SC-004: replace the body of `radius.md` with `Edited description 4242`, run `build`, expect 0 and `dist/index.html` contains `Edited description 4242`.
  Fails now: cases 4, 6, 8, 10, 11, 12, 13, 14, 15 pass with the lenient US1 config (research R2). Security: plan.md S5. Owns: `tests/content-check.test.js`. Test: `bun test ./tests/content-check.test.js`.
- [X] T018 [P] [US2] Write `tests/readme.test.js` (FR-013). Read `README.md`. Expect it to contain `## Edit content`, `src/content/projects/`, `src/content/experience/`, `src/content/education/`, `src/content/skills.yaml`, `src/content/site.yaml`, `bunx astro check` and `bun run build`, and not to contain `Astro Starter Kit`. Owns: `tests/readme.test.js`. Test: `bun test ./tests/readme.test.js`.

### Implementation for User Story 2

- [X] T019 [US2] After T017: `src/content.config.ts`: change every `z.object` to `z.strictObject`. Add `requiredFile(path, ...ids)`: `const inner = file(path)`; return `{ name: 'required-file', load: async (ctx) => { ctx.store.clear(); await inner.load(ctx); if (ctx.store.keys().length === 0) throw new Error(\`${path}: missing, unreadable or empty\`); for (const id of ids) if (!ctx.store.has(id)) throw new Error(\`${path}: top-level key "${id}" is missing\`); } }` (type `ctx` as `Parameters<typeof inner.load>[0]`). Use `requiredFile('src/content/skills.yaml')` and `requiredFile('src/content/site.yaml', 'site')`. Research R2. Security: plan.md S5. Owns: `src/content.config.ts`. Test: `bunx astro check && bun test ./tests/content-check.test.js`.
- [X] T020 [US2] After T018: replace all of `README.md` with a short project intro and an `## Edit content` section: a table of which file holds what (the 5 paths in contracts/content-files.md), "the body is shown as plain text", the quoting rule, and how to check: `bunx astro check`, then `bun run build`. Owns: `README.md`. Test: `bun test ./tests/readme.test.js`.

**Checkpoint**: both US2 tests pass. `bun test ./tests/site-output.test.js` still passes.

---

## Phase 5: User Story 3 - The admin page and the database link are gone (P2)

**Goal**: no `/admin`, no Firebase code, packages or workflow keys.

**Independent Test**: `bun test ./tests/no-database.test.js`.

### Test for User Story 3

- [X] T021 [US3] Write `tests/no-database.test.js` (FR-010, FR-011, SC-002, SC-005). Build test (timeout 180000 ms): `makeTempSite()`, `astro(dir, ['build'])` exits 0; `dist/admin` does not exist; `dist/404.html` exists; no file in `dist/` contains `firebase/`, `firestore`, `PUBLIC_FIREBASE`, `initializeApp`, `firebaseapp.com`, `identitytoolkit` or `AIza` (not the word `Firebase`, research R10). Source tests (name each so `-t` can pick it): `src/pages/admin`, `src/components/admin`, `src/lib/firebase` do not exist; no file under `src/` contains `from 'firebase` or `lib/firebase`; `package.json` dependencies have no `firebase` or `firebase-tools`; `bun.lock` has no line matching `/"firebase(-tools)?":/`; `src/layouts/Layout.astro` has no `isAdmin`; `src/styles/global.css` has no `no-snap`. Workflow test named `workflow`: `.github/workflows/deploy.yml` has no `PUBLIC_FIREBASE` and no `repository_dispatch`, and still has `GH_TOKEN: ${{ secrets.GH_TOKEN }}`, `cron: '0 0 * * *'`, `branches: [ main ]` and `workflow_dispatch`. Fails now. Security: plan.md S1, S2, S3. Test: `bun test ./tests/no-database.test.js`.

### Implementation for User Story 3

- [X] T022 [P] [US3] Delete `src/pages/admin/`, `src/components/admin/` and `src/lib/firebase/`. In `src/layouts/Layout.astro` remove line 16 (`isAdmin`) and the `${isAdmin ? 'no-snap' : ''}` part of line 22, keeping `class="scroll-smooth overflow-x-clip"`. In `src/styles/global.css` remove the `html.no-snap` rule block (lines 67-73). Research R11. Security: plan.md S1. Owns: `src/pages/admin/`, `src/components/admin/`, `src/lib/firebase/`, `src/layouts/Layout.astro`, `src/styles/global.css`. Test: `bunx astro check`.
- [X] T023 [P] [US3] `.github/workflows/deploy.yml`: remove the `repository_dispatch` trigger and its comment, and the six `PUBLIC_FIREBASE_*` env lines. Keep `push` to `main`, `schedule` cron, `workflow_dispatch`, `GH_TOKEN`. Security: plan.md S2. Owns: `.github/workflows/deploy.yml`. Test: `bun test ./tests/no-database.test.js -t workflow`.
- [X] T024 [US3] After T022: run `bun remove firebase firebase-tools` (changes `package.json` and `bun.lock`). Run it when no other test is running, because every temp copy links to `node_modules`. Security: plan.md S3. Drift (Close): this work also removed the unused `isBuild` and `isGitHubActions` lines from `astro.config.mjs` (research R12). Test: `bun test ./tests/no-database.test.js`.

**Checkpoint**: `bun test ./tests/no-database.test.js` passes. `bun test ./tests/site-output.test.js` still passes.

---

## Phase 6: User Story 4 - Pending content updates are applied (P3)

**Goal**: content files hold the approved updates (data-model "state after User Story 4").

**Independent Test**: `bun test ./tests/site-output.test.js` with the US4 expected values.

### Test for User Story 4

- [X] T025 [US4] Change the expected values in `tests/site-output.test.js` to the US4 state (FR-012, US4 scenarios 1-7):
  - Projects in order: `Radius by Parafiber Captive Portal System`, `HRIS: HR and Payroll for Three Companies`, `Parasat: Cable TV and Internet Provider Platform`, `JRJC Car Rental Admin`, `Deezcord`, `Jojo Mobile System`, `Border-Tech`, `Library Management & QR Scanner`, `Happsay`. HRIS: date `2026`, tags `SvelteKit, Prisma, PostgreSQL`, text `// private: no public link`, no buttons. Parasat: live `https://parasat.tv`, no Source button, date `August 2026 - Present`, tags `Astro, TailwindCSS, NestJS, PostgreSQL, Docker`. JRJC: Source `https://github.com/seodowa/JRJC`, Live `https://jrjc.vercel.app`, tags `Next.js, React, Supabase`. Deezcord: both buttons, tags `React, Node.js, Express, Socket.io`. Each of the four bodies holds the first and the last line of its description block in `content-updates.md` (HRIS ends with `Internal tool: no public link and no screenshots.`). The other 5 projects keep the US1 body checks.
  - Telemetry: `Available for part-time freelance work`, `Status: Online`, dot class `bg-binary-green`. Contact: `mailto:cjlegaspi60@gmail.com`.
  - Skills per data-model.md table, in order, `[ 10 LOADED ]`, `[ 7 LOADED ]`, `[ 12 LOADED ]`. `SvelteKit` and `PostgreSQL` spelled so; `PostgreSQL` appears once in `#skills`; no `Sveltekit` or `Postgresql`.
  - Hero icons: `typescript, python, svelte, astro, nextdotjs, react, postgresql, docker, cloudflare, supabase`.
  Fails now. Security: plan.md S4. Test: `bun test ./tests/site-output.test.js`.

### Implementation for User Story 4

- [X] T026 [P] [US4] Projects: create `src/content/projects/hris.md` and edit the others per data-model.md "state after User Story 4" and `content-updates.md` §1-§4 (G1, G2, G4, plan D3). Set `order` 1-9: radius 1, hris 2, parasat 3, jrjc 4, deezcord 5, jojo-mobile 6, border-tech 7, library-management 8, happsay 9. HRIS: `title: "HRIS: HR and Payroll for Three Companies"`, `date: "2026"`, no `repoUrl`, no `liveUrl`. Parasat: remove `repoUrl`. Owns: `src/content/projects/hris.md`, `src/content/projects/radius.md`, `src/content/projects/parasat.md`, `src/content/projects/jrjc.md`, `src/content/projects/deezcord.md`, `src/content/projects/jojo-mobile.md`, `src/content/projects/border-tech.md`, `src/content/projects/library-management.md`, `src/content/projects/happsay.md`. Test: `bunx astro check`.
- [X] T027 [P] [US4] `src/content/skills.yaml`: apply the data-model.md US4 table: rename `SvelteKit` and `PostgreSQL`, `astro` level `primary`, add `docker`, give every skill its `order`. Write the lines so each group is in that order (the hero sorts by group and sort position, not line order; research R5). Owns: `src/content/skills.yaml`. Test: `bunx astro check`.
- [X] T028 [P] [US4] `src/content/site.yaml`: `email: cjlegaspi60@gmail.com`, `statusMessage: Available for part-time freelance work`, `statusState: Online`, `statusColor: green`. Other fields unchanged. Security: plan.md S4. Owns: `src/content/site.yaml`. Test: `bunx astro check`.
- [X] T029 [P] [US4] `src/components/Hero.astro` line 17: rename the `TECH_MAP` key `'Sveltekit'` to `'SvelteKit'`, so the map matches the new skill name. Built as well: the `'Postgresql'` key was deleted, since no skill has that name now (drift at Close). Not covered by a test: `Svelte` (languages) already maps to `svelte` and comes before `SvelteKit` (frameworks) in the hero order, so the hero list is the same with or without this rename. Kept so SvelteKit still has its icon if the owner removes Svelte. Owns: `src/components/Hero.astro`. Test: `bunx astro check`.

**Checkpoint**: `bun test ./tests/site-output.test.js` passes with the US4 values.

---

## Phase 7: Polish

- [X] T030 Proof of done in the repo: `bunx astro check` (0 errors) and `bun run build` (exit 0). Then run every quickstart.md step except §5. Do not edit `.env`. Test: `bunx astro check && bun run build`.
- [ ] T031 Operator gate: the owner does the browser check in quickstart.md §5 before the PR merges to `main` (the merge deploys the live site). Record the result in the PR. Test: `bun run preview` (manual check at http://localhost:4321).

Follow-up, not a task here: amend the constitution's stack line, principle IV and principle V (its reuse rule for `src/lib/firebase/`) with `/stratum:st-constitution` after merge (spec Assumptions).

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1: none. T001, then T002 (both create the new `tests/` folder, so not `[P]`).
- Phase 2: T003 after T002.
- Phase 3 (US1): after Phase 1 and 2. T004 first (red). Then T005. Then T006-T009 one after another (they create the `src/content/` folders). Then T010-T016 run at the same time.
- Phase 4 (US2), Phase 6 (US4): after US1.
- Phase 5 (US3): after US1. Best run after US2 and US4, because T024 changes `node_modules`, which every temp-copy test links to.
- Phase 7: after all stories.

### User Story Dependencies

- US1: depends on Phase 2 only.
- US2 and US4 share no files (US2: `src/content.config.ts`, `README.md`, `tests/content-check.test.js`, `tests/readme.test.js`. US4: `tests/site-output.test.js`, `src/content/**`, `src/components/Hero.astro`). They run at the same time.
- US3 shares no files with US2 or US4. Only T024 needs a quiet `node_modules`.

### Within Each Story

- The test task comes first and must fail before the build tasks start.
- In US3, T024 comes after T022: the admin files import `firebase` until they are deleted.

## Parallel Examples

```text
US1 after T005-T009:
  T010 Navbar, T011 Hero, T012 About, T013 Projects+ProjectCard, T014 Skills,
  T015 Contact, T016 Telemetry
US2: T017 + T018 at the same time, then T019 and T020 (their tests need T017 and T018)
US4 after T025: T026 + T027 + T028 + T029
US2 and US4 together: no shared file
```

## Implementation Strategy

1. MVP: Phases 1-3. The site reads only files. Stop and check with `bun test ./tests/site-output.test.js`.
2. US2: strict check and README. Commit.
3. US4: content updates. Commit.
4. US3: delete admin and Firebase. Commit.
5. Polish, then open the PR, then the operator gate (T031) before the PR merges to `main`.

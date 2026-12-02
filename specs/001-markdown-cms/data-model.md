# Data Model: Markdown content instead of the Firestore CMS

All schemas live in `src/content.config.ts` and use `z.strictObject` from `astro/zod` (research R1). An unknown field fails. "Optional" means the key may be left out. The file formats the owner edits are in [contracts/content-files.md](contracts/content-files.md).

## Entities

### Project: `src/content/projects/<id>.md`

| Field | Rule | Used by |
|-------|------|---------|
| `title` | `z.string()`, required | card heading |
| `date` | `z.string()`, required (G4). Quote it: `"2026"` | card date |
| `tags` | `z.array(z.string())`, required, may be `[]` | tag list |
| `order` | `z.number().int().optional()` | sort (research R5) |
| `repoUrl` | `z.url().optional()` | Source Code button |
| `liveUrl` | `z.url().optional()` | Live Site button |
| body | plain text, may be empty | card description (R4) |

### Experience entry: `src/content/experience/<id>.md`

| Field | Rule |
|-------|------|
| `title` | `z.string()`, required |
| `subtitle` | `z.string().optional()` (`About.astro` hides it when missing) |
| `dateDisplay` | `z.string()`, required |
| `startDate` | `z.string().regex(/^\d{4}-\d{2}$/)`, required, sort key, newest first |
| body | one bullet per line, `- ` prefix |

### Education entry: `src/content/education/<id>.md`

Experience fields, plus:

| Field | Rule |
|-------|------|
| `status` | `z.string().optional()` |
| `rank` | `z.string().optional()` |
| body | plain text, shown after `QUERY:` |

### Skill: one entry per key in `src/content/skills.yaml`

The key is the id. Ids are unique (a duplicate key is a YAML error) and not all digits.

| Field | Rule |
|-------|------|
| `name` | `z.string()`, required |
| `group` | `z.enum(['languages', 'frameworks', 'tools'])`, required |
| `level` | `z.enum(['primary', 'familiar'])`, required |
| `order` | `z.number().int().optional()` |

### Site settings: the one key `site` in `src/content/site.yaml`

All fields are required `z.string()`, except where the table says otherwise.

| Field | Rule | Used by |
|-------|------|---------|
| `email` | `z.email()` | Contact |
| `phone` | string | Contact |
| `location` | string | Contact |
| `resumeUrl` | string | Navbar, Hero, Contact |
| `statusMessage` | string | Telemetry |
| `statusState` | string | Telemetry |
| `statusColor` | `z.enum(['green', 'yellow', 'red'])` | Telemetry (`Telemetry.astro:191-196`) |
| `ongoingProjectTitle` | string | About |
| `ongoingProjectStatus` | string | About |
| `ongoingProjectDesc` | string | About |

The loader fails `astro check` and `astro build` when a YAML file is missing, cannot be parsed, is empty, or (for `site.yaml`) has no `site` key (research R2).

## Field map from the export (CHK001)

| Export field | Becomes |
|--------------|---------|
| `id` (all) | dropped. The file name or YAML key is the new id. |
| `type` (projects collection) | dropped. The folder decides the type. |
| `title`, `date`, `tags`, `order`, `subtitle`, `dateDisplay`, `startDate`, `status`, `rank`, `name`, `level` | kept, same name |
| `description` (projects, experience, education) | file body. Experience `• ` lines become `- ` lines. |
| `repoUrl`, `liveUrl` | kept. An empty string is left out. |
| `hasLiveUrl` | dropped (research R8) |
| `staggerClass` | dropped (research R7) |
| `className` | dropped. `Projects.astro` passes its own class. |
| `createdAt`, `updatedAt` | dropped |
| skill `category` | `group` |
| config `updatedAt` | dropped |
| the other 10 config fields | kept in `site.yaml`, same names |

## Content: state after User Story 1 (export as it is)

Projects (file, export id, `order`). Shown order is `order`, then file name.

| File | Export id | order |
|------|-----------|-------|
| `parasat.md` | `2J8lVvPqS0TnGEyicnCs` | 0 |
| `radius.md` | `S8AOSxtf7cl40HPVxNaC` | 0 |
| `deezcord.md` | `JJktKX3qB7axkY9F44BP` | 1 |
| `jojo-mobile.md` | `1rGlAtuy7NH4J8cgsgbj` | 1 |
| `border-tech.md` | `mvpxavN6s3UsMWth4Drd` | 2 |
| `jrjc.md` | `uVhncAM71JKFCHwo9T22` | 2 |
| `library-management.md` | `O06lOQdzh3eJghAKnlh9` | 3 |
| `happsay.md` | `hgzPlFXkDvciX2PhkwvA` | 4 |

Experience (shown newest first): `veent.md` (`nuykZugt14lGCkrWPIp3`, 2026-06), `deezcord.md` (`gVNgcUp27xXdPiAXDcKG`, 2026-05), `jrjc.md` (`1sLpShffF31FWVfF42qC`, 2025-09), `biboy.md` (`xsDzXvQvFlD8nY3SZV9V`, 2025-05), `happsay.md` (`nV11C477xnTuvSqDbrcT`, 2025-01).

Education: `ustp.md` (`JQmdJUvW1aiAV8b9G2Sp`).

Skills: the 28 export skills with `category` `languages`, `frameworks` or `tools`, names, levels and `order` as in the export. The 22 skills in `frontend`, `backend`, `infra` and `libraries` are not written (G3). Keys:

- languages: `cpp`, `java`, `python` (order 0), `css`, `html`, `javascript`, `kotlin`, `php`, `svelte`, `typescript` (no order)
- frameworks (no order): `astro`, `expressjs`, `nextjs`, `react`, `sveltekit`, `tailwindcss`, `vuejs`
- tools (no order): `cloudflare`, `drizzle-orm`, `firebase`, `git`, `linux-os`, `linux-server-debian`, `mysql`, `nodejs`, `postgresql`, `sentry`, `supabase`

Write the file group by group in the order above.

Site: the export `config` values, without `updatedAt`.

## Content: state after User Story 4 (approved updates)

plan D2 = A and plan D3 = A (defined in plan.md) set the values below.

Projects, `order` 1 to 9 (G1): `radius` 1, `hris` 2 (new file), `parasat` 3, `jrjc` 4, `deezcord` 5, `jojo-mobile` 6, `border-tech` 7, `library-management` 8, `happsay` 9.

- `hris.md`: title, body and tags from `content-updates.md` §1. `date: "2026"` (G4). No `repoUrl`, no `liveUrl`.
- `parasat.md`: title and body from §2. `liveUrl: https://parasat.tv`. No `repoUrl` (G2). `date: August 2026 - Present`. `tags: [Astro, TailwindCSS, NestJS, PostgreSQL, Docker]` (plan D3).
- `jrjc.md`: title, body and tags from §3. `repoUrl: https://github.com/seodowa/JRJC`. `liveUrl: https://jrjc.vercel.app` (content-updates.md §3, no trailing slash). Date `Sep 2025`.
- `deezcord.md`: body and tags from §4. Repo and live links unchanged.

Site: `email: cjlegaspi60@gmail.com`, `statusMessage: Available for part-time freelance work`, `statusState: Online`, `statusColor: green`. Other fields unchanged.

Skills: `sveltekit` name becomes `SvelteKit`. `postgresql` name becomes `PostgreSQL`. `astro` level becomes `primary`. New key `docker`: `name: Docker`, `group: tools`, `level: primary`. Lead skills get the lowest `order` in their groups: `typescript` 1; `sveltekit` 1, `astro` 2; `postgresql` 1, `docker` 2. The export `order: 0` on `cpp`, `java` and `python` goes away. Every skill gets a number (plan D2): the leads first, then today's visible order (primary first, then A-Z by `localeCompare`, as `Skills.astro:17-22` sorts today).

| Group | Key: order (name, level) |
|-------|--------------------------|
| languages | `typescript` 1 (TypeScript, primary), `css` 2 (CSS, primary), `html` 3 (HTML, primary), `java` 4 (Java, primary), `python` 5 (Python, primary), `svelte` 6 (Svelte, primary), `cpp` 7 (C++, familiar), `javascript` 8 (JavaScript, familiar), `kotlin` 9 (Kotlin, familiar), `php` 10 (PHP, familiar) |
| frameworks | `sveltekit` 1 (SvelteKit, primary), `astro` 2 (Astro, primary), `expressjs` 3 (Express.js, primary), `nextjs` 4 (NextJS, primary), `react` 5 (React, primary), `tailwindcss` 6 (TailwindCSS, primary), `vuejs` 7 (VueJS, familiar) |
| tools | `postgresql` 1 (PostgreSQL, primary), `docker` 2 (Docker, primary), `cloudflare` 3 (Cloudflare, primary), `drizzle-orm` 4 (Drizzle ORM, primary), `firebase` 5 (Firebase, primary), `git` 6 (Git, primary), `linux-os` 7 (`Linux [ OS ]`, primary), `linux-server-debian` 8 (`Linux [ Server: "Debian" ]`, primary), `nodejs` 9 (Node.js, primary), `supabase` 10 (Supabase, primary), `mysql` 11 (MySQL, familiar), `sentry` 12 (Sentry, familiar) |

Hero icons after US4, in hero order (group, then sort position): typescript, python, svelte, astro, nextdotjs, react, postgresql, docker, cloudflare, supabase (10 icons).

Hero icons after US1 (hero order, `TECH_MAP` unchanged): python, svelte, typescript, nextdotjs, react, cloudflare, postgresql, supabase (8 icons).

Write each group's lines in sort order, and keep the groups in the order languages, frameworks, tools. The hero does not read line order (research R5), so moving lines does not change the hero.

# Contract: content files

The owner edits these files by hand. `bunx astro check` and `bun run build` enforce the rules. Field rules are in [data-model.md](../data-model.md).

## Layout

```text
src/content/
├── projects/<id>.md      one project per file
├── experience/<id>.md    one job per file
├── education/<id>.md     one school per file
├── skills.yaml           all skills, one key per skill
└── site.yaml             one key: site
```

`<id>` is the file name without `.md`. It breaks ties in sort order. Use lower-case words joined by hyphens.

## Project file

```markdown
---
title: "HRIS: HR and Payroll for Three Companies"
date: "2026"
tags: [SvelteKit, Prisma, PostgreSQL]
order: 2
repoUrl: https://github.com/owner/repo
liveUrl: https://example.com
---

First paragraph.

Second paragraph.
```

- Leave out `repoUrl` or `liveUrl` when there is no public link. With neither, the card shows `// private: no public link`.
- The body is shown as plain text. Line breaks are kept. Markdown syntax is not rendered.

## Experience file

```markdown
---
title: Full Stack Developer
subtitle: Veent Apps Inc.
dateDisplay: June - July 2026
startDate: "2026-06"
---

- First bullet.
- Second bullet.
```

## Education file

Experience fields plus optional `status` and `rank`. The body is one paragraph.

## skills.yaml

```yaml
typescript:
  name: TypeScript
  group: languages
  level: primary
  order: 1
```

`group`: `languages`, `frameworks` or `tools`. `level`: `primary` or `familiar`. The hero icon ring uses `primary` skills in the Skills section order: group, then `order`, then key. The line order in this file does not change the hero.

## site.yaml

```yaml
site:
  email: someone@example.com
  phone: "+63 900 000 0000"
  location: City, Country
  resumeUrl: /LEGASPI_RESUME.pdf
  statusMessage: Available for part-time freelance work
  statusState: Online
  statusColor: green
  ongoingProjectTitle: Project name
  ongoingProjectStatus: ALPHA_BUILD
  ongoingProjectDesc: One line.
```

`statusColor`: `green`, `yellow` or `red`.

## Failure behavior

| Mistake | `bunx astro check` | `bun run build` | Message names |
|---------|--------------------|-----------------|---------------|
| Required field missing, wrong type, unknown field (any file) | fails | fails | collection, file id, field |
| `skills.yaml` or `site.yaml` missing, bad YAML, duplicate key, empty | fails | fails | file path |
| `site.yaml` without the `site` key | fails | fails | file path and key |

## Quoting

Quote a value that YAML could read as a number or date (`"2026"`, `"2026-06"`), or that has `: `, `[`, `]`, `"` or `#`.

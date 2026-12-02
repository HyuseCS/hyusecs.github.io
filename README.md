# hyusecs.github.io

A static Astro portfolio, live at https://hyusecs.github.io. GitHub Actions builds and deploys it on each push to `main`.

## Edit content

All content is in files. Edit a file, then commit it.

| File | Holds |
|------|-------|
| `src/content/projects/*.md` | One project per file |
| `src/content/experience/*.md` | One job per file |
| `src/content/education/*.md` | One school per file |
| `src/content/skills.yaml` | All skills, one key per skill |
| `src/content/site.yaml` | Contact details, résumé link, status and ongoing project, under the `site` key |

Each `.md` file has fields between `---` lines at the top, then a body. The body is shown as plain text. Line breaks are kept. Markdown syntax is not rendered.

Quote a value that YAML could read as a number or date (`"2026"`, `"2026-06"`), or that has `: `, `[`, `]`, `"` or `#`.

The field rules are in `specs/001-markdown-cms/contracts/content-files.md`.

Check your edit before you commit:

```sh
bunx astro check
bun run build
```

Both must pass with no errors. An error names the file, and the field when there is one.

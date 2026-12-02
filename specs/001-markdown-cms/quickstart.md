# Quickstart: check the Markdown content move

Run from the repo root on branch `markdown-cms`. Do not edit `.env`. File rules: [contracts/content-files.md](contracts/content-files.md). Expected values: [data-model.md](data-model.md) ("state after User Story 4").

## 1. Prerequisites

- Bun 1.4 or later, Node `>=22.12.0`, `bun install` done.
- No Firebase key is needed. The test copies have no `.env`, and the harness removes `PUBLIC_FIREBASE_*` and `GH_TOKEN` from the env that Bun loads from the repo `.env` (research R6).

## 2. Proof of done

```sh
bunx astro check   # expect: 0 errors
bun run build      # expect: exit 0, dist/index.html and dist/404.html, no dist/admin
```

## 3. Tests (one file per command)

```sh
bun test ./tests/order.test.js          # sort: no order last, ties by id
bun test ./tests/site-output.test.js    # every section vs export + approved updates, built with no .env
bun test ./tests/content-check.test.js  # 14 broken-file cases fail, warm cache included; one edit shows in the page
bun test ./tests/readme.test.js         # README "Edit content" section
bun test ./tests/no-database.test.js    # no /admin, no Firebase in dist/, src/, package.json, bun.lock, workflow
```

Expected: all pass. Build cases take up to about a minute each.

## 4. One manual negative check (SC-003)

1. In `src/content/site.yaml`, delete the `email:` line.
2. `bunx astro check` must fail and name `site` and `email`.
3. Undo the edit with your editor. `bunx astro check` passes again.

## 5. Browser check

Operator gate: the owner does the browser check in quickstart.md §5 before the PR merges to `main` (the merge deploys the live site).

Run `bun run preview` and open http://localhost:4321. Keep https://hyusecs.github.io/ open in a second tab for the look.

1. Projects: order Radius, HRIS, Parasat, JRJC, Deezcord, Jojo Mobile, Border-Tech, Library Management, Happsay. HRIS shows `// private: no public link`. Parasat has only a Live Site button. Cards look as they do on the live site, and paragraph breaks in HRIS show.
2. Experience: 5 entries, newest first, bullets with `›` and no `-` or `•` text.
3. Skills: TypeScript leads Languages, SvelteKit then Astro lead Frameworks, PostgreSQL then Docker lead Tools.
4. Hero (window 1280 px or wider): 10 icons around the name.
5. Activity: status says `Available for part-time freelance work` with a green dot. Contact email is cjlegaspi60@gmail.com.
6. Keyboard: Tab through the navbar, project buttons and the contact form. Focus is visible.
7. Open http://localhost:4321/admin: the 404 page shows.

Record the result in the PR.

## 6. After merge

- The deploy workflow runs with no Firebase secrets. Check that the live site matches step 5.
- Revoke the GitHub personal access token that the old `/admin` deploy control kept in browser `localStorage` under `GITHUB_PAT`: delete it on GitHub (Settings, Developer settings, Personal access tokens). Then, in each browser that used `/admin`, clear site data for https://hyusecs.github.io (or run `localStorage.removeItem('GITHUB_PAT')` in its console).
- Follow-up: amend the constitution (stack line, principles IV and V) with `/stratum:st-constitution` (spec Assumptions).
- Keep the `PUBLIC_FIREBASE_*` repo secrets and the Firebase project until the live check above passes. A rollback (revert of the merge) needs them, and a revert also drops the US4 content updates (plan.md §Rollback). Only after the live check may the owner delete the secrets. Deleting the Firebase project is a later owner decision.

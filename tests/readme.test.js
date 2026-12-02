import { expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';

const readme = fs.readFileSync(path.resolve(import.meta.dir, '..', 'README.md'), 'utf8');

test.each([
  '## Edit content',
  'src/content/projects/',
  'src/content/experience/',
  'src/content/education/',
  'src/content/skills.yaml',
  'src/content/site.yaml',
  'bunx astro check',
  'bun run build',
])('FR-013: README contains %s', (text) => {
  expect(readme).toContain(text);
});

test('FR-013: README has no Astro Starter Kit template text', () => {
  expect(readme).not.toContain('Astro Starter Kit');
});

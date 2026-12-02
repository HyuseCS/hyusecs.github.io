import { expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { astro, makeTempSite } from './helpers/temp-site.js';

const TIMEOUT = 180000;
const RADIUS = 'src/content/projects/radius.md';
const VEENT = 'src/content/experience/veent.md';
const USTP = 'src/content/education/ustp.md';
const SKILLS = 'src/content/skills.yaml';
const SITE = 'src/content/site.yaml';
const TYPESCRIPT = 'typescript:\n  name: TypeScript\n  group: languages\n  level: primary\n';

function edit(dir, rel, from, to) {
  const file = path.join(dir, rel);
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes(from)) throw new Error(`${rel}: text not found: ${from}`);
  fs.writeFileSync(file, text.replace(from, to));
}

function setBody(dir, rel, body) {
  const file = path.join(dir, rel);
  const text = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, `${text.slice(0, text.indexOf('\n---\n') + 5)}\n${body}\n`);
}

async function warm(dir) {
  const { code } = await astro(dir, ['check']);
  expect(code).toBe(0);
}

async function rejects(dir, args, texts) {
  const { code, out } = await astro(dir, args);
  expect(code).not.toBe(0);
  for (const text of texts) expect(out).toContain(text);
}

test('case 1: no edit, check exits 0', async () => {
  const dir = makeTempSite();
  const { code } = await astro(dir, ['check']);
  expect(code).toBe(0);
}, TIMEOUT);

test('case 2: radius.md without title fails check and names radius and title', async () => {
  const dir = makeTempSite();
  edit(dir, RADIUS, 'title: Radius by Parafiber Captive Portal System\n', '');
  await rejects(dir, ['check'], ['radius', 'title']);
}, TIMEOUT);

test('case 3: radius.md with string order fails check and names order', async () => {
  const dir = makeTempSite();
  edit(dir, RADIUS, 'order: 1', 'order: "first"');
  await rejects(dir, ['check'], ['order']);
}, TIMEOUT);

test('case 4: radius.md with extra titel key fails check and names titel', async () => {
  const dir = makeTempSite();
  edit(dir, RADIUS, 'order: 1\n', 'order: 1\ntitel: x\n');
  await rejects(dir, ['check'], ['titel']);
}, TIMEOUT);

test('case 5: veent.md without startDate fails check and names startDate', async () => {
  const dir = makeTempSite();
  edit(dir, VEENT, 'startDate: "2026-06"\n', '');
  await rejects(dir, ['check'], ['startDate']);
}, TIMEOUT);

test('case 6: ustp.md with extra grade key fails check and names grade', async () => {
  const dir = makeTempSite();
  edit(dir, USTP, 'status: Ongoing - 3rd Year\n', 'status: Ongoing - 3rd Year\ngrade: x\n');
  await rejects(dir, ['check'], ['grade']);
}, TIMEOUT);

test('case 7: typescript without level fails check and names typescript and level', async () => {
  const dir = makeTempSite();
  edit(dir, SKILLS, TYPESCRIPT, TYPESCRIPT.replace('  level: primary\n', ''));
  await rejects(dir, ['check'], ['typescript', 'level']);
}, TIMEOUT);

test('case 8: typescript with extra color key fails check and names color', async () => {
  const dir = makeTempSite();
  edit(dir, SKILLS, TYPESCRIPT, `${TYPESCRIPT}  color: red\n`);
  await rejects(dir, ['check'], ['color']);
}, TIMEOUT);

test('case 9: site.yaml without email fails check and names email', async () => {
  const dir = makeTempSite();
  edit(dir, SITE, '  email: cjlegaspi60@gmail.com\n', '');
  await rejects(dir, ['check'], ['email']);
}, TIMEOUT);

test('case 10: warm cache, site.yaml with unclosed quote fails check and names site.yaml', async () => {
  const dir = makeTempSite();
  await warm(dir);
  edit(dir, SITE, '  phone: "+63 968 301 3514"', '  phone: "+63 968 301 3514');
  await rejects(dir, ['check'], [SITE]);
}, TIMEOUT);

test('case 11: warm cache, deleted site.yaml fails check and names site.yaml', async () => {
  const dir = makeTempSite();
  await warm(dir);
  fs.rmSync(path.join(dir, SITE));
  await rejects(dir, ['check'], [SITE]);
}, TIMEOUT);

test('case 12: warm cache, deleted site.yaml fails build and names site.yaml', async () => {
  const dir = makeTempSite();
  await warm(dir);
  fs.rmSync(path.join(dir, SITE));
  await rejects(dir, ['build'], [SITE]);
}, TIMEOUT);

test('case 13: site.yaml with top key renamed to sitee fails check and names "site"', async () => {
  const dir = makeTempSite();
  edit(dir, SITE, 'site:\n', 'sitee:\n');
  await rejects(dir, ['check'], ['"site"']);
}, TIMEOUT);

test('case 14: warm cache, duplicate typescript block fails check and names skills.yaml', async () => {
  const dir = makeTempSite();
  await warm(dir);
  fs.appendFileSync(path.join(dir, SKILLS), TYPESCRIPT);
  await rejects(dir, ['check'], [SKILLS]);
}, TIMEOUT);

test('case 15: warm cache, deleted skills.yaml fails check and names skills.yaml', async () => {
  const dir = makeTempSite();
  await warm(dir);
  fs.rmSync(path.join(dir, SKILLS));
  await rejects(dir, ['check'], [SKILLS]);
}, TIMEOUT);

test('case 16: edited radius.md body builds and reaches dist/index.html', async () => {
  const dir = makeTempSite();
  setBody(dir, RADIUS, 'Edited description 4242');
  const { code } = await astro(dir, ['build']);
  expect(code).toBe(0);
  expect(fs.readFileSync(path.join(dir, 'dist', 'index.html'), 'utf8')).toContain('Edited description 4242');
}, TIMEOUT);

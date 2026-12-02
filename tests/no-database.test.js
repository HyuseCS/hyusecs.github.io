import { expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { astro, makeTempSite } from './helpers/temp-site.js';

const TIMEOUT = 180000;
const root = path.resolve(import.meta.dir, '..');
const FORBIDDEN = ['firebase/', 'firestore', 'PUBLIC_FIREBASE', 'initializeApp', 'firebaseapp.com', 'identitytoolkit', 'AIza'];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function filesIn(dir) {
  return fs
    .readdirSync(dir, { recursive: true })
    .map((rel) => path.join(dir, rel))
    .filter((file) => fs.statSync(file).isFile());
}

test('build: exits 0 with no Firebase keys, no admin page and no Firebase code in dist', async () => {
  const dir = makeTempSite();
  const { code, out } = await astro(dir, ['build']);
  expect({ code, out }).toMatchObject({ code: 0 });
  const dist = path.join(dir, 'dist');
  expect(fs.existsSync(path.join(dist, 'admin'))).toBe(false);
  expect(fs.existsSync(path.join(dist, '404.html'))).toBe(true);
  const hits = filesIn(dist).flatMap((file) => {
    const text = fs.readFileSync(file, 'utf8');
    return FORBIDDEN.filter((word) => text.includes(word)).map((word) => `${path.relative(dist, file)}: ${word}`);
  });
  expect(hits).toEqual([]);
}, TIMEOUT);

test('src/pages/admin does not exist', () => {
  expect(fs.existsSync(path.join(root, 'src/pages/admin'))).toBe(false);
});

test('src/components/admin does not exist', () => {
  expect(fs.existsSync(path.join(root, 'src/components/admin'))).toBe(false);
});

test('src/lib/firebase does not exist', () => {
  expect(fs.existsSync(path.join(root, 'src/lib/firebase'))).toBe(false);
});

test('no src file imports firebase or lib/firebase', () => {
  const hits = filesIn(path.join(root, 'src')).filter((file) => {
    const text = fs.readFileSync(file, 'utf8');
    return ["from 'firebase", 'from "firebase', 'lib/firebase'].some((word) => text.includes(word));
  });
  expect(hits.map((file) => path.relative(root, file))).toEqual([]);
});

test('package.json has no firebase or firebase-tools dependency', () => {
  const pkg = JSON.parse(read('package.json'));
  const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  expect(names.filter((name) => name === 'firebase' || name === 'firebase-tools')).toEqual([]);
});

test('bun.lock has no firebase or firebase-tools line', () => {
  expect(read('bun.lock').split('\n').filter((line) => /"firebase(-tools)?":/.test(line))).toEqual([]);
});

test('Layout.astro has no isAdmin', () => {
  expect(read('src/layouts/Layout.astro')).not.toContain('isAdmin');
});

test('global.css has no no-snap rule', () => {
  expect(read('src/styles/global.css')).not.toContain('no-snap');
});

test('workflow', () => {
  const yml = read('.github/workflows/deploy.yml');
  expect(yml).not.toContain('PUBLIC_FIREBASE');
  expect(yml).not.toContain('repository_dispatch');
  expect(yml).toContain('GH_TOKEN: ${{ secrets.GH_TOKEN }}');
  expect(yml).toContain("cron: '0 0 * * *'");
  expect(yml).toContain('branches: [ main ]');
  expect(yml).toContain('workflow_dispatch');
});

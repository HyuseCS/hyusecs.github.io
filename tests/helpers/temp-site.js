import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dir, '../..');

export function makeTempSite() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  for (const name of ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json']) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'));
  fs.writeFileSync(
    path.join(dir, 'astro.test.config.mjs'),
    "import config from './astro.config.mjs';\nexport default { ...config, cacheDir: './.cache' };\n",
  );
  return dir;
}

export function cleanEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.startsWith('PUBLIC_FIREBASE_') || key === 'GH_TOKEN') delete env[key];
  }
  return env;
}

export async function astro(dir, args) {
  const proc = Bun.spawn(['bunx', 'astro', ...args, '--config', 'astro.test.config.mjs'], {
    cwd: dir,
    env: cleanEnv(),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { code, out: stdout + stderr };
}

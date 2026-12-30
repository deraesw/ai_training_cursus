import { copyFile, cp, mkdir, mkdtemp, readdir, rm, symlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function createFixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'ai-cursus-'));
  t.after(() => rm(root, { recursive: true, force: true }));

  const lessons = join(root, 'content', 'lessons');
  const output = join(root, 'dist');
  await mkdir(lessons, { recursive: true });
  await mkdir(output);
  return { root, lessons, output };
}

export async function copySite(root) {
  const site = join(root, 'site');
  const project = fileURLToPath(new URL('../', import.meta.url));
  await mkdir(site);
  await cp(join(project, 'assets'), join(site, 'assets'), { recursive: true });
  for (const name of await readdir(project)) {
    if (name.endsWith('.js') || name === 'package.json') {
      await copyFile(join(project, name), join(site, name));
    }
  }
  await symlink(join(project, 'node_modules'), join(site, 'node_modules'), 'junction');
}

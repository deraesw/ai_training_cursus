import { mkdir, mkdtemp, rm } from 'node:fs/promises';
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

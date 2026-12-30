import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createFixture } from './fixture.js';

test('a test can edit lessons and output in an isolated directory', async t => {
  const { lessons, output } = await createFixture(t);
  const lesson = join(lessons, 'example.md');
  const page = join(output, 'index.html');
  await writeFile(lesson, '---\ntitle: "Example"\n---\n\n## Key takeaway\n\nA fixture isolates file changes.\n');
  await writeFile(page, '<h1>Example</h1>');
  await writeFile(lesson, '---\ntitle: "Updated"\n---\n\n## Key takeaway\n\nEach test gets its own directory.\n');
  await writeFile(page, '<h1>Updated</h1>');
  assert.match(await readFile(lesson, 'utf8'), /title: "Updated"/);
  assert.equal(await readFile(page, 'utf8'), '<h1>Updated</h1>');
  await rm(lesson);
  await rm(page);
  assert.deepEqual(await readdir(lessons), []);
  assert.deepEqual(await readdir(output), []);
});

test('fixture cleanup removes both directories after a failed test', async t => {
  const sandbox = await mkdtemp(join(tmpdir(), 'ai-cursus-cleanup-'));
  t.after(() => rm(sandbox, { recursive: true, force: true }));
  const script = `
    import assert from 'node:assert/strict';
    import { writeFile } from 'node:fs/promises';
    import { join } from 'node:path';
    import { test } from 'node:test';
    import { createFixture } from '${new URL('./fixture.js', import.meta.url)}';

    test('intentional failure', async t => {
      const { lessons, output } = await createFixture(t);
      await writeFile(join(lessons, 'example.md'), '---\\ntitle: "Example"\\n---\\n\\n## Key takeaway\\n\\nCleanup runs after failure.\\n');
      await writeFile(join(output, 'index.html'), '<h1>Example</h1>');
      assert.fail('expected fixture failure');
    });
  `;
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', script], {
    encoding: 'utf8',
    env: { ...process.env, TMPDIR: sandbox, TEMP: sandbox, TMP: sandbox },
  });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stdout, /expected fixture failure/);
  assert.deepEqual(await readdir(sandbox), []);
});

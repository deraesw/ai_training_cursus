import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFixture } from './fixture.js';

test('2.6: standalone validation preserves absent and existing output for every exit status', async t => {
  const { root, lessons, output } = await createFixture(t);
  const site = join(root, 'site');
  const project = fileURLToPath(new URL('../', import.meta.url));
  await mkdir(site);
  for (const name of ['package.json', 'lessons.js', 'references.js', 'validate.js']) {
    await copyFile(join(project, name), join(site, name));
  }
  await symlink(join(project, 'node_modules'), join(site, 'node_modules'), 'junction');

  const lesson = join(lessons, 'example.md');
  const valid = '---\ntitle: "Example"\n---\n\n## Key takeaway\n\nA summary.\n';
  const cases = [
    { source: valid, exit: 0, summary: /warnings: 0, errors: 0/ },
    { source: valid + '\n```text\nUnclosed', exit: 0, summary: /warnings: 1, errors: 0/,
      issue: /example\.md:\d+: warning: suspected unclosed/ },
    { source: valid.replace('Key takeaway', 'Other'), exit: 1, summary: /warnings: 0, errors: 1/,
      issue: /example\.md:\d+: error: first body block must be ## Key takeaway/ },
  ];
  const files = new Map([
    ['index.html', Buffer.from('<h1>Existing output</h1>')],
    ['search.json', Buffer.from('[]\n')],
    ['lessons/example.html', Buffer.from('<p>Original</p>')],
  ]);
  await rm(output, { recursive: true });
  for (const existing of [false, true]) {
    if (existing) {
      await mkdir(join(output, 'lessons'), { recursive: true });
      for (const [name, bytes] of files) await writeFile(join(output, name), bytes);
    }
    for (const { source, exit, summary, issue } of cases) {
      await writeFile(lesson, source);
      const result = spawnSync('npm', ['--prefix', 'site', 'run', 'validate'], {
        cwd: root, encoding: 'utf8',
      });
      assert.equal(result.status, exit, result.stderr);
      assert.match(result.stdout, summary);
      if (issue) assert.match(result.stderr, issue);
      assert.equal(await readFile(lesson, 'utf8'), source);
      if (existing) {
        assert.deepEqual((await readdir(output, { recursive: true })).sort(),
          ['index.html', 'lessons', 'lessons/example.html', 'search.json']);
        for (const [name, bytes] of files) assert.deepEqual(await readFile(join(output, name)), bytes);
      } else {
        await assert.rejects(readdir(output), { code: 'ENOENT' });
      }
    }
  }
});

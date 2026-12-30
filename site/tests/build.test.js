import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { build } from '../build.js';
import { markdown } from '../lessons.js';
import { copySite, createFixture } from './fixture.js';

function lesson(title, topic, body) {
  return `---
title: "${title}"
topics: ["${topic}"]
---

## Key takeaway

${body}
`;
}

async function snapshot(output) {
  const files = await fs.readdir(output, { recursive: true, withFileTypes: true });
  const contents = {};
  for (const file of files.filter(entry => entry.isFile())) {
    const path = join(file.parentPath, file.name);
    contents[path] = await fs.readFile(path, 'utf8');
  }
  return contents;
}

test('4.1–4.2: CLI diagnostics match, warnings publish, errors preserve output and corrections build', async t => {
  const { root, lessons, output } = await createFixture(t);
  await copySite(root);
  const path = join(lessons, 'example.md');
  const run = command => spawnSync('npm', ['--prefix', 'site', 'run', command], {
    cwd: root, encoding: 'utf8',
  });
  const valid = lesson('Original', 'Theory', 'First version');
  for (const [source, status, issue] of [
    [valid + '\n```text\nUnclosed', 0, /warning: suspected unclosed/],
    [valid.replace('Key takeaway', 'Other'), 1, /error: first body block/],
    [valid.replace('Original', 'Corrected'), 0, null],
  ]) {
    await fs.writeFile(path, source);
    const before = await snapshot(output);
    const validation = run('validate');
    const generation = run('build');
    assert.equal(validation.status, status, validation.stderr);
    assert.equal(generation.status, status, generation.stderr);
    assert.equal(generation.stderr, validation.stderr);
    if (issue) assert.match(generation.stderr, issue);
    assert.equal(await fs.readFile(path, 'utf8'), source);
    if (status) {
      assert.deepEqual(await snapshot(output), before);
    } else {
      const files = await snapshot(output);
      const title = issue ? 'Original' : 'Corrected';
      assert.ok(files[join(output, 'index.html')].includes(title));
      assert.ok(files[join(output, 'lessons/example.html')].includes(title));
      assert.equal(JSON.parse(files[join(output, 'search.json')])[0].title, title);
    }
  }
});

test('4.1–4.2: rendering, staging, verification and publication failures preserve the complete site', async t => {
  const { root, lessons, output } = await createFixture(t);
  const path = join(lessons, 'example.md');
  await fs.writeFile(path, lesson('Original', 'Theory', 'First version'));
  await build(lessons, output);
  const before = await snapshot(output);
  await fs.writeFile(path, lesson('Updated', 'Practice', 'Second version'));
  const write = fs.writeFile;
  const rename = fs.rename;
  const fail = () => { throw new Error('Injected failure'); };

  const failures = [
    ['rendering', markdown.renderer, 'render', fail, /Injected failure/],
    ['staging', fs, 'writeFile', fail, /Injected failure/],
    ['missing page', fs, 'writeFile', (file, data) => {
      if (!file.endsWith('example.html')) return write(file, data);
    }, /ENOENT/],
    ['missing asset', fs, 'writeFile', (file, data) =>
      write(file, data.replace('</head>', '<link href="missing.css"></head>')), /missing.css/],
    ['broken fragment', fs, 'writeFile', (file, data) =>
      write(file, data.replace('href="#key-takeaway"', 'href="#missing"')), /#missing/],
    ['stale index', fs, 'writeFile', (file, data) =>
      write(file, file.endsWith('search.json') ? '[]' : data), /search.json differs/],
    ['publication', fs, 'rename', (from, to) => {
      if (to === output && from.includes('.dist-stage-')) fail();
      return rename(from, to);
    }, /Injected failure/],
  ];
  for (const [name, object, method, implementation, expected] of failures) {
    await t.test(name, async subtest => {
      subtest.mock.method(object, method, implementation);
      await assert.rejects(build(lessons, output), expected);
      assert.deepEqual(await snapshot(output), before);
      assert.deepEqual((await fs.readdir(root)).sort(), ['content', 'dist']);
    });
  }
  assert.equal(await build(lessons, output), true);
  assert.match(await fs.readFile(join(output, 'index.html'), 'utf8'), /Updated/);
});

test('4.2: a failed rollback identifies the retained backup and its recovery path', async t => {
  const { root, lessons, output } = await createFixture(t);
  await fs.writeFile(join(lessons, 'example.md'), lesson('Original', 'Theory', 'First version'));
  await build(lessons, output);
  const before = await snapshot(output);
  const backup = join(root, '.dist-backup-site');
  const rename = fs.rename;
  const mock = t.mock.method(fs, 'rename', (from, to) => {
    if (to === output) throw new Error('Rename denied');
    return rename(from, to);
  });
  await assert.rejects(build(lessons, output), error => {
    assert.match(error.message, /Publication failed: Rename denied\nRestoration failed: Rename denied/);
    assert.ok(error.message.includes(backup));
    assert.ok(error.message.includes(output));
    return true;
  });
  mock.mock.restore();
  await fs.rename(backup, output);
  assert.deepEqual(await snapshot(output), before);
});

test('4.2: recover an interruption between renames even when the next input is invalid', async t => {
  const { root, lessons, output } = await createFixture(t);
  const path = join(lessons, 'example.md');
  await fs.writeFile(path, lesson('Original', 'Theory', 'First version'));
  await build(lessons, output);
  const before = await snapshot(output);
  const backup = join(root, '.dist-backup-site');
  await fs.rename(output, backup);
  await fs.writeFile(path, 'Invalid');
  assert.equal(await build(lessons, output), false);
  assert.deepEqual(await snapshot(output), before);
  await assert.rejects(fs.stat(backup), { code: 'ENOENT' });
  await fs.writeFile(path, lesson('Corrected', 'Theory', 'Second version'));
  assert.equal(await build(lessons, output), true);
  assert.match(await fs.readFile(join(output, 'index.html'), 'utf8'), /Corrected/);
});

test('4.3: add, update and remove a lesson at a stable address', async t => {
  const { lessons, output } = await createFixture(t);
  await fs.writeFile(join(lessons, 'base.md'), lesson('Base', 'Common', 'Background'));
  const path = join(lessons, 'example.md');
  const address = '/lessons/example.html';
  const versions = [
    ['First title', 'First topic', 'First phrase'],
    ['Second title', 'Second topic', 'Second phrase'],
  ];
  for (const version of [...versions, null]) {
    if (version) await fs.writeFile(path, lesson(...version));
    else await fs.unlink(path);
    assert.equal(await build(lessons, output), true);
    const files = await snapshot(output);
    const program = files[join(output, 'index.html')];
    const base = files[join(output, 'lessons/base.html')];
    const page = files[join(output, address)];
    const index = JSON.parse(files[join(output, 'search.json')]);
    assert.equal(index.length, version ? 2 : 1);
    assert.equal(Boolean(page), Boolean(version));
    if (version) {
      const [title, topic, body] = version;
      assert.ok(program.includes(`href="lessons/example.html">${title}</a>`));
      assert.ok(program.includes(`<option value="${topic}">${topic}</option>`));
      assert.ok(base.includes(`href="example.html">${title}</a>`));
      assert.ok(page.includes(`<h1>${title}</h1>`));
      assert.ok(page.includes(topic));
      assert.ok(page.includes(body));
      assert.deepEqual(index[1], { address, title, topics: [topic], body: 'Key takeaway\n' + body });
    } else {
      assert.ok(!program.includes('example.html'));
      assert.ok(!base.includes('example.html'));
    }
    for (const obsolete of versions.filter(item => item !== version).flat()) {
      assert.ok(!Object.values(files).join('').includes(obsolete), obsolete);
    }
  }
});

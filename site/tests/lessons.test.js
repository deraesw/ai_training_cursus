import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateLessons } from '../lessons.js';
import { createFixture } from './fixture.js';

const current = fileURLToPath(new URL('../../content/lessons/', import.meta.url));
const body = '## Key takeaway\n\nA lesson summary.\n';
const source = (metadata, content = body) => `---\n${metadata}\n---\n\n${content}`;

async function check(t, files) {
  const { lessons } = await createFixture(t);
  for (const [name, text] of Object.entries(files)) {
    await writeFile(join(lessons, name), text);
  }
  return validateLessons(lessons);
}

test('2.1: discover the three current lessons without changing their bytes', async () => {
  const names = ['human-vs-ai-decision-making.md', 'learning-with-ai.md', 'prompt-engineering.md'];
  const snapshot = () => Promise.all(names.map(name => readFile(join(current, name))));
  const before = await snapshot();
  const { lessons, diagnostics } = await validateLessons(current);
  assert.deepEqual(lessons.map(lesson => lesson.filename), names);
  assert.deepEqual(diagnostics, []);
  assert.deepEqual(lessons[1].links.map(link => link.destination), [names[0], names[2]]);
  assert.deepEqual(await snapshot(), before);
});

test('2.1: only direct Markdown files count and a title change preserves the address', async t => {
  const { lessons } = await createFixture(t);
  await mkdir(join(lessons, 'nested'));
  await writeFile(join(lessons, 'nested', 'ignored.md'), '');
  await writeFile(join(lessons, '.gitkeep'), '');
  await writeFile(join(lessons, 'ignored.txt'), '');
  const file = join(lessons, 'stable.md');
  for (const title of ['Alpha', 'Beta']) {
    await writeFile(file, source(`title: "${title}"`));
    const result = await validateLessons(lessons);
    assert.deepEqual(result.diagnostics, []);
    assert.equal(result.lessons.length, 1);
    assert.equal(result.lessons[0].metadata.title, title);
    assert.equal(result.lessons[0].address, '/lessons/stable.html');
  }
});

test('2.2: accept title alone and optional metadata with quoted leap dates', async t => {
  const { lessons, diagnostics } = await check(t, {
    'a.md': source('title: "Alpha"'),
    'b.md': source("title: Beta\norder: 5\ntopics: [AI, Ai]\ndate: '2024-02-29'"),
    'c.md': source('title: Gamma\ndate: "2000-02-29"').replaceAll('\n', '\r\n'),
  });
  assert.deepEqual(diagnostics, []);
  assert.deepEqual(lessons[0].metadata, { title: 'Alpha' });
  assert.deepEqual(lessons[1].metadata, {
    title: 'Beta', order: 5, topics: ['AI', 'Ai'], date: '2024-02-29',
  });
  assert.equal(lessons[2].metadata.date, '2000-02-29');
});

const invalidMetadata = [
  ['opening delimiter', ' ---\ntitle: Example\n---\n', /opening front matter delimiter/],
  ['closing delimiter', '---\ntitle: Example\n--- \n', /closing front matter delimiter/],
  ['malformed YAML', source('title: [broken'), /YAML/],
  ['duplicate key', source('title: Alpha\ntitle: Beta'), /duplicate YAML key: title/],
  ['non-mapping', source('- Alpha'), /YAML mapping/],
  ['missing title', source('order: 1'), /title must be a nonblank string/],
  ['blank title', source('title: "  "'), /title must be a nonblank string/],
  ['numeric title', source('title: 42'), /title must be a nonblank string/],
  ...['0', '-1', '1.5', '1.0', '"3"', 'true', 'null'].map(value => [
    `order ${value}`, source(`title: Alpha\norder: ${value}`), /order must be a positive integer/,
  ]),
  ['scalar topics', source('title: Alpha\ntopics: AI'), /topics must be a list/],
  ['duplicate topics', source('title: Alpha\ntopics: [AI, AI]'), /duplicate topic AI/],
  ['blank topic', source('title: Alpha\ntopics: [" "]'), /nonblank string/],
  ['numeric topic', source('title: Alpha\ntopics: [1]'), /nonblank string/],
  ['unquoted date', source('title: Alpha\ndate: 2024-02-29'), /quoted YYYY-MM-DD/],
  ...['2023-02-29', '1900-02-29', '2024-04-31', '2024-13-01', '2024-1-01'].map(date => [
    date, source(`title: Alpha\ndate: "${date}"`), /real calendar date/,
  ]),
];

const invalidBodies = [
  ['missing takeaway', '## Concepts\n', /first body block must be ## Key takeaway/],
  ['misplaced takeaway', '## Intro\n\n' + body, /first body block must be ## Key takeaway/],
  ['preceding paragraph', 'Intro\n\n' + body, /first body block must be ## Key takeaway/],
  ['empty body', '', /first body block must be ## Key takeaway/],
  ['H1', body + '\n# Another title', /H1 heading/],
  ['skipped level', body + '\n#### Details', /skipped heading level from H2 to H4/],
].map(([name, content, issue]) => [name, source('title: Alpha', content), issue]);

for (const [task, cases] of [['2.2', invalidMetadata], ['2.3', invalidBodies]]) {
  for (const [name, text, issue] of cases) {
    test(`${task}: report ${name} with filename and issue`, async t => {
      const { diagnostics } = await check(t, { 'bad.md': text });
      assert.equal(diagnostics.length, 1);
      assert.equal(diagnostics[0].filename, 'bad.md');
      assert.equal(diagnostics[0].severity, 'error');
      assert.match(diagnostics[0].message, issue);
    });
  }
}

test('2.3: custom sections, nested headings and closed fences retain parsed tokens', async t => {
  const content = body + '\n## Open questions\n\n### Details\n\n~~~text\n# Literal\n~~~~\n';
  const { lessons, diagnostics } = await check(t, { 'custom.md': source('title: Alpha', content) });
  assert.deepEqual(diagnostics, []);
  assert.deepEqual(lessons[0].headings.map(h => h.text), ['Key takeaway', 'Open questions', 'Details']);
  assert.equal(lessons[0].tokens.find(token => token.type === 'fence').content, '# Literal\n');
});

test('2.3: warn at the opening line of an unclosed fence, including at EOF', async t => {
  const { diagnostics } = await check(t, {
    'a.md': source('title: Alpha', body + '\n```text\n# Literal'),
    'b.md': source('title: Beta', body + '\n~~~~\n~~~\n'),
  });
  assert.deepEqual(diagnostics, [
    { filename: 'a.md', line: 9, severity: 'warning', message: 'suspected unclosed ``` fence' },
    { filename: 'b.md', line: 9, severity: 'warning', message: 'suspected unclosed ~~~~ fence' },
  ]);
});

test('2.4: anchor visible heading text and skip occupied suffixes', async t => {
  const content = body + [
    '', '## **Café**   [A_B](https://example.org)\t`2-3`?!',
    '## !!!', '## Section', '## Examples', '## Examples!',
    '## Examples-2', '## Examples', '## Examples-1',
  ].join('\n');
  const { lessons, diagnostics } = await check(t, { 'anchors.md': source('title: Alpha', content) });
  assert.deepEqual(diagnostics, []);
  const ids = ['key-takeaway', 'café-a_b-2-3', 'section', 'section-1', 'examples',
    'examples-1', 'examples-2', 'examples-3', 'examples-1-1'];
  assert.deepEqual(lessons[0].headings.map(h => h.id), ids);
  assert.deepEqual(lessons[0].tokens.filter(t => t.type === 'heading_open').map(t => t.attrGet('id')), ids);
});

test('2.5: allow gaps, forward links, same-page fragments and external URLs', async t => {
  const { diagnostics } = await check(t, {
    'a.md': source('title: Alpha\norder: 3', body +
      '\n[Next](./b.md#open-questions) [Here](#key-takeaway) [External](https://example.org/a.md#missing)'),
    'b.md': source('title: Beta\norder: 6', body + '\n## Open questions\n\n[Back](a.md)'),
  });
  assert.deepEqual(diagnostics, []);
});

test('2.5: report duplicate positions and all unresolved destinations together', async t => {
  const { diagnostics } = await check(t, {
    'a.md': source('title: Alpha\norder: 5', body +
      '\n[Missing](absent.md) [Missing](b.md#absent) [Missing](#absent)'),
    'b.md': source('title: Beta\norder: 5'),
  });
  assert.equal(diagnostics.length, 4);
  assert.ok(diagnostics.every(issue => issue.severity === 'error'));
  const messages = diagnostics.map(issue => `${issue.filename}: ${issue.message}`);
  assert.match(messages[0], /a\.md: missing lesson .*absent\.md/);
  assert.match(messages[1], /a\.md: missing heading .*b\.md#absent/);
  assert.match(messages[2], /a\.md: missing heading .*#absent/);
  assert.match(messages[3], /b\.md: duplicate order 5 .*a\.md/);
});

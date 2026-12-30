import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { generate } from '../generate.js';
import { validateLessons } from '../lessons.js';
import { createFixture } from './fixture.js';

const current = fileURLToPath(new URL('../../content/lessons/', import.meta.url));
const sample = ['human-vs-ai-decision-making', 'learning-with-ai', 'prompt-engineering'];
const addresses = stems => stems.map(stem => `/lessons/${stem}.html`);

async function build(directory, output) {
  const { lessons, diagnostics } = await validateLessons(directory);
  assert.deepEqual(diagnostics, []);
  await generate(lessons, output);
  const read = file => readFile(join(output, file), 'utf8');
  const program = await read('index.html');
  const index = JSON.parse(await read('search.json'));
  const pages = new Map();
  for (const lesson of lessons) {
    pages.set(lesson.stem, await read(lesson.address.slice(1)));
  }
  return { program, pages, index, lessons };
}

async function fixture(t, files) {
  const { lessons, output } = await createFixture(t);
  for (const [stem, source] of Object.entries(files)) {
    await writeFile(join(lessons, stem + '.md'), source);
  }
  return build(lessons, output);
}

function navigation(html) {
  return html.match(/<nav aria-label="Lessons">[\s\S]*?<\/nav>/)[0];
}

function checkNavigation(program, pages, stems) {
  for (const [current, html] of [[null, program], ...pages]) {
    const links = [...navigation(html).matchAll(/<a href="([^"]+)"/g)];
    assert.deepEqual(links.map(link => link[1]), stems.map(stem =>
      (current ? '' : 'lessons/') + stem + '.html'));
    if (current) {
      const index = stems.indexOf(current);
      assert.ok(html.includes(`href="${current}.html" aria-current="page"`));
      for (const [rel, neighbor] of [['prev', stems[index - 1]], ['next', stems[index + 1]]]) {
        const link = html.match(new RegExp(`<a rel="${rel}" href="([^"]+)"`));
        assert.equal(link?.[1], neighbor && neighbor + '.html');
      }
    }
  }
}

test('3.1–3.5: generate the current collection and verify the checkpoint', async t => {
  const { output } = await createFixture(t);
  const snapshot = () => Promise.all(sample.map(stem => readFile(join(current, stem + '.md'))));
  const before = await snapshot();
  const { program, pages, index, lessons } = await build(current, output);
  assert.deepEqual(await snapshot(), before);
  assert.deepEqual((await readdir(output)).sort(), ['assets', 'index.html', 'lessons', 'search.json']);
  assert.deepEqual((await readdir(join(output, 'lessons'))).sort(), sample.map(s => s + '.html'));
  checkNavigation(program, pages, sample);
  assert.deepEqual([...program.matchAll(/class="position">(\d+)/g)].map(m => m[1]), ['3', '5', '6']);
  assert.deepEqual(index.map(record => record.address), addresses(sample));
  for (const [i, stem] of sample.entries()) {
    const { metadata, headings } = lessons.find(lesson => lesson.stem === stem);
    const html = pages.get(stem);
    assert.deepEqual(html.match(/<h1>.*?<\/h1>/g), [`<h1>${metadata.title}</h1>`]);
    assert.ok(program.includes(`<span class="position">${metadata.order}</span> ${metadata.title}</a>`));
    assert.ok(program.includes(`<time datetime="${metadata.date}">${metadata.date}</time>`));
    assert.equal(index[i].title, metadata.title);
    assert.deepEqual(index[i].topics, metadata.topics);
    for (const topic of metadata.topics) {
      assert.ok(program.includes(`<span>${topic}</span>`));
      assert.ok(program.includes(`<option value="${topic}">${topic}</option>`));
    }
    const toc = html.match(/<nav aria-label="Table of contents">[\s\S]*?<\/nav>/)[0];
    const ids = headings.filter(h => h.level <= 3).map(h => h.id);
    assert.deepEqual([...toc.matchAll(/href="#([^"]+)"/g)].map(m => m[1]), ids);
    assert.deepEqual([...html.matchAll(/<h[2-6] id="([^"]+)"/g)].map(m => m[1]), headings.map(h => h.id));
    assert.ok(index[i].body.includes('Decision criteria'));
  }
  const all = [...pages.values()].join('');
  assert.equal(all.match(/<table>/g).length, 23);
  assert.equal(all.match(/<pre><code\b/g).length, 14);
  const learning = pages.get('learning-with-ai');
  assert.ok(learning.includes('<a href="human-vs-ai-decision-making.html">Human vs. AI Decision-Making</a>'));
  assert.ok(learning.includes('<a href="prompt-engineering.html">Prompt Engineering</a>'));
  assert.ok(learning.includes('MutableSharedFlow&lt;UiEvent&gt;'));
  const review = pages.get('prompt-engineering').split('id="team-review-capacity"')[1].split('</table>')[0];
  const rows = [...review.matchAll(/<tr>([\s\S]*?)<\/tr>/g)];
  assert.equal(rows.length, 4);
  for (const row of rows) {
    assert.equal(row[1].match(/<t[hd]\b/g).length, 6);
    assert.equal(row[1].match(/style="text-align:right"/g).length, 5);
  }
  assert.ok(index[0].body.includes('Mutex.withLock'));
  assert.ok(index[1].body.includes('Kotlin Flow example'));
  assert.ok(index[1].body.includes('MutableSharedFlow<UiEvent>'));
  assert.ok(index[2].body.includes('DeckViewModel'));
  assert.ok(index[2].body.includes('canAddCard'));
});

test('3.1, 3.3, 3.5: order gaps, title ties, exact topics and missing metadata', async t => {
  const source = metadata => `---\n${metadata}\n---\n## Key takeaway\n\nSummary.\n`;
  const { program, pages, index } = await fixture(t, {
    a: source('title: Beta'),
    b: source('title: Alpha'),
    c: source('title: Alpha\ntopics: [AI, Ai]'),
    d: source('title: First\norder: 6\ntopics: [AI]'),
    e: source('title: Second\norder: 5'),
    f: source('title: Third\norder: 3'),
  });
  const stems = ['f', 'e', 'd', 'b', 'c', 'a'];
  checkNavigation(program, pages, stems);
  assert.deepEqual(index.map(record => record.address), addresses(stems));
  assert.deepEqual(index.map(record => record.title), ['Third', 'Second', 'First', 'Alpha', 'Alpha', 'Beta']);
  const topicOptions = program.split('<select name="topic"')[1].split('</select>')[0];
  assert.deepEqual([...topicOptions.matchAll(/<option value="(.+?)">/g)].map(m => m[1]), ['AI', 'Ai']);
  assert.ok(program.includes('<li><a href="lessons/a.html">Beta</a></li>'));
  assert.doesNotMatch(pages.get('a'), /<time|class="topics"/);
  assert.deepEqual(index.at(-1), {
    address: '/lessons/a.html', title: 'Beta', topics: [], body: 'Key takeaway\nSummary.',
  });
});

test('3.2, 3.4, 3.5: Markdown, fragments, nested contents and visible search text', async t => {
  const { pages, index } = await fixture(t, {
    first: `---
title: "A & B"
---
## Key takeaway

**Strong** and *emphasis* with \`inlineCode\` and <script>alert(1)</script>.

1. Parent
   - Child

> Quote

| Header |
| --- |
| CellValue |

~~~text
  Literal<Code>
~~~

[Read](./second.md#open-questions) [Here](#examples-1) [Outside](https://example.org/a.md)

## Examples
### Subsection
## Examples!
## !!!
`,
    second: `---
title: Second
---
## Key takeaway

Summary.

## Open questions

[Back](first.md#section)
`,
  });
  const first = pages.get('first');
  const second = pages.get('second');
  assert.ok(first.includes('<h1>A &amp; B</h1>'));
  const article = first.split('<article>')[1].split('</article>')[0];
  const blocks = [
    '<h2 id="key-takeaway">', '<strong>Strong</strong>', '<em>emphasis</em>',
    '<code>inlineCode</code>', '&lt;script&gt;alert(1)&lt;/script&gt;',
    '<ol>', '<li>Parent', '<ul>', '<li>Child</li>', '</ul>', '</li>', '</ol>',
    '<blockquote>', '<p>Quote</p>', '</blockquote>', '<th>Header</th>', '<td>CellValue</td>',
    '<pre><code class="language-text">  Literal&lt;Code&gt;\n</code></pre>',
    '<a href="second.html#open-questions">Read</a>', '<a href="#examples-1">Here</a>',
    '<a href="https://example.org/a.md">Outside</a>',
  ];
  let cursor = 0;
  for (const block of blocks) {
    const start = article.indexOf(block, cursor);
    assert.ok(start >= 0, block);
    cursor = start + block.length;
  }
  assert.ok(first.includes('<li><a href="#examples">Examples</a><ul><li><a href="#subsection">Subsection</a></li></ul></li>'));
  assert.ok(second.includes('<li><a href="#key-takeaway">Key takeaway</a></li><li><a href="#open-questions">Open questions</a></li>'));
  assert.ok(second.includes('<a href="first.html#section">Back</a>'));
  for (const html of pages.values()) {
    for (const [, file, id] of html.matchAll(/href="(?:([a-z]+)\.html)?#([^"]+)"/g)) {
      const target = file ? pages.get(file) : html;
      assert.ok(target.includes(`id="${id}"`), id);
    }
  }
  assert.equal(index[0].title, 'A & B');
  for (const text of ['Subsection', 'inlineCode', 'CellValue', '  Literal<Code>\n', 'Read Here Outside']) {
    assert.ok(index[0].body.includes(text), text);
  }
  assert.doesNotMatch(index[0].body, /second\.md|\*\*Strong|&lt;/);
});

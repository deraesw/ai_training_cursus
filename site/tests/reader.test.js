import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import httpServer from 'http-server';
import { build } from '../build.js';
import { sources } from '../validate.js';
import { createFixture } from './fixture.js';

async function withBrowser(output, check) {
  const preview = httpServer.createServer({ root: output, cache: -1 });
  preview.listen(0, '127.0.0.1');
  await once(preview.server, 'listening');
  const origin = 'http://127.0.0.1:' + preview.server.address().port;
  try {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.route('**/*', route => new URL(route.request().url()).origin === origin
        ? route.continue() : route.abort());
      await check(page, origin);
    } finally {
      await browser.close();
    }
  } finally {
    const closed = once(preview.server, 'close');
    preview.close();
    await closed;
  }
  assert.equal(preview.server.listening, false);
}

test('4.4: Playwright reads a temporary build on its own loopback server', async t => {
  const { lessons, output } = await createFixture(t);
  await writeFile(join(lessons, 'example.md'), `---
title: "Example"
---

## Key takeaway

An isolated lesson.
`);
  await build(lessons, output);
  await withBrowser(output, async (page, origin) => {
    const response = await page.goto(origin);
    assert.equal(response.status(), 200);
    assert.match(response.headers()['cache-control'], /no-store/);
    await page.getByRole('link', { name: 'Example' }).click();
    assert.equal(page.url(), origin + '/lessons/example.html');
    assert.equal(await page.locator('h1').innerText(), 'Example');
    assert.equal(await page.locator('article p').innerText(), 'An isolated lesson.');
    const index = await page.evaluate(() => fetch('/search.json').then(res => res.json()));
    assert.equal(index[0].address, '/lessons/example.html');
    await page.getByRole('link', { name: 'Program' }).click();
    assert.equal(await page.locator('h1').innerText(), 'AI Engineering');
  });
});

async function withProgram(t, check) {
  const { output } = await createFixture(t);
  const snapshot = () => Promise.all(['human-vs-ai-decision-making', 'learning-with-ai', 'prompt-engineering']
    .map(stem => readFile(join(sources, stem + '.md'))));
  const before = await snapshot();
  assert.ok(await build(sources, output));
  assert.deepEqual(await snapshot(), before);
  await withBrowser(output, async (page, origin) => {
    await page.goto(origin);
    const nav = page.getByRole('navigation', { name: 'Lessons' });
    const search = nav.getByRole('searchbox');
    await expect(search).toBeEnabled();
    const positions = () => nav.locator('li:visible .position').allTextContents();
    await check({ page, origin, nav, search, positions, topic: page.getByRole('combobox') });
  });
}

test('5.1: exact topic filters, all lessons and links from a lesson', async t => {
  await withProgram(t, async ({ page, nav, topic, positions }) => {
    assert.deepEqual(await positions(), ['3', '5', '6']);
    for (const [label, expected] of [
      ['AI-Assisted Development', ['3', '5', '6']],
      ['Verification', ['5', '6']],
      ['Technical Leadership', ['3', '5']],
      ['Engineering Leadership', ['6']],
      ['', ['3', '5', '6']],
    ]) {
      await topic.selectOption(label);
      assert.deepEqual(await positions(), expected);
      assert.equal(new URL(page.url()).searchParams.get('topic'), label || null);
    }
    await nav.getByRole('link', { name: /Learning with AI/ }).click();
    await page.getByRole('link', { name: 'Technical Leadership' }).click();
    await expect(topic).toHaveValue('Technical Leadership');
    assert.deepEqual(await positions(), ['3', '5']);
    await page.reload();
    await expect(topic).toHaveValue('Technical Leadership');
    assert.deepEqual(await positions(), ['3', '5']);
  });
});

test('5.2: literal queries preserve the original spelling in body excerpts', async t => {
  await withProgram(t, async ({ nav, search, positions }) => {
    for (const [query, expected, spellings] of [
      ['deckviewmodel', ['6'], ['DeckViewModel']],
      ['CANADDCARD', ['6'], ['canAddCard']],
      ['Mutex.withLock', ['3', '5'], ['Mutex.withLock', 'mutex.withLock']],
      ['  Kotlin Flow example  ', ['5'], ['Kotlin Flow example']],
    ]) {
      await search.fill(query);
      assert.deepEqual(await positions(), expected);
      await expect(nav.locator('li:visible')).toContainText(spellings);
    }
    await search.fill('MutexXwithLock');
    assert.deepEqual(await positions(), []);
  });
});

test('5.3: ordered results, filter retention, empty state and lesson search', async t => {
  await withProgram(t, async ({ page, nav, search, topic, positions }) => {
    await search.fill('Decision criteria');
    assert.deepEqual(await positions(), ['3', '5', '6']);
    await topic.selectOption('Verification');
    assert.deepEqual(await positions(), ['5', '6']);
    await search.fill('unindexed phrase 90210');
    await expect(nav.getByRole('status')).toHaveText('No matching lessons.');
    await expect(nav.getByRole('link')).toHaveCount(0);
    await search.clear();
    await expect(topic).toHaveValue('Verification');
    assert.deepEqual(await positions(), ['5', '6']);
    await search.fill('Decision criteria');
    await nav.getByRole('link', { name: /Learning with AI/ }).click();
    const article = page.locator('article');
    await expect(article).toBeVisible();
    const body = await article.innerText();
    await search.fill('deckviewmodel');
    assert.deepEqual(await positions(), ['6']);
    await expect(nav.locator('li:visible')).toContainText('DeckViewModel');
    await expect(article).toBeVisible();
    assert.equal(await article.innerText(), body);
    await nav.getByRole('link', { name: /Prompt Engineering/ }).click();
    await expect(page.locator('h1')).toHaveText('Prompt Engineering for AI-Assisted Software Development');
  });
});

test('5.2 and 5.4: browser discovery after adding, updating and removing a lesson', async t => {
  const { lessons, output } = await createFixture(t);
  const file = join(lessons, 'example.md');
  await writeFile(join(lessons, 'base.md'), `---
title: "Base lesson"
---

## Key takeaway

An unchanged lesson.
`);
  const versions = [
    ['First title', 'First topic', 'First phrase'],
    ['Second title', 'Second topic', 'Second phrase'],
  ];
  await withBrowser(output, async (page, origin) => {
    const nav = page.getByRole('navigation', { name: 'Lessons' });
    const topic = page.getByRole('combobox');
    const search = nav.getByRole('searchbox');
    for (const [index, version] of [...versions, null].entries()) {
      if (version) {
        const [title, label, phrase] = version;
        await writeFile(file, `---
title: "${title}"
topics: ["${label}"]
---

## Key takeaway

${phrase}
`);
      } else {
        await rm(file);
      }
      assert.ok(await build(lessons, output));
      await page.goto(origin);
      await expect(search).toBeEnabled();
      await expect(nav.getByRole('link')).toHaveCount(version ? 2 : 1);
      await expect(nav.getByRole('link', { name: 'Base lesson' })).toBeVisible();
      await expect(topic.locator('option')).toHaveText(['All lessons', ...(version ? [version[1]] : [])]);
      if (version) {
        const [title, label] = version;
        const link = nav.getByRole('link', { name: title });
        await expect(link).toHaveAttribute('href', 'lessons/example.html');
        await topic.selectOption(label);
        await expect(link).toBeVisible();
        await expect(nav.getByRole('link')).toHaveCount(1);
        await topic.selectOption('');
        for (const value of version) {
          await search.fill(value.toUpperCase());
          await expect(link).toBeVisible();
          await expect(nav.getByRole('link')).toHaveCount(1);
          await expect(nav.locator('li:visible')).toContainText(value);
        }
        await link.click();
        assert.equal(page.url(), origin + '/lessons/example.html');
        await expect(page.locator('h1')).toHaveText(title);
        await page.getByRole('link', { name: 'Program' }).click();
      }
      for (const value of versions.slice(0, index).flat()) {
        await search.fill(value);
        await expect(nav.getByRole('link')).toHaveCount(0);
        await expect(nav.getByRole('status')).toHaveText('No matching lessons.');
      }
    }
    assert.equal((await page.request.get(origin + '/lessons/example.html')).status(), 404);
  });
});

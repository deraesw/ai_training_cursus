import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { AxeBuilder } from '@axe-core/playwright';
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
      const context = await browser.newContext({ serviceWorkers: 'block' });
      await context.route('**/*', route => new URL(route.request().url()).origin === origin
        ? route.continue() : route.abort());
      const page = await context.newPage();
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
    await check({ page, origin, nav, search, positions, topic: page.locator('select[name="topic"]') });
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
    const topic = page.locator('select[name="topic"]');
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

const learning = '/lessons/learning-with-ai.html';
const prompting = '/lessons/prompt-engineering.html';
const contents = 'nav[aria-label="Table of contents"]';

test('7.1: accessibility on the program, lessons and expanded mobile menu in both themes', async t => {
  await withProgram(t, async ({ page, origin, nav, search }) => {
    const lessons = await nav.locator('a').evaluateAll(links => links.map(link => link.href));
    const theme = page.locator('select[name="theme"]');
    const failures = [];
    async function scan(view) {
      const { violations } = await new AxeBuilder({ page }).analyze();
      for (const rule of violations) {
        failures.push({ view, rule: rule.id, elements: rule.nodes.map(node => node.target) });
      }
    }

    for (const url of [origin, ...lessons]) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto(url);
      await expect(search).toBeEnabled();
      for (const choice of ['light', 'dark']) {
        await theme.selectOption(choice);
        await scan(url + ' desktop ' + choice);
      }
      if (url === origin) continue;
      await page.setViewportSize({ width: 360, height: 720 });
      await page.getByRole('button', { name: 'Lessons' }).click();
      await expect(nav).toBeVisible();
      for (const choice of ['light', 'dark']) {
        await theme.selectOption(choice);
        await scan(url + ' expanded menu ' + choice);
      }
    }
    assert.deepEqual(failures, []);
  });
});

test('6.1: sticky navigation, current page, mobile menu and contained overflow', async t => {
  await withProgram(t, async ({ page, origin, nav, search }) => {
    await page.goto(origin + prompting);
    await expect(search).toBeEnabled();
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toContainText('Prompt Engineering');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(current).toBeInViewport();
    await page.setViewportSize({ width: 360, height: 720 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const toggle = page.getByRole('button', { name: 'Lessons' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(current).toBeVisible();
    await expect(current).toHaveCSS('font-weight', '700');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(nav).toBeHidden();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const table = page.locator('#team-review-capacity + p + table');
    await expect(table.locator('th')).toHaveCount(6);
    for (const block of [table, page.locator('pre').filter({ hasText: 'canAddCard' })]) {
      await expect(block).toHaveAttribute('tabindex', '0');
      await block.focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => block.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
      assert.ok(await block.evaluate(element => {
        element.scrollLeft = element.scrollWidth;
        return element.scrollLeft > 0 && element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
      }));
    }
    await toggle.focus();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(search).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(origin + learning);
    for (const path of [learning, prompting, '/lessons/human-vs-ai-decision-making.html', '/']) {
      await page.goto(origin + path);
      await expect(page.locator('select[name="theme"]')).toBeEnabled();
      assert.ok(await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth === root.clientWidth &&
          Array.from(document.querySelectorAll('main p, h1, h2, h3, li')).every(el => el.scrollWidth <= el.clientWidth);
      }), path);
    }
  });
});

test('6.2: all contents destinations are visible on desktop and mobile', async t => {
  await withProgram(t, async ({ page, origin, nav }) => {
    const paths = await nav.locator('a').evaluateAll(links => links.map(link => link.href));
    for (const width of [1280, 360]) {
      await page.setViewportSize({ width, height: 720 });
      for (const path of paths) {
        await page.goto(path);
        for (const link of await page.locator(contents + ' a').all()) {
          const hash = await link.getAttribute('href');
          await link.click();
          await expect(page).toHaveURL(path + hash);
          await expect(page.locator(hash)).toBeInViewport();
        }
      }
    }
  });
});

test('6.3: device changes, persistent choices and System reset', async t => {
  await withProgram(t, async ({ page, origin }) => {
    const theme = page.locator('select[name="theme"]');
    const background = () => page.locator('html').evaluate(el => getComputedStyle(el).backgroundColor);
    await expect(theme).toHaveValue('system');
    await page.emulateMedia({ colorScheme: 'light' });
    const light = await background();
    await page.emulateMedia({ colorScheme: 'dark' });
    const dark = await background();
    assert.notEqual(light, dark);
    for (const [name, color, device] of [['light', light, 'dark'], ['dark', dark, 'light']]) {
      await theme.selectOption(name);
      await page.emulateMedia({ colorScheme: device });
      assert.equal(await background(), color);
      const visit = await page.context().newPage();
      await visit.goto(origin + learning);
      await expect(visit.locator('select[name="theme"]')).toHaveValue(name);
      await expect(visit.locator('html')).toHaveCSS('background-color', color);
      await visit.close();
    }
    await theme.selectOption('system');
    await page.reload();
    await expect(theme).toHaveValue('system');
    assert.equal(await background(), light);
    await page.emulateMedia({ colorScheme: 'dark' });
    assert.equal(await background(), dark);
  });
});

for (const fallback of ['session', 'URL']) {
  test('6.3: ' + fallback + ' fallback across search, topics and fragments', async t => {
    await withProgram(t, async ({ page, origin, nav, search, topic }) => {
      await page.addInitScript(mode => {
        for (const name of mode === 'URL' ? ['localStorage', 'sessionStorage'] : ['localStorage']) {
          Object.defineProperty(window, name, { get() { throw new Error('Storage denied'); } });
        }
      }, fallback);
      await page.reload();
      const theme = page.locator('select[name="theme"]');
      await theme.selectOption('dark');
      await topic.selectOption('Verification');
      await search.fill('SharedFlow');
      await nav.getByRole('link', { name: /Learning with AI/ }).click();
      await expect(theme).toHaveValue('dark');
      const fragment = page.locator(contents + ' a').first();
      await fragment.click();
      const target = new URL(page.url());
      assert.equal(target.hash, '#key-takeaway');
      assert.equal(target.searchParams.get('theme'), fallback === 'URL' ? 'dark' : null);
      await page.locator('.topics a').filter({ hasText: 'Verification' }).click();
      await expect(topic).toHaveValue('Verification');
      await expect(theme).toHaveValue('dark');
      assert.equal(new URL(page.url()).searchParams.get('theme'), fallback === 'URL' ? 'dark' : null);
      await theme.selectOption('system');
      await page.reload();
      await expect(theme).toHaveValue('system');
      await expect(topic).toHaveValue('Verification');
      assert.equal(new URL(page.url()).searchParams.has('theme'), false);
      await expect(nav.locator('li:visible a').first()).not.toHaveAttribute('href', /theme=/);
    });
  });
}

test('6.4: local Kotlin and SQL highlighting preserves the exact text in both themes', async t => {
  const { lessons, output } = await createFixture(t);
  const blocks = [
    ['kotlin', '  val events = MutableSharedFlow<UiEvent>()\n'],
    ['sql', 'SELECT *\n  FROM events WHERE count < 5;\n'],
    ['text', 'SELECT * FROM events\n'],
    ['unknown', 'val x = 1\n'],
  ];
  const body = blocks.map(([language, code]) => '~~~' + language + '\n' + code + '~~~\n').join('\n');
  await writeFile(join(lessons, 'example.md'), '---\ntitle: "Example"\n---\n## Key takeaway\n\nExample.\n\n' + body);
  assert.ok(await build(lessons, output));
  await withBrowser(output, async (page, origin) => {
    await page.goto(origin + '/lessons/example.html');
    for (const theme of ['light', 'dark']) {
      await page.locator('select[name="theme"]').selectOption(theme);
      for (const [language, text] of blocks) {
        const code = page.locator('pre code.language-' + language);
        assert.equal(await code.textContent(), text);
        if (language === 'kotlin' || language === 'sql') {
          const keyword = code.locator('.hljs-keyword').first();
          await expect(keyword).toBeVisible();
          assert.notEqual(await keyword.evaluate(el => getComputedStyle(el).color),
            await code.evaluate(el => getComputedStyle(el).color));
        } else {
          await expect(code.locator('span')).toHaveCount(0);
        }
      }
    }
  });
});

test('6.5: keyboard copy of SharedFlow, live status and manual selection after failure', async t => {
  await withProgram(t, async ({ page, origin }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    await page.goto(origin + learning);
    const snippet = page.locator('.snippet').filter({ hasText: 'MutableSharedFlow<UiEvent>' });
    const button = snippet.getByRole('button', { name: 'Copy code' });
    const status = snippet.getByRole('status');
    const markdown = await readFile(join(sources, 'learning-with-ai.md'), 'utf8');
    const expected = markdown.split('```kotlin\n').find(block =>
      block.startsWith('private val _events = MutableSharedFlow')).split('```')[0];
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(status).toHaveText('Copied.');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => { throw new Error('Denied'); };
    });
    await page.keyboard.press('Space');
    await expect(status).toContainText('Copy failed');
    assert.equal(await snippet.locator('code').evaluate(code => {
      const selection = window.getSelection();
      selection.selectAllChildren(code);
      return selection.toString();
    }), expected.slice(0, -1));
  });
});

test('6.2 and 6.5: complete Tab sequence, visible focus and every copy control', async t => {
  await withProgram(t, async ({ page, origin, nav }) => {
    const paths = await nav.locator('a').evaluateAll(links => links.map(link => link.href));
    let copies = 0;
    for (const path of [origin, ...paths]) {
      await page.goto(path);
      await expect(page.locator('input')).toBeEnabled();
      const controls = page.locator('a:visible, input:visible, select:visible, button:visible');
      const count = await controls.count();
      for (let index = 0; index < count; index++) {
        await page.keyboard.press('Tab');
        // Overflowing tables and code blocks are additional tab stops.
        while (await page.evaluate(() => document.activeElement.matches('table, pre'))) {
          await expect(page.locator(':focus')).toHaveCSS('outline-style', 'solid');
          await page.keyboard.press('Tab');
        }
        const control = controls.nth(index);
        await expect(control).toBeFocused();
        await expect(control).toHaveCSS('outline-style', 'solid');
        await expect(control).toBeInViewport();
      }
      const blocks = page.locator('pre code');
      const buttons = page.getByRole('button', { name: 'Copy code' });
      const total = await blocks.count();
      await expect(buttons).toHaveCount(total);
      copies += total;
    }
    assert.equal(copies, 14);
  });
});

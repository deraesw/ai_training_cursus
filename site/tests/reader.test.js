import assert from 'node:assert/strict';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium } from '@playwright/test';
import httpServer from 'http-server';
import { build } from '../build.js';
import { createFixture } from './fixture.js';

test('4.4: Playwright reads a temporary build on its own loopback server', async t => {
  const { lessons, output } = await createFixture(t);
  await writeFile(join(lessons, 'example.md'), `---
title: "Example"
---

## Key takeaway

An isolated lesson.
`);
  await build(lessons, output);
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
    } finally {
      await browser.close();
    }
  } finally {
    const closed = once(preview.server, 'close');
    preview.close();
    await closed;
  }
  assert.equal(preview.server.listening, false);
});

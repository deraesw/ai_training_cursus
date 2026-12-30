import { isDeepStrictEqual } from 'node:util';
import fs from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate } from './generate.js';
import { markdown } from './lessons.js';
import { searchIndex } from './search-index.js';
import { sources, validate } from './validate.js';

async function checkStage(stage, ordered) {
  const index = JSON.parse(await fs.readFile(join(stage, 'search.json'), 'utf8'));
  if (!isDeepStrictEqual(index, searchIndex(ordered))) {
    throw new Error('Staged search.json differs from the lesson records');
  }

  const pages = new Map();
  for (const path of ['/index.html', ...ordered.map(lesson => lesson.address)]) {
    const html = await fs.readFile(join(stage, path), 'utf8');
    if (!html.includes('<h1>') || !html.includes('aria-label="Lessons"') || !html.endsWith('</html>\n')) {
      throw new Error('Incomplete staged page ' + path);
    }
    pages.set(path, html);
  }

  const origin = 'http://127.0.0.1';
  for (const [path, html] of pages) {
    const base = new URL(path, origin);
    // The renderer escapes raw HTML and emits double-quoted attributes.
    for (const [, value] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const target = new URL(markdown.utils.unescapeAll(value), base);
      if (target.origin !== origin) continue;
      const destination = decodeURIComponent(target.pathname);
      const page = pages.get(destination);
      if (page) {
        const fragment = decodeURIComponent(target.hash.slice(1));
        if (!fragment || page.includes(` id="${fragment}"`)) continue;
      } else if (!target.hash && !destination.endsWith('.html')) {
        const asset = await fs.stat(join(stage, destination), { throwIfNoEntry: false });
        if (asset?.isFile() && asset.size) continue;
      }
      throw new Error(`Broken staged link in ${path} to ${value}`);
    }
  }
}

async function directoryExists(path) {
  try {
    const entry = await fs.lstat(path);
    if (!entry.isDirectory()) throw new Error('Expected a directory at ' + path);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function recover(output, backup) {
  if (!await directoryExists(backup)) return;
  if (await directoryExists(output)) {
    // The previous build finished publishing before cleanup was interrupted.
    await fs.rm(backup, { recursive: true });
  } else {
    await fs.rename(backup, output);
    console.log('Restored previous site to ' + output);
  }
}

async function publish(stage, output, backup) {
  const previous = await directoryExists(output);
  if (previous) await fs.rename(output, backup);
  try {
    await fs.rename(stage, output);
  } catch (error) {
    if (previous) {
      try {
        await fs.rename(backup, output);
      } catch (restoreError) {
        throw new Error(`Publication failed: ${error.message}\nRestoration failed: ${restoreError.message}`);
      }
    }
    throw error;
  }
  if (previous) await fs.rm(backup, { recursive: true });
}

export async function build(directory, output) {
  const parent = dirname(output);
  const backup = join(parent, '.dist-backup-site');
  try {
    const lessons = await validate(directory);
    await recover(output, backup);
    if (!lessons) return false;

    const stage = await fs.mkdtemp(join(parent, '.dist-stage-'));
    try {
      const { ordered, topics } = await generate(lessons, stage);
      await checkStage(stage, ordered);
      await publish(stage, output, backup);
      console.log(`Published site to ${output} (lesson pages: ${ordered.length}, topics: ${topics.length})`);
      return true;
    } finally {
      await fs.rm(stage, { recursive: true, force: true });
    }
  } catch (error) {
    if (await fs.stat(backup, { throwIfNoEntry: false })) {
      throw new Error(`${error.message}\nBackup retained at ${backup}. If ${output} is missing, restore it by renaming the backup or rerun the build.`);
    }
    throw error;
  }
}

if (import.meta.main) {
  try {
    const output = fileURLToPath(new URL('../dist/', import.meta.url));
    if (!await build(sources, output)) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

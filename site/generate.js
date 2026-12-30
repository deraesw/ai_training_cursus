import fs from 'node:fs/promises';
import { join } from 'node:path';
import { renderLesson, renderProgram } from './render.js';
import { searchIndex } from './search-index.js';

const titles = new Intl.Collator('en', { sensitivity: 'accent' });

function compareLessons(a, b) {
  const first = a.metadata.order ?? Infinity;
  const second = b.metadata.order ?? Infinity;
  if (first !== second) return first - second;
  const byTitle = titles.compare(a.metadata.title, b.metadata.title);
  if (byTitle) return byTitle;
  if (a.filename === b.filename) return 0;
  return a.filename < b.filename ? -1 : 1;
}

// The caller supplies validated records and a fresh output directory.
export async function generate(lessons, output) {
  const ordered = lessons.toSorted(compareLessons);
  const topics = [...new Set(ordered.flatMap(lesson => lesson.metadata.topics ?? []))];
  const pages = join(output, 'lessons');
  const assets = join(output, 'assets');
  await fs.mkdir(assets);
  await fs.copyFile(new URL('./assets/search.js', import.meta.url), join(assets, 'search.js'));
  await fs.mkdir(pages);
  await fs.writeFile(join(output, 'index.html'), renderProgram(ordered, topics));
  for (const [index, lesson] of ordered.entries()) {
    await fs.writeFile(join(pages, lesson.stem + '.html'), renderLesson(ordered, index));
  }
  await fs.writeFile(join(output, 'search.json'), JSON.stringify(searchIndex(ordered)));
  return { ordered, topics };
}

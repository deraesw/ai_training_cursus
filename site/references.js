import { posix } from 'node:path';

export function headingAnchor(text, used) {
  const base = text.trim().toLowerCase()
    .replace(/[^\p{L}\p{Nd}_\s-]/gu, '')
    .replace(/\s+/g, '-') || 'section';
  let anchor = base;
  for (let suffix = 1; used.has(anchor); suffix++) {
    anchor = `${base}-${suffix}`;
  }
  used.add(anchor);
  return anchor;
}

export function validateReferences(lessons, report) {
  const byFilename = new Map(lessons.map(lesson => [lesson.filename, lesson]));
  const positions = new Map();
  for (const lesson of lessons) {
    const { filename, metadata, links } = lesson;
    const { order } = metadata;
    if (order !== undefined) {
      if (positions.has(order)) {
        report(filename, `duplicate order ${order} also used by ${positions.get(order)}`);
      } else {
        positions.set(order, filename);
      }
    }

    for (const link of links) {
      const { destination, line } = link;
      if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(destination)) continue;
      const [path, fragment] = destination.split(/#(.*)/s);
      const targetPath = path.split('?')[0];
      if (targetPath && !targetPath.endsWith('.md')) continue;
      if (!targetPath && !fragment) continue;

      const target = byFilename.get(targetPath ? posix.normalize(targetPath) : filename);
      if (!target) {
        report(filename, `missing lesson for link ${destination}`, line);
      } else if (fragment && !target.headings.some(heading => heading.id === fragment)) {
        report(filename, `missing heading for link ${destination}`, line);
      } else if (targetPath) {
        // Keep the original URL encoding of the query and fragment.
        const href = link.token.attrGet('href');
        const suffix = href.slice(href.split(/[?#]/)[0].length);
        link.token.attrSet('href', encodeURIComponent(target.stem) + '.html' + suffix);
      }
    }
  }
}

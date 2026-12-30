import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import MarkdownIt from 'markdown-it';
import { isMap, isScalar, isSeq, LineCounter, parseDocument, Scalar } from 'yaml';
import { headingAnchor, validateReferences } from './references.js';

export const markdown = new MarkdownIt({ html: false });
const metadataKeys = new Set(['title', 'order', 'topics', 'date']);

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseMetadata(source, report) {
  const lineCounter = new LineCounter();
  const doc = parseDocument(source, { lineCounter, uniqueKeys: true });
  for (const issue of [...doc.errors, ...doc.warnings]) {
    const line = issue.linePos[0].line + 1;
    const severity = doc.errors.includes(issue) ? 'error' : 'warning';
    let message = issue.message.split('\n')[0];
    if (issue.code === 'DUPLICATE_KEY' && isMap(doc.contents)) {
      const pair = doc.contents.items.find(({ key }) => key?.range[0] === issue.pos[0]);
      if (pair) message = `duplicate YAML key: ${pair.key}`;
    }
    report(`YAML: ${message}`, line, severity);
  }
  if (doc.errors.length) return {};
  if (!isMap(doc.contents)) {
    report('front matter must be a YAML mapping', 2);
    return {};
  }

  const lineOf = node => lineCounter.linePos(node.range[0]).line + 1;
  const metadata = {};
  for (const { key } of doc.contents.items) {
    if (!metadataKeys.has(key?.value)) {
      report(`unknown metadata field ${String(key)}`, lineOf(key ?? doc.contents), 'warning');
    }
  }

  const title = doc.get('title', true);
  if (!isScalar(title) || typeof title.value !== 'string' || !title.value.trim()) {
    report('title must be a nonblank string', lineOf(title ?? doc.contents));
  } else {
    metadata.title = title.value;
  }

  if (doc.has('order')) {
    const order = doc.get('order', true);
    const integer = isScalar(order) && Number.isSafeInteger(order.value) &&
      (order.format || !/[.eE]/.test(order.source));
    if (!integer || order.value < 1) {
      report('order must be a positive integer', lineOf(order ?? doc.contents));
    } else {
      metadata.order = order.value;
    }
  }

  if (doc.has('topics')) {
    const topics = doc.get('topics', true);
    if (!isSeq(topics)) {
      report('topics must be a list', lineOf(topics ?? doc.contents));
    } else {
      const labels = new Set();
      for (const item of topics.items) {
        if (!isScalar(item) || typeof item.value !== 'string' || !item.value.trim()) {
          report('each topic must be a nonblank string', lineOf(item ?? topics));
        } else if (labels.has(item.value)) {
          report(`duplicate topic ${item.value}`, lineOf(item));
        } else {
          labels.add(item.value);
        }
      }
      metadata.topics = [...labels];
    }
  }

  if (doc.has('date')) {
    const date = doc.get('date', true);
    if (![Scalar.QUOTE_SINGLE, Scalar.QUOTE_DOUBLE].includes(date?.type)) {
      report('date must be a quoted YYYY-MM-DD string', lineOf(date ?? doc.contents));
    } else if (!validDate(date.value)) {
      report('date must be a real calendar date in YYYY-MM-DD format', lineOf(date));
    } else {
      metadata.date = date.value;
    }
  }
  return metadata;
}

export function visibleText(children) {
  return children.map(token => {
    if (token.type === 'text' || token.type === 'code_inline') return token.content;
    if (token.type === 'image') return visibleText(token.children);
    if (token.type === 'softbreak' || token.type === 'hardbreak') return ' ';
    return '';
  }).join('');
}

function parseBody(lines, offset, report) {
  const tokens = markdown.parse(lines.join('\n'), {});
  const headings = [];
  const links = [];
  const used = new Set();
  let previousLevel = 1;

  for (const [index, token] of tokens.entries()) {
    if (!token.map) continue;
    const [start, end] = token.map;
    const line = offset + start + 1;
    if (token.type === 'heading_open') {
      const level = Number(token.tag.slice(1));
      const text = visibleText(tokens[index + 1].children);
      const id = headingAnchor(text, used);
      token.attrSet('id', id);
      headings.push({ level, text, id, line });
      if (level === 1) report('body must not contain an H1 heading', line);
      if (level > previousLevel + 1) {
        report(`skipped heading level from H${previousLevel} to H${level}`, line);
      }
      previousLevel = level;
    }
    if (token.type === 'inline') {
      for (const child of token.children) {
        if (child.type === 'link_open') {
          const destination = markdown.normalizeLinkText(child.attrGet('href'));
          links.push({ destination, line, token: child });
        }
      }
    }
    if (token.type === 'fence') {
      // The token range includes the opener and any closer. Content excludes both.
      const contentLines = token.content.match(/\n/g)?.length ?? 0;
      const finalLine = token.content && !token.content.endsWith('\n') ? 1 : 0;
      if (end - start === 1 + contentLines + finalLine) {
        report(`suspected unclosed ${token.markup} fence`, line, 'warning');
      }
    }
  }
  if (tokens[0]?.type !== 'heading_open' || tokens[0].markup !== '##' ||
      headings[0].text !== 'Key takeaway') {
    report('first body block must be ## Key takeaway', offset + (tokens[0]?.map?.[0] ?? 0) + 1);
  }
  return { tokens, headings, links };
}

function parseLesson(filename, source, report) {
  const stem = filename.slice(0, -3);
  const lesson = {
    filename, stem, address: `/lessons/${stem}.html`,
    metadata: {}, tokens: [], headings: [], links: [],
  };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(stem)) {
    report('unconventional lesson filename', 1, 'warning');
  }
  const lines = source.split(/\r\n?|\n/);
  if (lines[0] !== '---') {
    report('expected opening front matter delimiter ---', 1);
    return lesson;
  }
  const end = lines.indexOf('---', 1);
  if (end === -1) {
    report('missing closing front matter delimiter ---', 1);
    return lesson;
  }
  lesson.metadata = parseMetadata(lines.slice(1, end).join('\n'), report);
  return Object.assign(lesson, parseBody(lines.slice(end + 1), end + 1, report));
}

export async function validateLessons(directory) {
  const lessons = [];
  const diagnostics = [];
  const report = (filename, message, line, severity = 'error') => {
    diagnostics.push({ filename, line, severity, message });
  };
  const entries = await readdir(directory, { withFileTypes: true });
  const filenames = entries.filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry => entry.name).sort();
  for (const filename of filenames) {
    const source = await readFile(join(directory, filename), 'utf8');
    lessons.push(parseLesson(filename, source, (...args) => report(filename, ...args)));
  }
  validateReferences(lessons, report);
  return { lessons, diagnostics };
}

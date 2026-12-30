import { markdown } from './lessons.js';
import hljs from 'highlight.js/lib/core';
import kotlin from 'highlight.js/lib/languages/kotlin';
import sql from 'highlight.js/lib/languages/sql';

hljs.registerLanguage('kotlin', kotlin);
hljs.registerLanguage('sql', sql);

function highlight(code, language) {
  const name = language.toLowerCase();
  if (name === 'kotlin' || name === 'sql') {
    return hljs.highlight(code, { language: name, ignoreIllegals: true }).value;
  }
  return '';
}

const renderFence = markdown.renderer.rules.fence;
markdown.renderer.rules.fence = (tokens, index, options, env, renderer) => {
  const block = renderFence(tokens, index, options, env, renderer);
  return `<div class="snippet">
    <div class="copy"><button type="button" hidden>Copy code</button><span role="status"></span></div>
    ${block}</div>\n`;
};

const escape = markdown.utils.escapeHtml;
const page = lesson => encodeURIComponent(lesson.stem) + '.html';

function layout(title, navigation, main, prefix = '') {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <link rel="stylesheet" href="${prefix}assets/reader.css">
  <script type="module" src="${prefix}assets/reader.js"></script>
  <script type="module" src="${prefix}assets/search.js"></script>
</head>
<body>
  <header>
    <label>Theme
      <select name="theme" disabled>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
    ${navigation}
  </header>
  <main>
    <h1>${escape(title)}</h1>
    ${main}
  </main>
</body>
</html>
`;
}

function position({ order }) {
  return order === undefined ? '' : `<span class="position">${order}</span> `;
}

function details({ topics, date }, onLesson) {
  const labels = (topics ?? []).map(topic => {
    const label = escape(topic);
    return onLesson
      ? `<a href="../index.html?topic=${encodeURIComponent(topic)}">${label}</a>`
      : `<span>${label}</span>`;
  });
  const tags = labels.length ? `<div class="topics">${labels.join(', ')}</div>` : '';
  const time = date ? `<time datetime="${date}">${date}</time>` : '';
  return tags + time;
}

function lessonList(lessons, current) {
  const links = lessons.map(lesson => {
    const href = current ? page(lesson) : 'lessons/' + page(lesson);
    const active = lesson === current ? ' aria-current="page"' : '';
    const title = escape(lesson.metadata.title);
    const extra = current ? '' : details(lesson.metadata, false);
    return `<li><a href="${href}"${active}>${position(lesson.metadata)}${title}</a>${extra}</li>`;
  });
  return `<nav aria-label="Lessons">
    <label>Search lessons <input type="search" name="search" disabled></label>
    <p role="status"></p>
    <ul>\n${links.join('\n')}\n</ul>
  </nav>`;
}

export function renderProgram(lessons, topics) {
  const options = topics.map(topic => `<option value="${escape(topic)}">${escape(topic)}</option>`);
  const selector = `<label>Topic
    <select name="topic" disabled>
      <option value="">All lessons</option>
      ${options.join('\n')}
    </select>
  </label>`;
  return layout('AI Engineering', '', selector + lessonList(lessons));
}

function contents(headings) {
  const sections = [];
  for (const { level, id, text } of headings) {
    const link = `<a href="#${id}">${escape(text)}</a>`;
    if (level === 2) sections.push({ link, subsections: [] });
    if (level === 3) sections.at(-1).subsections.push(`<li>${link}</li>`);
  }
  const items = sections.map(({ link, subsections }) => {
    const nested = subsections.length ? `<ul>${subsections.join('')}</ul>` : '';
    return `<li>${link}${nested}</li>`;
  });
  return `<nav aria-label="Table of contents"><ul>${items.join('')}</ul></nav>`;
}

function adjacentLessons(lessons, index) {
  const links = [];
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  if (previous) {
    links.push(`<a rel="prev" href="${page(previous)}">Previous · ${escape(previous.metadata.title)}</a>`);
  }
  if (next) {
    links.push(`<a rel="next" href="${page(next)}">Next · ${escape(next.metadata.title)}</a>`);
  }
  return links.length ? `<nav aria-label="Lesson sequence">${links.join('\n')}</nav>` : '';
}

export function renderLesson(lessons, index) {
  const lesson = lessons[index];
  const body = markdown.renderer.render(lesson.tokens, { ...markdown.options, highlight }, {});
  const navigation = `<button type="button" hidden aria-expanded="false" aria-controls="reader:menu">Lessons</button>
    <div id="reader:menu">
      <a href="../index.html">Program</a>
      ${lessonList(lessons, lesson)}
    </div>`;
  return layout(lesson.metadata.title, navigation, `
    ${position(lesson.metadata)}${details(lesson.metadata, true)}
    ${contents(lesson.headings)}
    <article>
${body}    </article>
    ${adjacentLessons(lessons, index)}`, '../');
}

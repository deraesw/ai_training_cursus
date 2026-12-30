// Lowercasing can expand a character (for example, İ becomes i plus a dot).
// Map the matched range back to the original spelling before slicing.
function originalRange(text, start, end) {
  let offset = 0;
  let original = 0;
  let first;
  for (const character of text) {
    offset += character.toLowerCase().length;
    if (offset > start && first === undefined) first = original;
    original += character.length;
    if (offset >= end) return [first, original];
  }
}

function match({ title, topics, body }, query) {
  if (title.toLowerCase().includes(query)) return title;
  const topic = topics.find(label => label.toLowerCase().includes(query));
  if (topic) return topic;

  const text = body.replaceAll('\n', ' ');
  const lower = text.toLowerCase();
  let start = lower.indexOf(query);
  if (start === -1) return null;
  let end = start + query.length;
  if (lower.length !== text.length) {
    [start, end] = originalRange(text, start, end);
  }
  const before = Array.from(text.slice(0, start)).slice(-60).join('');
  const after = Array.from(text.slice(end)).slice(0, 60).join('');
  const prefix = before.length < start ? '…' : '';
  const suffix = end + after.length < text.length ? '…' : '';
  return prefix + before + text.slice(start, end) + after + suffix;
}

const navigation = document.querySelector('nav[aria-label="Lessons"]');
const search = navigation.querySelector('input');
const status = navigation.querySelector('[role="status"]');
const selector = document.querySelector('select[name="topic"]');
const items = navigation.querySelectorAll('li');

function updateTopic() {
  const url = new URL(location.href);
  if (selector.value) url.searchParams.set('topic', selector.value);
  else url.searchParams.delete('topic');
  history.replaceState(null, '', url);
}

async function initialize() {
  const response = await fetch(new URL('../search.json', import.meta.url));
  if (!response.ok) throw new Error('Search index unavailable');
  const lessons = await response.json();
  if (lessons.length !== items.length) throw new Error('Search index out of date');

  // The generator renders the navigation and index in the same program order.
  const entries = lessons.map((lesson, index) => {
    const item = items[index];
    const excerpt = document.createElement('div');
    item.append(excerpt);
    return { lesson, item, excerpt };
  });

  function refresh() {
    const query = search.value.trim().toLowerCase();
    const topic = selector?.value;
    let count = 0;
    for (const { lesson, item, excerpt } of entries) {
      const included = !topic || lesson.topics.includes(topic);
      const result = included && query ? match(lesson, query) : null;
      item.hidden = !included || Boolean(query && result === null);
      excerpt.textContent = result === lesson.title ? '' : result ?? '';
      if (!item.hidden) count++;
    }
    status.textContent = count ? '' : 'No matching lessons.';
  }

  if (selector) {
    const topic = new URL(location.href).searchParams.get('topic');
    selector.value = Array.from(selector.options).some(option => option.value === topic) ? topic : '';
    selector.addEventListener('change', () => {
      updateTopic();
      refresh();
    });
    selector.disabled = false;
  }
  search.addEventListener('input', refresh);
  search.disabled = false;
  refresh();
}

initialize().catch(() => {
  status.textContent = 'Search unavailable. Reload the page to try again.';
});

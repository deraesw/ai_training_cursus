const menu = document.querySelector('button[aria-controls]');
if (menu) {
  menu.hidden = false;
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
  });
  menu.closest('header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });
}

const picker = document.querySelector('select[name="theme"]');
const themes = ['light', 'dark'];
const stored = [];
for (const name of ['localStorage', 'sessionStorage']) {
  try {
    const storage = window[name];
    stored.push({ storage, value: storage.getItem('theme') });
  } catch {
    // The browser can deny access to either store independently.
  }
}

function saveTheme(theme) {
  for (const { storage } of stored) {
    try {
      if (theme === 'system') storage.removeItem('theme');
      else storage.setItem('theme', theme);
      return true;
    } catch {
      // A readable store can still reject writes.
    }
  }
  return false;
}

const links = new Map();
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  picker.value = theme;
  const fallback = !saveTheme(theme) && theme !== 'system';
  const current = new URL(location.href);
  if (fallback) current.searchParams.set('theme', theme);
  else current.searchParams.delete('theme');
  if (current.href !== location.href) history.replaceState(null, '', current);

  if (fallback) {
    for (const link of document.querySelectorAll('a[href]')) {
      const target = new URL(link.href);
      if (target.origin !== location.origin) continue;
      if (!links.has(link)) links.set(link, link.getAttribute('href'));
      target.searchParams.set('theme', theme);
      link.href = target.href;
    }
  } else {
    for (const [link, href] of links) link.setAttribute('href', href);
    links.clear();
  }
}

const requested = new URL(location.href).searchParams.get('theme');
const saved = stored.find(entry => themes.includes(entry.value));
applyTheme(themes.includes(requested) ? requested : saved?.value ?? 'system');
picker.disabled = false;
picker.addEventListener('change', () => applyTheme(picker.value));

// Keep horizontal scrolling keyboard accessible as the reading width changes.
const overflow = new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.tabIndex = 0;
    else target.removeAttribute('tabindex');
  }
});
for (const block of document.querySelectorAll('table, pre')) {
  overflow.observe(block);
}

for (const snippet of document.querySelectorAll('.snippet')) {
  const button = snippet.querySelector('button');
  const status = snippet.querySelector('[role="status"]');
  const code = snippet.querySelector('code');
  button.hidden = false;
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Copied.';
    } catch {
      status.textContent = 'Copy failed. Select the code and copy it manually.';
    }
  });
}

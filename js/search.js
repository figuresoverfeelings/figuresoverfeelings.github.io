// Pagefind JS API, same-origin only. Renders results with textContent (no innerHTML from the index).
const q = document.getElementById('q');
const status = document.getElementById('status');
const list = document.getElementById('results');
let pf;
async function load() {
  if (pf) return pf;
  try { pf = await import('/pagefind/pagefind.js'); await pf.options({ baseUrl: '/' }); }
  catch { status.textContent = 'Search index not built yet. Run the build to enable search.'; }
  return pf;
}
let timer;
async function run() {
  const term = q.value.trim();
  list.replaceChildren();
  if (term.length < 2) { status.textContent = ''; return; }
  const p = await load();
  if (!p) return;
  const res = await p.search(term);
  const items = await Promise.all(res.results.slice(0, 10).map((r) => r.data()));
  status.textContent = items.length ? `${res.results.length} result${res.results.length === 1 ? '' : 's'}` : 'No results.';
  for (const it of items) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = it.url; a.textContent = (it.meta && it.meta.title) || it.url;
    const s = document.createElement('p'); s.className = 'small';
    s.textContent = (it.excerpt || '').replace(/<[^>]+>/g, '');
    li.append(a, s); list.append(li);
  }
}
q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 150); });
document.getElementById('search-form').addEventListener('submit', (e) => { e.preventDefault(); run(); });
const init = new URLSearchParams(location.search).get('q');
if (init) { q.value = init; run(); }

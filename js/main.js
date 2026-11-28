// VETORA site behaviour. Each feature initialises only when its markup exists.
import { CARE, PRICES } from './data.js';
import { explorerPanel, prepPanel, openStatus } from './render.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Mobile navigation
(() => {
  const toggle = $('.nav-toggle'), menu = $('#meniu');
  if (!toggle || !menu) return;
  const set = open => { toggle.setAttribute('aria-expanded', String(open)); menu.classList.toggle('is-open', open); };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { set(false); toggle.focus(); } });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  matchMedia('(min-width: 1024px)').addEventListener('change', () => set(false));
})();

// Open-now status + today's row
(() => {
  const s = openStatus();
  $$('[data-open-status]').forEach(el => { el.textContent = s.text; el.dataset.state = s.open ? 'open' : 'closed'; el.classList.add('status'); });
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vilnius', weekday: 'short' }).format(new Date()));
  $$(`.hours tr[data-day="${day}"]`).forEach(tr => tr.classList.add('is-today'));
})();

// Swap helper: short fade for state changes, instant under reduced motion
function swap(el, html) {
  if (reduceMotion.matches) { el.innerHTML = html; return; }
  el.classList.add('is-swapping');
  setTimeout(() => { el.innerHTML = html; el.classList.remove("is-swapping"); }, 150);
}

// Life-line explorer
(() => {
  const root = $('[data-explorer]');
  if (!root) return;
  const panel = $('[data-ex-panel]', root);
  const progress = $('.lifeline__progress', root);
  const stageX = { jauniklis: 120, suauges: 500, senjoras: 880 };
  // Dash offset so the drawn line ends exactly at the stage node.
  const fractionAt = x => {
    const len = progress.getTotalLength();
    let lo = 0, hi = len;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (progress.getPointAtLength(mid).x < x) lo = mid; else hi = mid; }
    return lo / len;
  };
  const state = () => ({ a: $('input[name="gyvunas"]:checked', root).value, s: $('input[name="etapas"]:checked', root).value });
  const render = (animate = true) => {
    const { a, s } = state();
    progress.style.setProperty('--off', String(1 - fractionAt(stageX[s])));
    animate ? swap(panel, explorerPanel(a, s)) : (panel.innerHTML = explorerPanel(a, s));
    root.dataset.selAnimal = a; root.dataset.selStage = s;
  };
  const choose = (animal, stage) => {
    if (animal && CARE[animal]) $(`#a-${animal}`, root).checked = true;
    if (stage && CARE.suo[stage]) $(`#s-${stage}`, root).checked = true;
  };
  root.addEventListener('change', () => render());
  choose(params.get('gyvunas'), params.get('etapas'));
  render(false);
  $$('a[data-animal]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    choose(a.dataset.animal);
    render();
    history.replaceState(null, '', `?gyvunas=${a.dataset.animal}#gyvenimo-linija`);
    root.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    $(`#a-${a.dataset.animal}`, root).focus({ preventScroll: true });
  }));
})();

// Services index photo peek (desktop, fine pointer)
(() => {
  const index = $('[data-svc-index]');
  const imgs = $$('.svc-peek img');
  if (!index || !imgs.length) return;
  const show = i => imgs.forEach((img, j) => { img.classList.toggle('is-active', j === i); img.classList.remove('is-default'); });
  $$('a[data-peek]', index).forEach(a => {
    a.addEventListener('mouseenter', () => show(Number(a.dataset.peek)));
    a.addEventListener('focus', () => show(Number(a.dataset.peek)));
  });
})();

// Services page: highlight the section in view in the sticky sub-navigation
(() => {
  const links = $$('.subnav a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = Object.fromEntries(links.map(a => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); byId[e.target.id]?.setAttribute('aria-current', 'true'); }
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('.svc[id]').forEach(s => io.observe(s));
})();

// Pricing: diacritic-insensitive search + category filter, state in the URL
(() => {
  const root = $('[data-pricing]');
  if (!root) return;
  const input = $('#kainu-paieska', root);
  const buttons = $$('.price-cats button', root);
  const rows = $$('.price-row', root);
  const groups = $$('.price-group', root);
  const empty = $('[data-price-empty]', root);
  const count = $('[data-price-count]', root);
  const norm = s => s.toLocaleLowerCase('lt').normalize('NFD').replace(/[̀-ͯ]/g, '');
  rows.forEach(r => { r.dataset.search = norm(r.textContent); });
  let cat = buttons.some(b => b.dataset.cat === params.get('k')) ? params.get('k') : 'visos';
  const apply = () => {
    const q = norm(input.value.trim());
    let shown = 0;
    rows.forEach(r => {
      const ok = (cat === 'visos' || r.dataset.cat === cat) && (!q || r.dataset.search.includes(q));
      r.hidden = !ok; if (ok) shown++;
    });
    groups.forEach(g => { g.hidden = !$$('.price-row:not([hidden])', g).length; });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    empty.hidden = shown > 0;
    count.textContent = shown === PRICES.length ? `Rodomos visos ${shown} paslaugos` : `Rasta: ${shown}`;
    const u = new URLSearchParams();
    if (input.value.trim()) u.set('q', input.value.trim());
    if (cat !== 'visos') u.set('k', cat);
    history.replaceState(null, '', u.toString() ? `?${u}` : location.pathname);
  };
  input.value = params.get('q') || '';
  input.addEventListener('input', apply);
  buttons.forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; apply(); }));
  root.addEventListener('submit', e => e.preventDefault());
  apply();
})();

// Visit preparation
(() => {
  const root = $('[data-prep]');
  if (!root) return;
  const panel = $('[data-prep-panel]', root);
  const pick = params.get('tipas');
  if (pick && $(`#t-${pick}`, root)) $(`#t-${pick}`, root).checked = true;
  const render = animate => {
    const id = $('input[name="tipas"]:checked', root).value;
    animate ? swap(panel, prepPanel(id)) : (panel.innerHTML = prepPanel(id));
  };
  root.addEventListener('change', () => {
    render(true);
    history.replaceState(null, '', `?tipas=${$('input[name="tipas"]:checked', root).value}`);
  });
  if (pick) render(false);
})();

// FAQ: open the answer named in the URL hash
(() => {
  const open = () => { const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
  open(); addEventListener('hashchange', open);
})();

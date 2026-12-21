// VETORA site behaviour. Each feature initialises only when its markup exists.
import { CARE, HOURS, PREP, SERVICES, PRICES, PRICE_SYNONYMS } from './data.js';
import { explorerPanel, prepPanel, regCard, prepMail, visitService, openStatus, hoursText, upcomingExceptions } from './render.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
// URL input is never trusted: a parameter counts only if it is on the list; a broken #fragment is simply no fragment.
const allowed = (name, list) => { const v = params.get(name); return list.includes(v) ? v : null; };
const hashTarget = () => { try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; } };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

// Mobile navigation (open and close use the same CSS transition)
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
  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const show = () => {
    const s = openStatus();
    $$('[data-open-status]').forEach(el => { set(el, s.text); el.dataset.state = s.open ? 'open' : 'closed'; el.classList.add('status'); });
    $$('.hours tr').forEach(tr => {
      const now = tr.dataset.day === String(s.today.day);
      tr.classList.toggle('is-today', now);
      set($('td', tr), hoursText(now ? s.today : HOURS.find(h => String(h.day) === tr.dataset.day))); // back to the usual hours once the holiday is over
    });
    const soon = upcomingExceptions();
    $$('[data-holiday-hours]').forEach(el => { el.hidden = !soon.length; if (soon.length) set(el, `Pakeistas darbo laikas: ${soon.map(t => t[0].toLowerCase() + t.slice(1)).join('; ')}.`); });
  };
  (function tick() { show(); setTimeout(tick, 60000 - Date.now() % 60000); })(); // on every full minute
  document.addEventListener('visibilitychange', () => { if (!document.hidden) show(); }); // a tab left open overnight
})();

// [DEMO] Call links open the notice instead of the dialler; closing it returns the focus to the link.
(() => {
  const box = $('#demo-skambutis');
  if (!box?.showModal) return;
  document.addEventListener('click', e => { if (e.target.closest('a[href="#demo-skambutis"]')) { e.preventDefault(); box.showModal(); } });
})();

// Life-line explorer – signature interaction.
// The line moves to the stage (CSS, 400ms, retargets on rapid clicks), then the active node expands (CSS delay).
// Text updates immediately so the latest selection always wins; only the care list gets a short settle.
(() => {
  const root = $('[data-explorer]');
  if (!root) return;
  const panel = $('[data-ex-panel]', root);
  const progress = $('.lifeline__progress', root);
  const stageX = { jauniklis: 120, suauges: 500, senjoras: 880 };
  // Stage photo (animal × stage): the new photo wipes in over the previous one, in the direction the line moved.
  const photoBox = $('[data-ex-photo]', root);
  const ALT = {
    'suo-jauniklis': 'Rudas šuniukas smalsiai žiūri į kamerą',
    'suo-suauges': 'Suaugęs terjeras ramiai guli namuose',
    'suo-senjoras': 'Senas šuo pražilusiu snukiu',
    'kate-jauniklis': 'Dryžuotas kačiukas guli ant kilimo',
    'kate-suauges': 'Trispalvė katė sėdi kambaryje',
    'kate-senjoras': 'Vyresnė ruda katė prisimerkusi ilsisi',
    'triusis-jauniklis': 'Jaunas pilkas triušiukas',
    'triusis-suauges': 'Suaugęs rusvas triušis žolėje',
    'triusis-senjoras': 'Jūrų kiaulytė ant šieno',
  };
  const ORDER = ['jauniklis', 'suauges', 'senjoras'];
  let shown = 'suo-suauges';
  const showPhoto = async (a, s, animate) => {
    const key = `${a}-${s}`;
    if (!photoBox || key === shown || !ALT[key]) return;
    const back = shown.split('-')[0] === a && ORDER.indexOf(s) < ORDER.indexOf(shown.split('-')[1]);
    shown = key;
    const img = new Image(1200, 800);
    img.srcset = [480, 800, 1200].map(w => `assets/img/etapas-${key}-${w}.webp ${w}w`).join(', ');
    img.sizes = '(min-width: 1024px) 38vw, 92vw';
    img.src = `assets/img/etapas-${key}-1200.webp`;
    img.alt = ALT[key];
    try { await img.decode(); } catch { /* show anyway */ }
    if (shown !== key) return; // a newer choice won
    photoBox.append(img);
    const prev = [...photoBox.children].filter(i => i !== img);
    const done = () => prev.forEach(i => i.remove());
    if (!animate || reduceMotion.matches) return done();
    const from = back ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    img.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, easing: EASE_OUT }).finished.then(done, done);
  };
  // The line draws once from the start to the chosen stage when the explorer first comes into view.
  let drawn = reduceMotion.matches || !('IntersectionObserver' in window);
  if (!drawn) {
    progress.style.setProperty('--x', '0%');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect(); drawn = true;
      progress.classList.add('is-drawing');
      progress.addEventListener('transitionend', () => progress.classList.remove('is-drawing'), { once: true });
      requestAnimationFrame(() => setLine(state().s));
    }, { threshold: 0.4 });
    io.observe($('.lifeline', root));
  }
  // The drawn part is clipped at the stage's x position, so it ends exactly at the node.
  const setLine = s => progress.style.setProperty('--x', `${stageX[s] / 10}%`);
  let settle;
  const state = () => ({ a: $('input[name="gyvunas"]:checked', root).value, s: $('input[name="etapas"]:checked', root).value });
  const render = (animate = true) => {
    const { a, s } = state();
    if (drawn) setLine(s);
    showPhoto(a, s, animate);
    panel.innerHTML = explorerPanel(a, s);
    root.dataset.selAnimal = a; root.dataset.selStage = s;
    settle?.cancel();
    const list = $('.ex-panel__list', panel);
    if (animate && list && !reduceMotion.matches) settle = list.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: EASE_OUT });
  };
  const persist = () => { const { a, s } = state(); history.replaceState(null, '', `?gyvunas=${a}&etapas=${s}${location.hash}`); };
  const choose = (animal, stage) => {
    if (animal) $(`#a-${animal}`, root).checked = true;
    if (stage) $(`#s-${stage}`, root).checked = true;
  };
  root.addEventListener('change', () => { render(); persist(); });
  choose(allowed('gyvunas', Object.keys(CARE)), allowed('etapas', Object.keys(CARE.suo)));
  render(false);
  $$('a[data-animal], a[data-stage]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    choose(a.dataset.animal, a.dataset.stage);
    render();
    history.replaceState(null, '', `?gyvunas=${state().a}&etapas=${state().s}#gyvenimo-linija`);
    root.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    $(a.dataset.animal ? `#a-${a.dataset.animal}` : `#s-${a.dataset.stage}`, root).focus({ preventScroll: true });
  }));
})();

// Services index photo peek (desktop). The incoming photo wipes over the outgoing one, which stays fully
// visible underneath until covered – no background flash. Interruptions stack the newest photo on top.
(() => {
  const index = $('[data-svc-index]');
  const imgs = $$('.svc-peek img');
  if (!index || !imgs.length) return;
  let current = 0, z = 1, anim;
  imgs.forEach((img, j) => { img.style.zIndex = j === 0 ? '1' : '0'; img.style.clipPath = j === 0 ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)'; });
  const show = i => {
    if (i === current || !imgs[i]) return;
    const prev = current; current = i;
    const img = imgs[i];
    img.style.zIndex = String(++z);
    img.style.clipPath = 'inset(0 0 0 0)';
    if (reduceMotion.matches) { hideExcept(i); return; }
    anim = img.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 240, easing: EASE_OUT });
    anim.onfinish = () => { if (current === i) hideExcept(i, prev); };
  };
  const hideExcept = i => imgs.forEach((img, j) => { if (j !== i) img.style.clipPath = 'inset(100% 0 0 0)'; });
  // Hidden (clipped) lazy images are never fetched; load them once the list is approached so the first wipe has a photo.
  const preload = () => imgs.forEach(img => { img.loading = 'eager'; });
  index.addEventListener('pointerenter', preload, { once: true });
  index.addEventListener('focusin', preload, { once: true });
  $$('a[data-peek]', index).forEach(a => {
    const i = Number(a.dataset.peek);
    a.addEventListener('mouseenter', () => show(i));
    a.addEventListener('focus', () => show(i));
  });
})();

// Services page: highlight the section in view in the sticky sub-navigation
(() => {
  const links = $$('.subnav a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const list = $('.subnav ul');
  const byId = Object.fromEntries(links.map(a => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.removeAttribute('aria-current'));
    const cur = byId[e.target.id];
    cur?.setAttribute('aria-current', 'true');
    if (cur && list.scrollWidth > list.clientWidth) list.scrollTo({ left: cur.offsetLeft - 48, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('.svc[id]').forEach(s => io.observe(s));
  // Back at the top no section is in view: clear the mark and return the list to its start.
  addEventListener('scroll', () => {
    if (scrollY > 40 || !$('.subnav a[aria-current]')) return;
    links.forEach(l => l.removeAttribute('aria-current')); list.scrollTo({ left: 0 });
  }, { passive: true });
})();

// Pricing: diacritic-insensitive search with Lithuanian stems and synonyms + category filter, state in the URL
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
  const ENDINGS = ['iams', 'iems', 'ams', 'ems', 'oms', 'ius', 'ais', 'ys', 'us', 'as', 'is', 'es', 'os', 'ai', 'ei', 'ui', 'iu', 'a', 'e', 'i', 'o', 'u', 'y'];
  const stem = w => { for (const e of ENDINGS) if (w.endsWith(e) && w.length - e.length >= 4) return w.slice(0, -e.length); return w; };
  // Each query word must match the row text (as written or as a stem) or one of its synonyms.
  const alternatives = w => {
    const s = stem(w), out = new Set([w, s]);
    for (const [key, alts] of Object.entries(PRICE_SYNONYMS)) if (s.startsWith(key) || key.startsWith(s) && s.length >= 4) alts.forEach(x => out.add(x));
    return [...out];
  };
  rows.forEach(r => { r.dataset.search = norm($('.price-row__name', r).textContent); }); // name only: the prep link text must not match searches
  let cat = allowed('k', buttons.map(b => b.dataset.cat)) || 'visos';
  const matches = (r, words) => words.every(w => alternatives(w).some(x => x.startsWith('k:') ? r.dataset.cat === x.slice(2) : r.dataset.search.includes(x)));
  const apply = () => {
    const words = norm(input.value.trim()).split(/[\s,]+/).filter(Boolean);
    let shown = 0;
    rows.forEach(r => {
      const ok = (cat === 'visos' || r.dataset.cat === cat) && (!words.length || matches(r, words));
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
  input.value = (params.get('q') || '').slice(0, 80);
  input.addEventListener('input', apply);
  buttons.forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; apply(); }));
  root.addEventListener('submit', e => e.preventDefault());
  apply();
})();

// Visit preparation: a coloured marker slides to the chosen visit type (CSS transform, 180ms);
// the instruction sheet stays in place and its text updates immediately.
(() => {
  const root = $('[data-prep]');
  if (!root) return;
  const panel = $('[data-prep-panel]', root);
  const card = $('[data-reg-card]', root);
  const seg = $('.prep-types .seg', root);
  const marker = document.createElement('span');
  marker.className = 'prep-marker'; marker.setAttribute('aria-hidden', 'true');
  seg.prepend(marker); seg.classList.add('has-marker');
  const pick = allowed('tipas', PREP.map(p => p.id));
  if (pick) $(`#t-${pick}`, root).checked = true;
  const place = () => {
    const input = $('input[name="tipas"]:checked', root);
    const label = $(`label[for="${input.id}"]`, root);
    marker.style.transform = `translateY(${label.offsetTop}px)`;
    marker.style.height = `${label.offsetHeight}px`;
    marker.classList.toggle('is-urgent', input.value === 'skubu');
  };
  const type = () => $('input[name="tipas"]:checked', root).value;
  let service = allowed('paslauga', SERVICES.map(s => s.id)); // where the visitor came from; kept only while it matches the visit type
  const barMail = $('[data-testid="callbar-mail"]');
  const phone = matchMedia('(max-width: 1023px)');
  const render = () => {
    const id = type();
    if (!visitService(id, service)) service = null;
    card.innerHTML = regCard(id, service);
    panel.innerHTML = prepPanel(id);
    if (barMail) { // call bar: same e-mail as the card; urgent = phone only
      const mail = prepMail(id, service).replace(/&amp;/g, '&');
      barMail.hidden = !mail;
      if (mail) barMail.href = mail;
    }
    place();
  };
  root.addEventListener('change', () => {
    service = null; // a type chosen by hand replaces the service context
    render();
    history.replaceState(null, '', `?tipas=${type()}`);
  });
  // Phones: preparation sits below the list, so a tapped choice (not arrow keys) brings it into view; the call bar then carries both actions.
  $('.prep-types', root).addEventListener('click', e => {
    if (!phone.matches || !e.target.closest('label')) return;
    requestAnimationFrame(() => panel.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' }));
  });
  addEventListener('resize', place);
  if (pick) render(); else place();
  // #registracija opens on the card, #pasiruosimas on the preparation (their content is rendered here, so land again after it).
  const anchor = hashTarget();
  const target = anchor && root.contains(anchor) ? anchor : null;
  if (target && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    const land = () => target.scrollIntoView({ block: 'start', behavior: 'instant' });
    land();
    document.fonts?.ready.then(() => { if (scrollY) land(); }); // font swap may move the sheet
  }
  requestAnimationFrame(() => marker.classList.add('is-ready')); // no slide on first paint
})();

// FAQ: open the answer named in the URL hash
(() => {
  const open = () => { const d = hashTarget(); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
  open(); addEventListener('hashchange', open);
})();

// Desktop-only: large photos open from a slightly cropped frame once, when first seen. Phones and reduced motion: static.
(() => {
  const els = $$('.reveal');
  if (!els.length || reduceMotion.matches || !matchMedia('(min-width: 1024px)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('reveal-ready');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target;
    el.animate([{ clipPath: 'inset(7% 5% 7% 5%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: EASE_OUT });
    $('img', el)?.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 1100, easing: EASE_OUT });
    el.classList.add('is-revealed');
  }), { threshold: 0.2 });
  els.forEach(el => io.observe(el));
})();

// Call bar (phones) steps aside while the page's own registration buttons are on screen.
(() => {
  const bar = $('.callbar'), own = $('[data-own-actions]');
  if (!bar || !own || !('IntersectionObserver' in window)) return;
  const state = own.dataset.ownActions === 'register' ? 'is-call' : 'is-away'; // hero without a phone button keeps the call in the bar
  new IntersectionObserver(([e]) => bar.classList.toggle(state, e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe(own);
})();

// Lists that scroll sideways on phones: while items remain, fade the edge and show a chevron (CSS .has-more).
$$('.scroll-cue > :first-child').forEach(list => {
  const cue = () => list.classList.toggle('has-more', list.scrollLeft + list.clientWidth < list.scrollWidth - 4);
  list.addEventListener('scroll', cue, { passive: true }); addEventListener('resize', cue); document.fonts?.ready.then(cue); cue();
});

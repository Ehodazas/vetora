// Pure HTML-string renderers shared by the browser and scripts/build.mjs (prerender = no layout shift, works without JS).
import { CARE, SERVICES, PRICES, PRICE_CATEGORIES, PREP, HOURS, HOURS_EXCEPTIONS, CLINIC, STAGES, priceFrom, repRow } from './data.js';

const svc = id => SERVICES.find(s => s.id === id);

export function explorerPanel(animal, stage) {
  const c = CARE[animal][stage];
  const st = STAGES.find(s => s.id === stage);
  return `<div class="ex-panel__head">
      <h3 class="ex-panel__title">${st.label}</h3>
      <p class="ex-panel__age">${c.age}</p>
      <p class="ex-panel__lead">${c.lead}</p>
    </div>
    <ul class="ex-panel__list" role="list">
      ${c.items.map(i => `<li class="ex-item">
        <h4 class="ex-item__t">${i.t}</h4>
        <p class="ex-item__d">${i.d}</p>
        <a class="ex-item__link" href="paslaugos.html#${i.s}">${svc(i.s).name}</a>
      </li>`).join('')}
    </ul>
    <div class="ex-next" data-testid="explorer-next">
      <a href="vizitas.html?tipas=apziura#pasiruosimas">Kaip pasiruošti apžiūrai</a>
      <a href="${animal === 'triusis' ? 'kainos.html?q=triu%C5%A1' : 'kainos.html?k=profilaktika'}">${animal === 'triusis' ? 'Triušių ir graužikų kainos' : 'Profilaktikos kainos'}</a>
      <a class="btn btn--primary" href="${CLINIC.phoneHref}">Skambinti ir užsiregistruoti</a>
    </div>`;
}

// Duration only where the visit-preparation data describes exactly this kind of visit; surgery has no fixed duration.
const prepMeta = p => {
  const v = p.prep && PREP.find(x => x.id === p.prep);
  if (!v) return '';
  const dur = v.id !== 'operacija' && v.duration ? `<span class="price-row__dur">${v.rowDuration || v.duration}</span>` : '';
  return `<span class="price-row__meta">${dur}<a href="vizitas.html?tipas=${v.id}#pasiruosimas" data-testid="price-prep">Kaip pasiruošti</a></span>`;
};

export function priceRows() {
  return PRICE_CATEGORIES.map(cat => `<section class="price-group" data-cat="${cat.id}" aria-labelledby="k-${cat.id}">
    <h2 class="price-group__title" id="k-${cat.id}">${cat.label}</h2>
    <ul class="price-list" role="list">
      ${PRICES.filter(p => p.k === cat.id).map(p => `<li class="price-row" data-testid="price-row" data-cat="${p.k}"><span class="price-row__main"><span class="price-row__name">${p.n}</span>${prepMeta(p)}</span><span class="price-row__price">${p.p}</span></li>`).join('')}
    </ul>
  </section>`).join('');
}

// The service a visitor came from; ignored unless it belongs to the chosen visit type.
export const visitService = (id, serviceId) => SERVICES.find(s => s.id === serviceId && s.visit === id);

// Pre-filled e-mail: an enquiry the visitor sends, not a booking. Urgent visits have none (phone only).
export function prepMail(id, serviceId) {
  const v = PREP.find(p => p.id === id);
  if (!v || v.urgent) return '';
  const svcFor = visitService(id, serviceId);
  const subject = svcFor ? `Vizitas: ${svcFor.name} (${v.label.toLowerCase()})` : `Vizitas: ${v.label}`;
  const body = `Laba diena,\n\nnorėčiau užsiregistruoti vizitui: ${v.label.toLowerCase()}.\n${svcFor ? `Paslauga: ${svcFor.name}\n` : ''}Gyvūnas (rūšis, amžius):\nTinkamos dienos ir laikas:\nTelefonas:\n\nAčiū`;
  return `mailto:${CLINIC.email}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}`;
}

// Registration button of a service section: opens the wizard on its result, with the service kept.
export function serviceActions(id) {
  const s = SERVICES.find(x => x.id === id);
  const prices = id === 'mazieji' ? ['kainos.html?q=triu', 'Triušių ir graužikų kainos'] : [`kainos.html?k=${id}`, { profilaktika: 'Profilaktikos kainos', diagnostika: 'Diagnostikos kainos', chirurgija: 'Chirurgijos kainos', odontologija: 'Dantų priežiūros kainos' }[id]];
  const to = `vizitas.html?tipas=${s.visit}&amp;paslauga=${s.id}`;
  return `<div class="svc__more">
        <p class="svc__register"><a class="btn btn--primary" href="${to}#registracija" data-testid="svc-register">${s.cta}</a><span class="cta-how">Telefonu arba el. paštu</span></p>
        <p class="svc__links"><a href="${prices[0]}">${prices[1]}</a><a href="${to}#pasiruosimas">Kaip pasiruošti</a></p>
      </div>`;
}

// Registration card: what the visit is and how to register. Urgent: phone only.
export function regCard(id, serviceId) {
  const v = PREP.find(p => p.id === id);
  if (v.urgent) {
    return `<div data-testid="prep-urgent">
      <h2 class="reg-card__title">Skubiu atveju skambinkite</h2>
      <p class="reg-card__meta">Paskambinkite prieš atvykdami, kad gydytojas galėtų jūsų laukti.</p>
      <div class="prep-actions"><a class="btn btn--primary" href="${CLINIC.phoneHref}" data-testid="prep-call">Skambinti ${CLINIC.phone}</a></div>
      <p class="reg-card__note">Demonstracinis numeris, neveikia. <a href="skubi-pagalba.html">Kada skambinti nedelsiant ir ką daryti pakeliui</a></p>
    </div>`;
  }
  const svcFor = visitService(id, serviceId);
  return `<h2 class="reg-card__title">Registruokitės telefonu arba el. paštu</h2>
    <p class="reg-card__meta">Vizitas: <strong data-testid="reg-type">${v.label}</strong>${svcFor ? `<br><span data-testid="prep-service">Paslauga: <strong>${svcFor.name}</strong></span>` : ''}</p>
    <div class="prep-actions">
      <a class="btn btn--primary" href="${CLINIC.phoneHref}" data-testid="prep-call">Skambinti</a>
      <a class="btn btn--quiet" href="${prepMail(id, serviceId)}" data-testid="prep-mail">Rašyti el. laišką</a>
    </div>
    <p class="reg-card__note">Registratūra dirba I–V 8–20, VI 9–15 val., per šventes nedirba. Vizito laiką suderinsite su registratūra.</p>`;
}

// Preparation for the chosen visit type; follows the registration card.
export function prepPanel(id) {
  const v = PREP.find(p => p.id === id);
  if (v.urgent) return `<h2 class="prep-panel__head">Skubiam vizitui nesiruoškite</h2><p class="prep-panel__title">Pirmiausia paskambinkite. <a href="skubi-pagalba.html">Ką daryti pakeliui į kliniką</a></p>`;
  return `<h2 class="prep-panel__head">Kaip pasiruošti <span class="prep-panel__title">${v.label}</span></h2>
    <p class="prep-panel__dur">${v.duration}</p>
    <ol class="prep-steps">${v.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
}

export function hoursTable() {
  return `<table class="hours" data-testid="hours-table">
    <caption class="sr-only">Darbo laikas</caption>
    <tbody>${HOURS.map(h => `<tr data-day="${h.day}"><th scope="row">${h.label}</th><td>${hoursText(h)}</td></tr>`).join('')}</tbody>
  </table>`;
}

// Open-now status for a given Date (evaluated in Europe/Vilnius).
// Calendar date and clock in Lithuania, whatever the visitor's time zone (summer time included).
function vilniusNow(now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vilnius', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(now).map(x => [x.type, x.value]));
  return { date: new Date(Date.UTC(+p.year, p.month - 1, +p.day)), mins: Number(p.hour) * 60 + Number(p.minute) };
}
const addDays = (d, n) => new Date(d.getTime() + n * 864e5); // dates are UTC midnights: no clock changes involved
function easterSunday(y) { // Gregorian computus
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1));
}
// Hours of one calendar day (UTC midnight) with the exception that applies to it, if any.
export function hoursOn(date) {
  const iso = date.toISOString().slice(0, 10), week = HOURS.find(h => h.day === date.getUTCDay()), y = date.getUTCFullYear();
  const x = HOURS_EXCEPTIONS.find(e => e.date === iso) || HOURS_EXCEPTIONS.find(e => e.date === iso.slice(5) || ('easter' in e && +addDays(easterSunday(y), e.easter) === +date));
  if (!x) return week;
  if (x.open) return { ...week, open: x.open, close: x.close, exception: x.label };
  if (!week.open) return week; // a day off stays a day off
  if (x.close) return { ...week, close: x.close < week.close ? x.close : week.close, exception: x.label };
  return { ...week, open: null, close: null, exception: x.label };
}
const MONTHS = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'];
const clock = t => t.replace(/^0/, '');
export const hoursText = h => h.open ? `${clock(h.open)}–${h.close}` : 'Nedirbame';

export function openStatus(now = new Date()) {
  const { date, mins } = vilniusNow(now);
  const toMin = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const today = hoursOn(date);
  if (today.open && mins >= toMin(today.open) && mins < toMin(today.close)) return { open: true, today, text: `Dabar atidaryta, iki ${clock(today.close)}` };
  if (today.open && mins < toMin(today.open)) return { open: false, today, text: `Šiuo metu uždaryta, atidarysime ${clock(today.open)}` };
  const closed = !today.open && today.exception ? `Šiandien nedirbame (${today.exception})` : 'Šiuo metu uždaryta';
  for (let i = 1; i <= 31; i++) {
    const d = addDays(date, i), h = hoursOn(d);
    if (h.open) return { open: false, today, text: `${closed}, atidarysime ${i === 1 ? 'rytoj' : i < 7 ? h.label.toLowerCase().replace(/is$/, 'į') : `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} d.`} ${clock(h.open)}` };
  }
  return { open: false, today, text: closed };
}

// Exceptions in the coming 30 days, neighbouring days with the same hours joined: „Gruodžio 24–26 d. nedirbame“.
export function upcomingExceptions(now = new Date()) {
  const { date } = vilniusNow(now), runs = [];
  for (let i = 0; i <= 30; i++) {
    const d = addDays(date, i), h = hoursOn(d), last = runs.at(-1);
    if (!h.exception) continue;
    if (last && +addDays(last.to, 1) === +d && last.text === hoursText(h) && last.to.getUTCMonth() === d.getUTCMonth()) last.to = d;
    else runs.push({ from: d, to: d, text: hoursText(h) });
  }
  return runs.map(({ from, to, text }) => {
    const m = MONTHS[from.getUTCMonth()], days = +from === +to ? from.getUTCDate() : `${from.getUTCDate()}–${to.getUTCDate()}`;
    return `${m[0].toUpperCase()}${m.slice(1)} ${days} d. ${text === 'Nedirbame' ? 'nedirbame' : `dirbame ${text}`}`;
  });
}

// Doctor profile (clinic page): related services, registration for the first of them.
export function doctorActions(ids) {
  const list = ids.map(id => SERVICES.find(s => s.id === id)), [s] = list;
  return `<div class="profile__services"><h4>Susijusios paslaugos</h4><p>${list.map(x => `<a href="paslaugos.html#${x.id}">${x.name}</a>`).join('')}</p></div>
        <p class="profile__register"><a class="btn btn--primary" href="vizitas.html?tipas=${s.visit}&amp;paslauga=${s.id}#registracija" data-testid="doctor-register">${s.cta}</a></p>`;
}

// Home service index + photo peek. Each card shows the price of its representative procedure (repRow), named.
export function servicesIndex() {
  const photos = [...new Set(SERVICES.map(s => s.photo).filter(Boolean))]; // one image per distinct photo
  const rows = SERVICES.map(s => {
    const i = photos.indexOf(s.photo);
    return `<li class="svc-row"><a href="paslaugos.html#${s.id}"${i >= 0 ? ` data-peek="${i}"` : ''}><span class="svc-row__name">${s.name}</span><span class="svc-row__short">${s.short}</span><span class="svc-row__from"><span data-testid="svc-from" data-service="${s.id}">${repRow(s.id).p}</span><span class="svc-row__what">${repRow(s.id).n.replace(/ \(.*\)$/, '').replace(/^./, c => c.toLowerCase())}</span></span></a></li>`;
  }).join('\n');
  const imgs = photos.map(p => `<img src="assets/img/${p}-800.webp"${(pos => pos ? ` style="object-position: ${pos}"` : '')(SERVICES.find(s => s.photo === p).photoPos)} width="1200" height="800" alt="" loading="lazy">`).join('\n');
  return `<ul class="svc-index" role="list" data-svc-index>\n${rows}\n</ul>\n<div class="svc-peek" aria-hidden="true">\n${imgs}\n<span class="photo-tag">Iliustracinė nuotrauka</span>\n</div>`;
}

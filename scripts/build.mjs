// Static build: src/pages/*.html + src/layout.html → *.html in the project root (GitHub Pages serves the root).
// Page files start with a JSON comment: <!--{"title":"…","description":"…","nav":"kainos"}-->
// Markers: <!--@explorer:animal:stage-->  <!--@prices-->  <!--@prep:id-->  <!--@hours-->  <!--@actions:service-->  and {{phone}} {{phoneHref}} {{email}} {{address}} {{mapHref}}
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

import { CLINIC } from '../js/data.js';
import { explorerPanel, priceRows, prepPanel, hoursTable, servicesIndex, prepMail, regCard, serviceActions, doctorActions } from '../js/render.js';

const layout = readFileSync('src/layout.html', 'utf8');
const NAV = [
  ['paslaugos', 'paslaugos.html', 'Paslaugos'],
  ['kainos', 'kainos.html', 'Kainos'],
  ['klinika', 'klinika.html', 'Apie kliniką'],
  ['vizitas', 'vizitas.html', 'Registracija'],
  ['kontaktai', 'kontaktai.html', 'Kontaktai'],
];

const fill = s => s
  .replace(/<!--@explorer:(\w+):(\w+)-->/g, (_, a, st) => explorerPanel(a, st))
  .replace(/<!--@prices-->/g, () => priceRows())
  .replace(/<!--@prep:(\w+)-->/g, (_, id) => prepPanel(id))
  .replace(/<!--@actions:(\w+)-->/g, (_, id) => serviceActions(id))
  .replace(/<!--@doctor:([\w,]+)-->/g, (_, ids) => doctorActions(ids.split(',')))
  .replace(/<!--@reg:(\w+)-->/g, (_, id) => regCard(id))
  .replace(/<!--@hours-->/g, () => hoursTable())
  .replace(/<!--@services-index-->/g, () => servicesIndex())
  .replace(/\{\{(phone|phoneHref|email|address|mapHref)\}\}/g, (_, k) => CLINIC[k]);

// Second call-bar action: planned visits register; the urgent page keeps its own wording; in the wizard it e-mails the chosen type.
const barAction = f => f === 'vizitas.html' ? `<a class="callbar__prep" href="${prepMail('apziura')}" data-testid="callbar-mail">Rašyti el. laišką</a>`
  : f === 'skubi-pagalba.html' ? '<a class="callbar__prep" href="vizitas.html">Pasiruošti vizitui</a>'
  : '<a class="callbar__prep" href="vizitas.html" data-testid="callbar-register">Registruotis vizitui</a>';

// [DEMO] Opened by every call link while the clinic has no real number. Without JavaScript the link's #target shows it.
const DEMO_CALL = `<dialog class="demo-call" id="demo-skambutis" aria-labelledby="demo-call-title">
  <form method="dialog">
    <h2 class="demo-call__title" id="demo-call-title">Skambutis neatliekamas</h2>
    <p>VETORA – demonstracinė klinika, jos telefono numeris išgalvotas.</p>
    <p><strong>Jei gyvūnui reikia pagalbos dabar,</strong> skambinkite savo veterinarijos klinikai arba artimiausiai budinčiai klinikai.</p>
    <button class="btn btn--primary" type="submit" autofocus>Supratau</button>
  </form>
</dialog>`;

let count = 0;
function page(f) {
  const raw = readFileSync(`src/pages/${f}`, 'utf8');
  const m = raw.match(/^<!--(\{.*?\})-->\s*/s);
  if (!m) throw new Error(`${f}: missing JSON header`);
  const meta = JSON.parse(m[1]);
  const content = raw.slice(m[0].length);
  const nav = NAV.map(([key, href, label]) => `<li><a href="${href}"${key === meta.nav ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  const html = fill(layout
    .replace('{{nav}}', nav)
    .replace(/\{\{title\}\}/g, meta.title)
    .replace(/\{\{description\}\}/g, meta.description)
    .replace(/\{\{page\}\}/g, meta.nav || f.replace('.html', ''))
    .replace('{{barAction}}', () => barAction(f))
    .replace('{{barClass}}', content.includes('data-own-actions="register"') ? ' is-call' : content.includes('data-own-actions') ? ' is-away' : '')
    .replace('{{contactCurrent}}', meta.nav === 'kontaktai' ? ' aria-current="page"' : '')
    .replace('{{demoCall}}', () => CLINIC.phoneHref.startsWith('#') ? DEMO_CALL : '')
    .replace('{{head}}', () => meta.head || '')
    .replace('{{content}}', () => content));
  for (let i = 0; ; i++) { // Windows may hold a page open for a moment (antivirus, preview server)
    try { writeFileSync(f, html); break; }
    catch (e) { if (i > 9 || !['EBUSY', 'EPERM', 'EACCES', 'UNKNOWN'].includes(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); }
  }
  count++;
}
for (const f of readdirSync('src/pages').filter(n => n.endsWith('.html'))) page(f);
console.log(`Built ${count} pages.`);

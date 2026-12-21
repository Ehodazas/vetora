// VETORA functional tests – one describe per feature in DESIGN.md "Business functionality".
import { test, expect } from '@playwright/test';
import { PRICES, SERVICES, priceFrom, priceValue } from '../js/data.js';

// ---------- Urgent care ----------
test.describe('urgent care @urgent', () => {
  test('urgent link on every page leads to the urgent page with an honest demo warning', async ({ page }) => {
    for (const p of ['', 'kainos.html', 'vizitas.html']) {
      await page.goto(p || './');
      await expect(page.getByTestId('urgent-link')).toBeVisible();
    }
    await page.getByTestId('urgent-link').click();
    await expect(page).toHaveURL(/skubi-pagalba\.html$/);
    await expect(page.getByTestId('urgent-phone')).toHaveAttribute('href', '#demo-skambutis');
    await expect(page.getByTestId('demo-warning')).toContainText(/neveikia/);
  });

  test('phone call is one tap away on mobile', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('kainos.html');
    const call = page.getByTestId('callbar-call');
    await expect(call).toBeInViewport();
    await expect(call).toHaveAttribute('href', '#demo-skambutis');
  });
});

// ---------- Open-now status (Europe/Vilnius) ----------
test.describe('opening hours @hours', () => {
  const cases = [
    ['2026-12-01T10:00:00+02:00', /Dabar atidaryta, iki 20:00/], // Tuesday
    ['2026-12-01T07:15:00+02:00', /uždaryta, atidarysime 8:00/], // Tuesday before opening
    ['2026-12-05T16:00:00+02:00', /atidarysime pirmadienį 8:00/], // Saturday after closing
    ['2026-12-06T12:00:00+02:00', /atidarysime rytoj 8:00/], // Sunday
    ['2026-12-23T21:00:00+02:00', /uždaryta, atidarysime pirmadienį 8:00/], // evening before Christmas: 24–26 closed, 27 is a Sunday
    ['2026-12-25T12:00:00+02:00', /Šiandien nedirbame \(Kalėdos\), atidarysime pirmadienį 8:00/], // Friday
    ['2026-12-31T14:59:00+02:00', /Dabar atidaryta, iki 15:00/], // shorter day
    ['2026-12-31T15:00:00+02:00', /uždaryta, atidarysime šeštadienį 9:00/], // 1 January closed
    ['2027-03-29T10:00:00+03:00', /Šiandien nedirbame \(Velykos\), atidarysime rytoj 8:00/], // Easter Monday, day after the clock change
    ['2027-06-24T10:00:00+03:00', /Šiandien nedirbame \(Joninės\), atidarysime rytoj 8:00/], // summer time
    ['2026-12-24T22:30:00Z', /Šiandien nedirbame \(Kalėdos\)/], // already 25 December in Lithuania
  ];
  for (const [time, text] of cases) {
    test(`status at ${time}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(time));
      await page.goto('kontaktai.html');
      await expect(page.locator('.page-head__intro[data-open-status]')).toHaveText(text);
    });
  }
  test('holidays: notice, table row and Lithuanian time for a visitor abroad', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL, timezoneId: 'America/New_York' });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date('2026-12-24T22:30:00Z')); // 24 December in New York, 25 December in Vilnius
    await page.goto('kontaktai.html');
    await expect(page.locator('.page-head__intro[data-open-status]')).toHaveText(/Kalėdos.*pirmadienį 8:00/);
    await expect(page.getByTestId('hours-table').locator('tr.is-today')).toHaveText(/Penktadienis.*Nedirbame/);
    await expect(page.getByTestId('holiday-hours')).toHaveText('Pakeistas darbo laikas: gruodžio 25–26 d. nedirbame; gruodžio 31 d. dirbame 8:00–15:00; sausio 1 d. nedirbame.');
    await page.clock.setFixedTime(new Date('2027-09-15T10:00:00Z'));
    await page.reload();
    await expect(page.getByTestId('holiday-hours')).toBeHidden();
    await ctx.close();
  });
  test('today is highlighted in the hours table', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-02T12:00:00+02:00')); // Wednesday
    await page.goto('kontaktai.html');
    await expect(page.getByTestId('hours-table').locator('tr.is-today th')).toHaveText('Trečiadienis');
  });
});

// ---------- Life-line explorer ----------
test.describe('life-line explorer @explorer', () => {
  test('animal + stage show the matching care and move the line', async ({ page }) => {
    await page.goto('./');
    const panel = page.getByTestId('explorer-panel');
    await expect(panel).toContainText('Maždaug 1–7 metai');
    const offBefore = await page.locator('.lifeline__progress').evaluate(e => getComputedStyle(e).clipPath);
    await page.locator('label[for="a-kate"]').click();
    await page.locator('label[for="s-senjoras"]').click();
    await expect(panel).toContainText('Nuo maždaug 10 metų');
    await expect(panel).toContainText('Kraujospūdis');
    await expect(page.locator('[data-ex-photo] img').last()).toHaveAttribute('src', /etapas-kate-senjoras/);
    await expect.poll(() => page.locator('.lifeline__progress').evaluate(e => getComputedStyle(e).clipPath)).not.toBe(offBefore);
    await expect(panel.getByRole('link').first()).toHaveAttribute('href', /paslaugos\.html#/);
  });

  test('after choosing animal and age the next steps lead to prep, prices and a call', async ({ page }) => {
    await page.goto('?gyvunas=triusis&etapas=senjoras');
    const next = page.getByTestId('explorer-next');
    await expect(next.getByRole('link', { name: 'Kaip pasiruošti apžiūrai' })).toHaveAttribute('href', 'vizitas.html?tipas=apziura#pasiruosimas');
    await expect(next.getByRole('link', { name: 'Triušių ir graužikų kainos' })).toHaveAttribute('href', /kainos\.html\?q=/);
    await expect(next.getByRole('link', { name: /Skambinti/ })).toHaveAttribute('href', '#demo-skambutis');
    await next.getByRole('link', { name: 'Triušių ir graužikų kainos' }).click();
    await expect(page.locator('[data-testid="price-row"]:visible').first()).toContainText(/Triuš/);
  });

  test('URL preselects animal and stage', async ({ page }) => {
    await page.goto('?gyvunas=kate&etapas=jauniklis');
    await expect(page.locator('#s-jauniklis')).toBeChecked();
    await expect(page.getByTestId('explorer-panel')).toContainText('Kačiukas');
  });

  test('keyboard: stages are reachable with arrow keys', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop keyboard');
    await page.goto('./');
    await page.locator('#s-suauges').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#s-senjoras')).toBeChecked();
    await expect(page.getByTestId('explorer-panel')).toContainText('Apžiūra kas 6 mėnesius');
  });
});

// ---------- Services page ----------
test.describe('services @services', () => {
  test('anchor navigation reaches each of the 5 sections', async ({ page }) => {
    await page.goto('paslaugos.html');
    await expect(page.getByTestId('service')).toHaveCount(5);
    for (const id of ['profilaktika', 'diagnostika', 'chirurgija', 'odontologija', 'mazieji']) {
      await page.locator(`.subnav a[href="#${id}"]`).click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test('home service list links to the matching section', async ({ page }) => {
    await page.goto('./');
    await page.locator('.svc-index a[href="paslaugos.html#odontologija"]').click();
    await expect(page).toHaveURL(/paslaugos\.html#odontologija$/);
    await expect(page.locator('#odontologija h2')).toBeInViewport();
  });
});

// ---------- Pricing ----------
test.describe('pricing @pricing', () => {
  const visibleNames = page => page.locator('[data-testid="price-row"]:visible .price-row__name').allTextContents();

  test('search ignores diacritics and case', async ({ page }) => {
    await page.goto('kainos.html');
    await page.getByTestId('price-search').fill('SUNS');
    const names = await visibleNames(page);
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.toLowerCase()).toContain('šuns');
    await expect(page).toHaveURL(/\?q=SUNS/);
  });

  test('category filter shows only that category and is kept in the URL', async ({ page }) => {
    await page.goto('kainos.html');
    await page.getByRole('button', { name: 'Chirurgija' }).click();
    await expect(page.getByRole('button', { name: 'Chirurgija' })).toHaveAttribute('aria-pressed', 'true');
    const rows = page.locator('[data-testid="price-row"]:visible');
    expect(await rows.count()).toBeGreaterThan(0);
    for (const r of await rows.all()) await expect(r).toHaveAttribute('data-cat', 'chirurgija');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Chirurgija' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('no match shows the phone fallback', async ({ page }) => {
    await page.goto('kainos.html?q=akupunktura');
    await expect(page.getByTestId('price-empty')).toBeVisible();
    await expect(page.getByTestId('price-empty').getByRole('link')).toHaveAttribute('href', '#demo-skambutis');
    await page.getByTestId('price-search').fill('');
    await expect(page.getByTestId('price-empty')).toBeHidden();
    await expect(page.getByTestId('price-count')).toContainText('visos');
  });
});

// ---------- Visit preparation ----------
test.describe('visit preparation @prep', () => {
  test('choosing a visit type shows its steps and a prefilled e-mail', async ({ page }) => {
    await page.goto('vizitas.html');
    await page.locator('label[for="t-operacija"]').click();
    const panel = page.getByTestId('prep-panel');
    await expect(panel).toContainText('pasakys gydytojas');
    await expect(panel).toContainText('Triušių ir graužikų');
    await expect(panel).not.toContainText(/\d+\s*val\. nevalg/); // no universal fasting rule
    const mail = await page.getByTestId('prep-mail').getAttribute('href');
    expect(decodeURIComponent(mail)).toContain('Vizitas: Operacija ar procedūra su anestezija');
    await expect(page.getByTestId('prep-call')).toHaveAttribute('href', '#demo-skambutis');
    await expect(page).toHaveURL(/\?tipas=operacija/);
  });

  test('urgent choice shows only the phone route', async ({ page }) => {
    await page.goto('vizitas.html');
    await page.locator('label[for="t-skubu"]').click();
    await expect(page.getByTestId('prep-urgent')).toBeVisible();
    await expect(page.getByTestId('prep-mail')).toHaveCount(0);
  });

  test('home entry preselects the visit type', async ({ page }) => {
    await page.goto('vizitas.html?tipas=dantys');
    await expect(page.locator('#t-dantys')).toBeChecked();
    await expect(page.getByTestId('prep-panel')).toContainText('Dantų valymas ar šalinimas');
  });
});

// ---------- FAQ ----------
test.describe('faq @faq', () => {
  test('answers open and close; deep link opens the answer', async ({ page }) => {
    await page.goto('kontaktai.html');
    const first = page.getByTestId('faq').locator('details').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).not.toHaveAttribute('open', '');
    await page.goto('kontaktai.html#mokejimas');
    await expect(page.locator('#mokejimas')).toHaveAttribute('open', '');
  });
});

// ---------- Motion: reduced-motion fallback + layout stability ----------
// Required by scripts/gate.mjs whenever the source contains animations.
test.describe('motion @reduced-motion', () => {
  const MOTION_PAGES = ['', 'vizitas.html', 'paslaugos.html'];
  const scrollThrough = page => page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += Math.round(innerHeight * 0.6)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    scrollTo(0, 0);
  });

  for (const path of MOTION_PAGES) {
    test(`/${path}: reduced motion = no movement, all content visible`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path || './');
      await scrollThrough(page);
      if (path === '') { await page.locator('label[for="s-senjoras"]').click(); await expect(page.getByTestId('explorer-panel')).toContainText('Senjoras'); }
      const moving = await page.evaluate(() => document.getAnimations()
        .filter(a => a.playState === 'running' && Number(a.effect?.getTiming().duration) > 50)
        .filter(a => a.effect.getKeyframes().some(k => ['transform', 'translate', 'scale', 'rotate'].some(p => k[p] && k[p] !== 'none')))
        .map(a => a.effect.target?.outerHTML.slice(0, 80)));
      expect(moving, 'transform animations still running under reduced motion').toEqual([]);
      const hidden = await page.locator('[data-animate]').evaluateAll(els => els
        .filter(e => getComputedStyle(e).opacity !== '1' || getComputedStyle(e).visibility === 'hidden')
        .map(e => e.outerHTML.slice(0, 80)));
      expect(hidden, 'animated content must be visible without motion').toEqual([]);
    });

    test(`/${path}: no layout shift (CLS < 0.1)`, async ({ page }) => {
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
          .observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(path || './');
      await scrollThrough(page);
      expect(await page.evaluate(() => window.__cls)).toBeLessThan(0.1);
    });
  }
});

// ===== Refinement round regression tests =====
test.describe('life line interaction @explorer', () => {
  test('rapid clicks always end on the latest selection; URL keeps animal and stage', async ({ page }) => {
    await page.goto('./');
    await page.locator('label[for="a-kate"]').click();
    for (const s of ['jauniklis', 'senjoras', 'jauniklis', 'suauges']) await page.locator(`label[for="s-${s}"]`).click();
    await expect(page.locator('#s-suauges')).toBeChecked();
    await expect(page.getByTestId('explorer-panel').locator('.ex-panel__title')).toHaveText('Suaugęs');
    await expect(page.getByTestId('explorer-panel')).toContainText('Maždaug 1–10 metų');
    await expect(page).toHaveURL(/gyvunas=kate&etapas=suauges/);
    await page.reload();
    await expect(page.locator('#a-kate')).toBeChecked();
    await expect(page.locator('#s-suauges')).toBeChecked();
  });

  test('heading text updates immediately and stays put (no fade on the heading)', async ({ page }) => {
    await page.goto('./');
    const title = page.getByTestId('explorer-panel').locator('.ex-panel__title');
    const docY = () => title.evaluate(e => e.getBoundingClientRect().top + scrollY);
    const before = await docY();
    await page.locator('label[for="s-senjoras"]').click();
    await expect(title).toHaveText('Senjoras', { timeout: 150 });
    expect(await title.evaluate(e => getComputedStyle(e).opacity)).toBe('1');
    expect(Math.abs((await docY()) - before)).toBeLessThan(2);
  });

  test('line moves in 350–450ms, then the active node expands', async ({ page }) => {
    await page.goto('./');
    const t = parseFloat(await page.locator('.lifeline__progress').evaluate(e => getComputedStyle(e).transitionDuration));
    expect(t).toBeGreaterThanOrEqual(0.35); expect(t).toBeLessThanOrEqual(0.45);
    const delay = await page.locator('#s-suauges + label .stage__dot').evaluate(e => getComputedStyle(e).transitionDelay);
    expect(delay).toContain('0.36s');
  });
});

test.describe('service photo peek @services', () => {
  test('outgoing photo stays visible until covered, even when hover is interrupted', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop hover');
    await page.goto('./');
    const rows = page.locator('a[data-peek]');
    await rows.nth(0).scrollIntoViewIfNeeded();
    await rows.nth(1).hover();
    await rows.nth(2).hover(); // interrupt mid-transition
    for (let i = 0; i < 6; i++) { // some photo always covers the frame: no background flash
      const covered = await page.$$eval('.svc-peek img', imgs => imgs.some(img => /^inset\(0(px)?\)$|^inset\(0(px)? 0(px)? 0(px)? 0(px)?\)$/.test(getComputedStyle(img).clipPath) || getComputedStyle(img).clipPath === 'none'));
      expect(covered).toBe(true);
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(300);
    const top = await page.$$eval('.svc-peek img', imgs => imgs.reduce((a, b) => (+b.style.zIndex > +a.style.zIndex ? b : a)).getAttribute('src'));
    expect(top).toContain('operacine');
  });
});

test.describe('visit preparation marker @prep', () => {
  test('marker slides to the chosen type in ~180ms; sheet text updates immediately', async ({ page }) => {
    await page.goto('vizitas.html');
    const marker = page.locator('.prep-marker');
    await expect.poll(() => marker.evaluate(e => getComputedStyle(e).transitionDuration)).toContain('0.18s');
    const panel = page.getByTestId('prep-panel');
    const docTop = () => panel.evaluate(e => e.getBoundingClientRect().top + scrollY);
    const before = await docTop();
    await page.locator('label[for="t-tyrimai"]').click();
    await expect(panel).toContainText('Kraujo, šlapimo tyrimai, echoskopija ar rentgenas', { timeout: 150 });
    expect(await panel.evaluate(e => getComputedStyle(e).opacity)).toBe('1');
    expect(Math.abs((await docTop()) - before)).toBeLessThan(2);
    await expect.poll(async () => {
      const [m, l] = await Promise.all([marker.boundingBox(), page.locator('label[for="t-tyrimai"]').boundingBox()]);
      return Math.abs(m.y - l.y);
    }, { timeout: 1000 }).toBeLessThan(2);
    await page.locator('label[for="t-skubu"]').click();
    await expect(marker).toHaveClass(/is-urgent/);
  });

  test('keyboard: arrows change the visit type', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop keyboard');
    await page.goto('vizitas.html');
    await page.locator('#t-apziura').focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#t-operacija')).toBeChecked();
    await expect(page.getByTestId('prep-panel')).toContainText('pasakys gydytojas');
  });
});

test.describe('mobile menu and hero links @navigation', () => {
  test('opening and closing use the same transition', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('./');
    const menu = page.getByTestId('nav-menu');
    const tr = await menu.evaluate(e => getComputedStyle(e).transitionProperty);
    expect(tr).toContain('opacity'); expect(tr).toContain('display');
    await page.getByTestId('nav-toggle').click();
    await expect(menu).toBeVisible();
    await expect.poll(() => menu.evaluate(e => getComputedStyle(e).opacity)).toBe('1');
    await page.getByTestId('nav-toggle').click();
    await expect(menu).toBeHidden();
  });

  test('hero: registration and prices only', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('.hero a')).toHaveText(['Registruotis vizitui', 'Paslaugų kainos']);
    await page.getByTestId('hero-prices').click();
    await expect(page).toHaveURL(/kainos\.html$/);
  });
});

test.describe('price search synonyms @pricing', () => {
  test('a price row leads to the matching visit preparation', async ({ page }) => {
    await page.goto('kainos.html?q=dant%C5%B3%20valymas');
    const row = page.locator('[data-testid="price-row"]:visible').filter({ hasText: 'Dantų valymas' });
    await expect(row).toContainText('nuo 120 €');
    await row.getByTestId('price-prep').click();
    await expect(page).toHaveURL(/vizitas\.html\?tipas=dantys/);
    await expect(page.locator('#t-dantys')).toBeChecked();
  });
  const visible = page => page.locator('[data-testid="price-row"]:visible .price-row__name').allTextContents();
  const cases = [
    ['sterilizacija', /sterilizacija|kastracija/i], ['dantys', /dant/i], ['vakcina', /vakcin/i],
    ['skiepai', /vakcin/i], ['skiepas šuniui', /šuns vakcin/i], ['čipas', /mikroschem/i], ['čipavimas', /mikroschem/i],
    ['kastracija', /kastracija|sterilizacija/i], ['kraujas', /kraujo/i], ['ultragarsas', /echoskopij|ultragars/i],
    ['peršvietimas', /rentgen/i], ['operacija', /kastracija|sterilizacija|operacij/i], ['nagai', /nagų/i],
    ['triušis', /triuš/i], ['jūrų kiaulytė', /graužik/i], ['pasiutligė', /pasiutligės/i], ['apžiūra', /apžiūra|konsultacija/i],
  ];
  for (const [q, re] of cases) {
    test(`"${q}" finds matching services`, async ({ page }) => {
      await page.goto(`kainos.html?q=${encodeURIComponent(q)}`);
      const names = await visible(page);
      expect(names.length, q).toBeGreaterThan(0);
      for (const n of names) expect(n, q).toMatch(re);
    });
  }
  test('placeholder examples all return results', async ({ page }) => {
    await page.goto('kainos.html');
    const ph = await page.getByTestId('price-search').getAttribute('placeholder');
    for (const q of ph.replace(/^Pvz\.,\s*/, '').split(/,\s*/)) {
      await page.getByTestId('price-search').fill(q);
      await expect(page.getByTestId('price-empty'), q).toBeHidden();
    }
  });
});

test.describe('call bar layout @urgent', () => {
  for (const w of [360, 390]) {
    test(`call bar fits on one line and never covers content at ${w}px`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'mobile only');
      await page.setViewportSize({ width: w, height: 760 });
      await page.goto('kontaktai.html');
      const bar = page.locator('.callbar');
      for (const a of await bar.locator('a').all()) expect((await a.boundingBox()).height).toBeLessThanOrEqual(52);
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(200);
      const last = await page.locator('.site-footer__demo').boundingBox();
      const top = (await bar.boundingBox()).y;
      expect(last.y + last.height).toBeLessThanOrEqual(top + 1);
    });
  }
});

test.describe('homepage content @services', () => {
  test('each service card shows a named representative procedure with its price-list price', async ({ page }) => {
    await page.goto('./');
    for (const s of SERVICES) {
      const row = PRICES.find(p => p.n === s.rep);
      expect(row, `rep for ${s.id} exists in the price list`).toBeTruthy();
      expect(s.match(row), `rep for ${s.id} belongs to that service`).toBe(true);
      const card = page.locator(`[data-testid="svc-from"][data-service="${s.id}"]`);
      await expect(card).toHaveText(row.p);
      await expect(card.locator('xpath=..')).toContainText(row.n.replace(/ \(.*\)$/, '').toLowerCase().slice(0, 12));
    }
  });

  test('no duplicated contact block or photo placeholders on the homepage', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('main [data-testid="hours-table"]')).toHaveCount(0);
    await expect(page.locator('main img[src$=".svg"]')).toHaveCount(0);
  });

  test('team is reachable by keyboard and links to profiles', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop keyboard');
    await page.goto('./');
    const link = page.getByTestId('team-roster').getByRole('link').first();
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/klinika\.html#ruta-vaitkute$/);
    await expect(page.locator('#ruta-vaitkute')).toBeInViewport();
  });
});

test.describe('clinic page layout @navigation', () => {
  test('starts with a large consultation photo; visit steps follow', async ({ page }) => {
    await page.goto('klinika.html');
    const photo = page.locator('.clinic-lead__photo img');
    await expect(photo).toBeInViewport({ ratio: 0.3 });
    const [p, s] = await Promise.all([photo.boundingBox(), page.getByTestId('visit-steps').boundingBox()]);
    expect(s.y).toBeGreaterThan(p.y + p.height - 1);
    await expect(page.locator('main img[src$=".svg"]')).toHaveCount(0);
  });
});

test.describe('audit follow-up @services', () => {
  test('every service preview shows its own photo, never the one of the previous service', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop hover');
    await page.goto('./');
    const top = () => page.$$eval('.svc-peek img', imgs => imgs.reduce((a, b) => (+b.style.zIndex > +a.style.zIndex ? b : a)).getAttribute('src'));
    for (const [from, to, photo] of [['diagnostika', 'chirurgija', 'operacine'], ['chirurgija', 'odontologija', 'dantu-apziura'], ['odontologija', 'chirurgija', 'operacine'], ['mazieji', 'odontologija', 'dantu-apziura']]) {
      await page.locator(`.svc-index a[href$="#${from}"]`).hover();
      await page.locator(`.svc-index a[href$="#${to}"]`).hover();
      await expect.poll(top).toContain(photo);
    }
    const srcs = await page.$$eval('.svc-peek img', i => i.map(x => x.getAttribute('src')));
    expect(new Set(srcs).size).toBe(await page.locator('.svc-index a').count());
  });

  test('clinic page keeps the fictional-team disclosure without the portrait note', async ({ page }) => {
    await page.goto('klinika.html');
    const intro = page.locator('#gydytojai .section__intro');
    await expect(intro).toContainText('išgalvoti');
    await expect(page.locator('main')).not.toContainText('Portretai bus');
  });
});


test('peek photos load once the pointer enters the service list @services', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop hover');
  await page.goto('./');
  await page.locator('.services-home').scrollIntoViewIfNeeded();
  await page.locator('.svc-index a[href$="#profilaktika"]').hover();
  await expect.poll(() => page.$$eval('.svc-peek img', i => i.every(x => x.complete && x.naturalWidth > 0)), { timeout: 5000 }).toBe(true);
});


// ---------- Planned-visit path: hero CTA, service buttons, wizard ----------
test.describe('registration CTA @cta', () => {
  for (const [w, h] of [[375, 667], [375, 812], [390, 844], [1440, 900]]) {
    test(`heading, introduction and registration share the first screen at ${w}×${h}`, async ({ page, isMobile }) => {
      test.skip(isMobile !== (w < 1024), 'matching project');
      await page.setViewportSize({ width: w, height: h });
      await page.goto('./');
      const cta = page.getByTestId('hero-cta');
      await expect(page.locator('#hero-title')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('#hero-title')).toHaveText('Veterinarijos klinika Vilniuje');
      await expect(page.locator('.hero__sub')).toBeInViewport({ ratio: 1 });
      await expect(cta).toBeInViewport({ ratio: 1 });
      await expect(cta).toHaveText('Registruotis vizitui');
      expect((await cta.boundingBox()).height).toBeGreaterThanOrEqual(44);
      if (w < 1024) { // registration in the hero, so the bar keeps only the call until it scrolls away
        await expect(page.getByTestId('hero-prices')).toBeInViewport({ ratio: 1 });
        await expect(page.getByTestId('callbar-call')).toBeInViewport({ ratio: 1 });
        await expect(page.getByTestId('callbar-register')).toBeHidden();
        await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }));
        await expect(page.getByTestId('callbar-call')).toBeInViewport();
        await expect(page.getByTestId('callbar-register')).toBeInViewport();
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      }
      await cta.click();
      await expect(page).toHaveURL(/vizitas\.html$/);
      await expect(page.getByTestId('prep-call')).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId('prep-mail')).toBeInViewport({ ratio: 1 });
    });

    if (h !== 667) // agreed for 375×812 and up; on 667 px high phones the button is just below the fold
    test(`services: sub-navigation and first registration button in the first screen at ${w}×${h}`, async ({ page, isMobile }) => {
      test.skip(isMobile !== (w < 1024), 'matching project');
      await page.setViewportSize({ width: w, height: h });
      await page.goto('paslaugos.html');
      await page.evaluate(() => document.fonts.ready);
      const nav = await page.locator('.subnav').boundingBox();
      expect(nav.y + nav.height).toBeLessThanOrEqual(450);
      const btn = await page.locator('#profilaktika').getByTestId('svc-register').boundingBox();
      const limit = w < 1024 ? (await page.locator('.callbar').boundingBox()).y : h;
      expect(btn.y + btn.height).toBeLessThanOrEqual(limit);
    });
  }
});

test.describe('diagnostics path @services', () => {
  for (const [w, h] of [[360, 640], [375, 812], [390, 844], [1366, 768], [1440, 900]]) {
    test(`sub-navigation shows the Diagnostika heading and registration without more scrolling at ${w}×${h}`, async ({ page, isMobile }) => {
      test.skip(isMobile !== (w < 1024), 'matching project');
      await page.setViewportSize({ width: w, height: h });
      await page.goto('paslaugos.html');
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.subnav a[href="#diagnostika"]').click();
      const box = s => page.locator(s).boundingBox();
      let last; // smooth scroll finished: two equal positions in a row
      await expect.poll(async () => { const y = await page.evaluate(() => scrollY); const same = y > 0 && y === last; last = y; return same; }).toBe(true);
      const nav = await box('.subnav'), title = await box('#h-diagnostika'), cta = await box('#diagnostika [data-testid="svc-register"]');
      const limit = w < 1024 ? (await box('.callbar')).y : h;
      expect(title.y).toBeGreaterThanOrEqual(nav.y + nav.height);
      expect(cta.y + cta.height).toBeLessThanOrEqual(limit);
    });
  }

  test('the visit name covers all tests in the list, the sheet and the e-mail', async ({ page }) => {
    await page.goto('paslaugos.html');
    await page.locator('#diagnostika').getByTestId('svc-register').click();
    const label = 'Kraujo, šlapimo tyrimai, echoskopija ar rentgenas';
    await expect(page.locator('label[for="t-tyrimai"]')).toHaveText(label);
    await expect(page.locator('.prep-panel__title')).toHaveText(label);
    await expect(page.locator('.prep-panel__dur')).toContainText('kitų tyrimų trukmę pasakysime registruodami');
    const mail = decodeURIComponent(await page.getByTestId('prep-mail').getAttribute('href'));
    expect(mail).toContain(`Vizitas: Diagnostika (${label.toLowerCase()})`);
    expect(mail).toContain('Paslauga: Diagnostika');
    await page.goto('kainos.html?q=kraujo');
    await expect(page.locator('[data-testid="price-row"]:visible').filter({ hasText: 'Bendras kraujo tyrimas' })).toContainText('Apie 20 minučių');
  });
});

test('services sub-navigation follows the section and resets at the top @services', async ({ page, isMobile }) => {
  await page.goto('paslaugos.html');
  const last = page.locator('.subnav a[href="#mazieji"]');
  await page.locator('#mazieji h2').evaluate(e => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.3, behavior: 'instant' }));
  await expect(last).toHaveAttribute('aria-current', 'true');
  if (isMobile) await expect(last).toBeInViewport();
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(last).not.toHaveAttribute('aria-current', 'true');
  await expect.poll(() => page.locator('.subnav ul').evaluate(e => e.scrollLeft)).toBe(0);
});

test('phone: price search fits the screen and sideways lists show that more items follow @pricing', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('kainos.html');
  const box = await page.getByTestId('price-search').boundingBox();
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  await expect(page.locator('.price-cats')).toHaveClass(/has-more/);
  await page.locator('.price-cats').evaluate(e => { e.scrollLeft = e.scrollWidth; });
  await expect(page.locator('.price-cats')).not.toHaveClass(/has-more/);
});

test.describe('registration from a service @prep', () => {
  for (const s of SERVICES) {
    test(`${s.id}: opens on the result and keeps the service in the sheet and e-mail`, async ({ page, isMobile }) => {
      await page.goto('paslaugos.html');
      await page.locator(`#${s.id}`).getByTestId('svc-register').click();
      await expect(page.locator(`#t-${s.visit}`)).toBeChecked();
      await expect(page.getByTestId('prep-service')).toContainText(s.name);
      await expect(page.getByTestId('prep-call')).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId('prep-mail')).toBeInViewport({ ratio: 1 });
      const href = await page.getByTestId('prep-mail').getAttribute('href');
      expect(decodeURIComponent(href)).toContain(`Vizitas: ${s.name}`);
      expect(decodeURIComponent(href)).toContain(`Paslauga: ${s.name}`);
      if (isMobile) await expect(page.getByTestId('callbar-mail')).toHaveAttribute('href', href);
    });
  }

  test('choosing another type by hand drops the old service', async ({ page }) => {
    await page.goto('vizitas.html?tipas=dantys&paslauga=odontologija');
    await expect(page.getByTestId('prep-service')).toContainText('Dantų priežiūra');
    await page.locator('label[for="t-tyrimai"]').click();
    await expect(page.getByTestId('prep-service')).toHaveCount(0);
    expect(decodeURIComponent(await page.getByTestId('prep-mail').getAttribute('href'))).not.toContain('Paslauga:');
    await expect(page).toHaveURL(/\?tipas=tyrimai$/);
  });

  test('a service that does not belong to the visit type, or an unknown one, is ignored', async ({ page }) => {
    for (const q of ['tipas=dantys&paslauga=chirurgija', 'tipas=dantys&paslauga=%3Cb%3Ex']) {
      await page.goto(`vizitas.html?${q}`);
      await expect(page.getByTestId('prep-panel')).toContainText('Dantų valymas ar šalinimas');
      await expect(page.getByTestId('prep-service')).toHaveCount(0);
    }
  });

  test('registration comes before the visit types and the preparation', async ({ page }) => {
    await page.goto('vizitas.html');
    const y = sel => page.locator(sel).evaluate(e => e.getBoundingClientRect().top + scrollY);
    const [card, types, prep] = [await y('#registracija'), await y('#vizito-tipas'), await y('#pasiruosimas')];
    expect(card).toBeLessThan(types);
    expect(card).toBeLessThanOrEqual(prep);
  });

  test('phone: a tapped type shows its preparation and keeps both actions at hand', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('vizitas.html');
    await page.locator('label[for="t-operacija"]').click();
    await expect(page.getByTestId('reg-type')).toHaveText('Operacija ar procedūra su anestezija');
    await expect(page.locator('.prep-panel__head')).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId('callbar-call')).toBeInViewport({ ratio: 1 });
    expect(decodeURIComponent(await page.getByTestId('callbar-mail').getAttribute('href'))).toContain('operacija ar procedūra su anestezija');
  });
});

test.describe('urgent path stays separate from registration @urgent', () => {
  test('urgent choice offers the phone only, also in the call bar', async ({ page }) => {
    await page.goto('vizitas.html?tipas=skubu&paslauga=mazieji');
    await expect(page.getByTestId('prep-urgent')).toBeVisible();
    await expect(page.locator('main a[href^="mailto:"]:visible, .callbar a[href^="mailto:"]:visible')).toHaveCount(0);
  });

  test('the urgent page carries no registration CTA', async ({ page }) => {
    await page.goto('skubi-pagalba.html');
    await expect(page.locator('main, .callbar').getByRole('link', { name: /Registruotis/ })).toHaveCount(0);
  });
});

// ---------- Doctor profiles and price list lead to registration ----------
test.describe('registration from profiles and prices @cta', () => {
  test('each doctor has a title, related services and a registration that keeps the service', async ({ page }) => {
    await page.goto('klinika.html');
    const people = page.getByTestId('person');
    await expect(people.locator('.person__title')).toHaveText(['Veterinarijos gydytoja', 'Veterinarijos gydytojas', 'Veterinarijos gydytoja']);
    await expect(people.nth(1).locator('.profile__services a')).toHaveText(['Dantų priežiūra', 'Diagnostika']);
    await people.nth(1).getByTestId('doctor-register').click();
    await expect(page).toHaveURL(/tipas=dantys&paslauga=odontologija/);
    await expect(page.locator('#t-dantys')).toBeChecked();
  });
  test('the price list ends with registration', async ({ page }) => {
    await page.goto('kainos.html');
    await page.getByTestId('price-register').click();
    await expect(page).toHaveURL(/vizitas\.html$/);
  });
});

// ---------- Polish round: demo calls, indexing, URL input, clock, hover ----------
const ALL = ['', 'paslaugos.html', 'skubi-pagalba.html', 'kainos.html', 'klinika.html', 'vizitas.html', 'vizitas.html?tipas=skubu', 'kontaktai.html', 'privatumas.html', '404.html'];
test('demo: no page can start a call, is indexed or runs without the security policy @urgent', async ({ page }) => {
  for (const p of ALL) {
    await page.goto(p || './');
    await expect(page.locator('a[href^="tel:"], a[href^="sms:"]')).toHaveCount(0);
    expect(await page.locator('body').innerText()).not.toMatch(/\+370 ?[1-9]/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('meta[name="format-detection"]')).toHaveAttribute('content', 'telephone=no');
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /default-src 'none'; script-src 'self'; style-src 'self'/);
  }
});
test('urgent call opens the notice, also from the keyboard, and gives the focus back @urgent', async ({ page }) => {
  await page.goto('skubi-pagalba.html');
  const call = page.getByTestId('urgent-phone'), box = page.getByRole('dialog', { name: 'Skambutis neatliekamas' });
  await call.click();
  await expect(box).toBeVisible();
  await expect(box).toContainText('skambinkite savo veterinarijos klinikai');
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await call.focus(); await page.keyboard.press('Enter');
  await expect(box.getByRole('button', { name: 'Supratau' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(box).toBeHidden();
  await expect(call).toBeFocused();
  expect(page.url()).toMatch(/skubi-pagalba\.html$/);
});
test('call notice works without JavaScript @urgent', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('skubi-pagalba.html');
  await page.getByTestId('urgent-phone').click();
  await expect(page.locator('#demo-skambutis')).toBeVisible();
  await ctx.close();
});
for (const u of ['./?gyvunas=constructor&etapas=__proto__', './?gyvunas=%E0%A4%A&etapas=toString', 'vizitas.html?tipas=constructor&paslauga=__proto__', 'vizitas.html?tipas=%22%3E%3Cimg%20src=x%3E#%', 'vizitas.html?tipas=operacija&paslauga=dantys#%E0%A4%A', 'kainos.html?k=toString&q=%', 'kontaktai.html#%', 'kontaktai.html#%E0%A4%A'])
  test(`odd address is harmless: ${u} @prep`, async ({ page }) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    const base = new URL(test.info().project.use.baseURL).href;
    await page.goto(new URL(u.split(/[?#]/)[0], base).href + u.slice(u.search(/[?#]/)));
    await expect(page.locator('h1')).toBeVisible();
    if (u.startsWith('./')) { await expect(page.locator('#a-suo')).toBeChecked(); await expect(page.getByTestId('explorer-panel')).toContainText('Maždaug 1–7 metai'); }
    if (u.includes('tipas=operacija')) { await expect(page.locator('#t-operacija')).toBeChecked(); expect(decodeURIComponent(await page.getByTestId('prep-mail').getAttribute('href'))).not.toContain('Paslauga:'); }
    else if (u.startsWith('vizitas')) await expect(page.locator('#t-apziura')).toBeChecked();
    if (u.startsWith('kainos')) await expect(page.locator('.price-cats button[aria-pressed="true"]')).toHaveText('Visos');
    expect(errors).toEqual([]);
  });
test('an open page follows the clock: closing time, midnight and the end of a holiday @hours', async ({ page }) => {
  const status = page.locator('.page-head__intro[data-open-status]'), row = page.getByTestId('hours-table').locator('tr.is-today');
  await page.clock.install({ time: new Date('2026-12-23T19:59:20+02:00') }); // Wednesday
  await page.goto('kontaktai.html');
  await expect(status).toHaveText('Dabar atidaryta, iki 20:00');
  await page.clock.runFor(61_000);
  await expect(status).toHaveText('Šiuo metu uždaryta, atidarysime pirmadienį 8:00');
  await page.clock.fastForward('04:00:00'); // past midnight: 24 December
  await expect(status).toHaveText(/Šiandien nedirbame \(Kūčios\)/);
  await expect(row).toHaveText(/Ketvirtadienis.*Nedirbame/);
  await page.clock.fastForward('24:00:00'); // 25 December: Thursday's row shows its usual hours again
  await expect(row).toHaveText(/Penktadienis.*Nedirbame/);
  await expect(page.locator('.hours tr[data-day="4"] td')).toHaveText('8:00–20:00');
});
test('service rows answer hover and keyboard focus in 200 ms, still with reduced motion @services @reduced-motion', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer and keyboard');
  const row = page.locator('.svc-index a').nth(1), read = () => row.evaluate(a => ({ line: getComputedStyle(a, '::after').transform, time: getComputedStyle(a, '::after').transitionDuration, name: getComputedStyle(a.querySelector('.svc-row__name')).transform }));
  await page.goto('./');
  expect(await read()).toEqual({ line: 'matrix(0, 0, 0, 1, 0, 0)', time: '0.2s', name: 'none' });
  await row.scrollIntoViewIfNeeded();
  const before = await row.boundingBox();
  await row.hover();
  await expect.poll(async () => (await read()).name).toBe('matrix(1, 0, 0, 1, 6, 0)');
  expect(await row.boundingBox()).toEqual(before); // nothing around it moves
  await page.mouse.move(2, 2);
  await page.locator('.svc-index a').first().focus(); await page.keyboard.press('Tab');
  await expect.poll(async () => (await read()).name).toBe('matrix(1, 0, 0, 1, 6, 0)');
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload();
  await row.hover();
  await expect.poll(async () => (await read()).line).toBe('none');
  expect((await read()).name).toBe('none');
});

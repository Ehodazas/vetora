// VETORA functional tests – one describe per feature in DESIGN.md "Business functionality".
import { test, expect } from '@playwright/test';

// ---------- Urgent care ----------
test.describe('urgent care @urgent', () => {
  test('urgent link on every page leads to the urgent page with an honest demo warning', async ({ page }) => {
    for (const p of ['', 'kainos.html', 'vizitas.html']) {
      await page.goto(p || './');
      await expect(page.getByTestId('urgent-link')).toBeVisible();
    }
    await page.getByTestId('urgent-link').click();
    await expect(page).toHaveURL(/skubi-pagalba\.html$/);
    await expect(page.getByTestId('urgent-phone')).toHaveAttribute('href', /^tel:\+370/);
    await expect(page.getByTestId('demo-warning')).toContainText(/neveikia/);
  });

  test('phone call is one tap away on mobile', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('kainos.html');
    const call = page.getByTestId('callbar-call');
    await expect(call).toBeInViewport();
    await expect(call).toHaveAttribute('href', /^tel:/);
  });
});

// ---------- Open-now status (Europe/Vilnius) ----------
test.describe('opening hours @hours', () => {
  const cases = [
    ['2026-12-01T10:00:00+02:00', /Dabar atidaryta, iki 20:00/], // Tuesday
    ['2026-12-01T07:15:00+02:00', /uždaryta, atidarysime 8:00/], // Tuesday before opening
    ['2026-12-05T16:00:00+02:00', /atidarysime pirmadienį 8:00/], // Saturday after closing
    ['2026-12-06T12:00:00+02:00', /atidarysime rytoj 8:00/], // Sunday
  ];
  for (const [time, text] of cases) {
    test(`status at ${time}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(time));
      await page.goto('kontaktai.html');
      await expect(page.locator('.page-head__intro[data-open-status]')).toHaveText(text);
    });
  }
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
    const offBefore = await page.locator('.lifeline__progress').evaluate(e => getComputedStyle(e).strokeDashoffset);
    await page.locator('label[for="a-kate"]').click();
    await page.locator('label[for="s-senjoras"]').click();
    await expect(panel).toContainText('Nuo maždaug 10 metų');
    await expect(panel).toContainText('Kraujospūdis');
    const offAfter = await page.locator('.lifeline__progress').evaluate(e => getComputedStyle(e).strokeDashoffset);
    expect(offAfter).not.toBe(offBefore);
    await expect(panel.getByRole('link').first()).toHaveAttribute('href', /paslaugos\.html#/);
  });

  test('hero picker selects the animal and opens the explorer', async ({ page }) => {
    await page.goto('./');
    await page.getByTestId('hero-pick').filter({ hasText: 'Triušis' }).click();
    await expect(page.locator('#a-triusis')).toBeChecked();
    await expect(page.getByTestId('explorer-panel')).toContainText('dantys auga visą gyvenimą');
    await expect(page.getByTestId('lifeline')).toBeInViewport();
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
    await page.locator('a[data-peek="3"]').click();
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
    await expect(page.getByTestId('price-empty').getByRole('link')).toHaveAttribute('href', /^tel:/);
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
    await expect(page.getByTestId('prep-call')).toHaveAttribute('href', /^tel:/);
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

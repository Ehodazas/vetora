// One colour grade for every site photo, so photos from different sources read as one shoot.
//   node scripts/grade.mjs --preview <out.png> [name ...]   before/after sheet (nothing written)
//   node scripts/grade.mjs --apply [name ...]                grade assets/img/<name>-<w>.webp in place
// Grades the largest existing width once, then re-derives the smaller widths from it (no repeated re-grading).
// Never run --apply twice on the same files: the grade would stack. Originals stay in git history.
import { chromium } from '@playwright/test';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const [mode, ...rest] = process.argv.slice(2);
const out = mode === '--preview' ? rest.shift() : null;
const groups = {};
for (const f of readdirSync('assets/img').filter(f => /-\d+\.webp$/.test(f))) {
  const [, name, w] = f.match(/^(.*)-(\d+)\.webp$/);
  (groups[name] ||= []).push(+w);
}
const names = rest.length ? rest : Object.keys(groups).sort();

// VETORA grade: a little less saturation and contrast, lifted blacks, warm cream highlights, faint sage in the shadows.
const GRADE = `
  async (url, widths, quality) => {
    const img = new Image(); img.src = url; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = new OffscreenCanvas(W, H); const x = c.getContext('2d');
    x.filter = 'saturate(0.72) contrast(0.9) brightness(1.05)';
    x.drawImage(img, 0, 0); x.filter = 'none';
    x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.55; x.fillStyle = '#FBEFDC'; x.fillRect(0, 0, W, H);   // warm white balance
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.30; x.fillStyle = '#F3E7CF'; x.fillRect(0, 0, W, H); // cream highlights
    x.globalCompositeOperation = 'lighten'; x.globalAlpha = 0.12; x.fillStyle = '#2E4A3C'; x.fillRect(0, 0, W, H);   // sage-lifted shadows
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    const res = [];
    for (const w of widths) {
      const h = Math.round(H * w / W);
      const o = new OffscreenCanvas(w, h); const ox = o.getContext('2d');
      ox.imageSmoothingQuality = 'high'; ox.drawImage(c, 0, 0, w, h);
      const blob = await o.convertToBlob({ type: 'image/webp', quality });
      res.push({ w, b64: await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(blob); }) });
    }
    return res;
  }`;

const browser = await chromium.launch();
const page = await browser.newPage();
const dataUrl = f => `data:image/webp;base64,${readFileSync(f).toString('base64')}`;
const sheet = [];
for (const name of names) {
  const widths = groups[name].sort((a, b) => a - b);
  const src = `assets/img/${name}-${widths.at(-1)}.webp`;
  const res = await page.evaluate(([fn, url, ws, q]) => eval(fn)(url, ws, q), [GRADE, dataUrl(src), mode === '--preview' ? [480] : widths, 0.8]);
  if (mode === '--apply') { for (const r of res) writeFileSync(`assets/img/${name}-${r.w}.webp`, Buffer.from(r.b64, 'base64')); console.log('graded', name, widths.join('/')); }
  else sheet.push({ name, before: dataUrl(`assets/img/${name}-${widths[0]}.webp`), after: `data:image/webp;base64,${res[0].b64}` });
}
if (mode === '--preview') {
  await page.setViewportSize({ width: 1400, height: 800 });
  await page.setContent(`<body style="margin:0;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${sheet.map(s =>
    `<figure style="margin:0"><img src="${s.before}" style="width:100%;height:150px;object-fit:cover"><img src="${s.after}" style="width:100%;height:150px;object-fit:cover"><figcaption>${s.name}</figcaption></figure>`).join('')}</body>`);
  await page.screenshot({ path: out, fullPage: true });
  console.log('Sheet:', out);
}
await browser.close();

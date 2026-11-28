// Local image pipeline with Playwright's Chromium (no extra dependencies).
//   node scripts/images.mjs <srcDir> --sheet <out.png>            contact sheet of all JPG/PNG files
//   node scripts/images.mjs <srcDir> --convert <name>=<file>,...  WebP at 480/800/1200/1600 w (never upscaled) into assets/img/
// Resizes and re-encodes only; no crop or retouching.
import { chromium } from '@playwright/test';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const [src, mode, arg] = process.argv.slice(2);
if (!src || !mode) { console.error('Usage: see header'); process.exit(1); }
const dataUrl = f => `data:image/${extname(f).slice(1).replace('jpg', 'jpeg')};base64,${readFileSync(join(src, f)).toString('base64')}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

if (mode === '--sheet') {
  const files = readdirSync(src).filter(f => /\.(jpe?g|png)$/i.test(f)).sort();
  await page.setContent(`<body style="margin:0;font:15px sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${files.map(f =>
    `<figure style="margin:0"><img src="${dataUrl(f)}" style="width:100%;height:240px;object-fit:contain;background:#ddd"><figcaption>${f}</figcaption></figure>`).join('')}</body>`);
  await page.screenshot({ path: arg, fullPage: true });
  console.log(`Sheet: ${arg}`);
} else if (mode === '--convert') {
  mkdirSync('assets/img', { recursive: true });
  for (const pair of arg.split(',')) {
    const [name, file] = pair.split('=');
    const out = await page.evaluate(async ({ url, widths }) => {
      const img = new Image(); img.src = url; await img.decode();
      const res = [];
      for (const w of widths.filter(w => w <= img.naturalWidth)) {
        const h = Math.round(img.naturalHeight * w / img.naturalWidth);
        const c = new OffscreenCanvas(w, h); const ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, w, h);
        const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.78 });
        const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(blob); });
        res.push({ w, h, b64 });
      }
      return res;
    }, { url: dataUrl(file), widths: [480, 800, 1200, 1600] });
    for (const o of out) writeFileSync(`assets/img/${name}-${o.w}.webp`, Buffer.from(o.b64, 'base64'));
    console.log(`${name}: ${out.map(o => `${o.w}x${o.h} ${Math.round(Buffer.from(o.b64, 'base64').length / 1024)}KB`).join(', ')}`);
  }
}
await browser.close();

// Evens out light and colour temperature of the older photos against the hero photo (2026-12-21).
//   node scripts/balance.mjs <outDir>     outDir = assets/img to apply, or any folder for a preview
// Always starts from the photos of commit 8370084, so running it again never stacks the correction.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

// gamma <1 lifts mid-tones (white point stays); black = shadow level taken back to deep; warm + = red up, blue down; green − = less green cast; sat = saturation
const SET = {
  ultragarsas: { gamma: .64, black: .13, warm: -.01, green: -.01, sat: 1.05 }, konsultacija: { gamma: .74, black: .09, warm: .045, green: -.015, sat: 1.05 },
  'klinika-1': { gamma: .78, black: .09, warm: .045, green: -.012, sat: 1.05 }, tyrimai: { gamma: .88, black: .09, warm: .035, green: -.01, sat: 1.04 },
  'team-1': { gamma: .95, black: .12, warm: .035, green: -.012, sat: 1 }, 'team-3': { gamma: .97, black: .05, warm: 0, green: -.02, sat: .86 }, triusis: { gamma: .8, black: .06, warm: 0, green: 0, sat: 1 },
  'etapas-kate-jauniklis': { gamma: .7, black: .1, warm: 0, green: 0, sat: 1 }, 'etapas-kate-senjoras': { gamma: .72, black: .06, warm: .01, green: 0, sat: 1 },
  'etapas-kate-suauges': { gamma: .87, black: .05, warm: 0, green: 0, sat: 1 }, 'etapas-suo-jauniklis': { gamma: .8, black: .07, warm: 0, green: -.03, sat: .92 },
  'etapas-suo-suauges': { gamma: .78, black: .07, warm: -.04, green: 0, sat: .9 }, 'etapas-triusis-senjoras': { gamma: .8, black: .08, warm: -.035, green: .015, sat: .84 },
  'etapas-triusis-suauges': { gamma: .76, black: .1, warm: .02, green: -.03, sat: .92 },
};
const out = process.argv[2]; if (!out) { console.error('Usage: see header'); process.exit(1); }
mkdirSync(out, { recursive: true });
const git = (...a) => execFileSync('git', a, { maxBuffer: 1 << 26 });
const files = git('ls-tree', '--name-only', '8370084', 'assets/img/').toString().split('\n');
const browser = await chromium.launch();
const jobs = Object.entries(SET);
await Promise.all([0, 1, 2].map(async () => {
  const page = await browser.newPage();
  while (jobs.length) {
    const [name, s] = jobs.shift();
    const widths = files.map(f => f.match(new RegExp(`/${name}-(\\d+)\\.webp$`))?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
    const src = git('show', `8370084:assets/img/${name}-${widths.at(-1)}.webp`).toString('base64');
    const res = await page.evaluate(async ({ src, widths, s }) => {
      const i = new Image(); i.src = 'data:image/webp;base64,' + src; await i.decode();
      const W = i.naturalWidth, H = i.naturalHeight, c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(i, 0, 0);
      const d = x.getImageData(0, 0, W, H), a = d.data;
      const lut = k => Uint8ClampedArray.from({ length: 256 }, (_, v) => { const t = Math.max(0, (v / 255) ** s.gamma - s.black) / (1 - s.black); return 255 * t * (1 + k * (1 - t * t * .5)); });
      const R = lut(s.warm), G = lut(s.green), B = lut(-s.warm);
      for (let k = 0; k < a.length; k += 4) {
        const r = R[a[k]], g = G[a[k + 1]], b = B[a[k + 2]], y = .3 * r + .59 * g + .11 * b;
        a[k] = y + (r - y) * s.sat; a[k + 1] = y + (g - y) * s.sat; a[k + 2] = y + (b - y) * s.sat;
      }
      x.putImageData(d, 0, 0);
      return Promise.all(widths.map(async w => {
        const o = new OffscreenCanvas(w, Math.round(H * w / W)), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, o.width, o.height);
        const b = await o.convertToBlob({ type: 'image/webp', quality: .8 });
        return [w, await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); })];
      }));
    }, { src, widths, s });
    for (const [w, b] of res) writeFileSync(`${out}/${name}-${w}.webp`, Buffer.from(b, 'base64'));
  }
}));
await browser.close();
console.log(`Balanced ${Object.keys(SET).length} photos → ${out}`);

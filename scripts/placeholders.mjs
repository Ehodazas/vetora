// Generates honest photo placeholders (sage field + caption) at the exact ratios listed in DESIGN.md.
// Remaining placeholders only (others replaced by photos). Replace each assets/img/<name>.svg with the client's photo (WebP) when supplied, keeping width/height.
import { writeFileSync, mkdirSync } from 'node:fs';

const PHOTOS = {
  'team-1': [900, 1200, 'Gydytojos portretas'], 'team-2': [900, 1200, 'Gydytojo portretas'], 'team-3': [900, 1200, 'Gydytojos portretas'],
  'clinic-reception': [1000, 1250, 'Registratūra ir laukiamasis'], 'clinic-consult': [1000, 1250, 'Konsultacijų kabinetas'],
  'clinic-lab': [1200, 800, 'Laboratorija'], 'clinic-recovery': [1200, 800, 'Pooperacinė palata'],
  'services-surgery': [1200, 800, 'Operacinė'], 'services-dental': [1200, 800, 'Dantų apžiūra'],
};
mkdirSync('assets/img', { recursive: true });
for (const [name, [w, h, cap]] of Object.entries(PHOTOS)) {
  const y = h * 0.62;
  writeFileSync(`assets/img/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="${w}" height="${h}" fill="#C7D2BC"/>
<path d="M0 ${y} C ${w * 0.2} ${y} ${w * 0.25} ${y - h * 0.12} ${w * 0.45} ${y - h * 0.12} S ${w * 0.7} ${y + h * 0.08} ${w} ${y - h * 0.02}" fill="none" stroke="#8FA382" stroke-width="${Math.round(w / 90)}" stroke-linecap="round"/>
<text x="${w * 0.06}" y="${h - w * 0.07}" font-family="system-ui, sans-serif" font-size="${Math.round(w / 28)}" fill="#1E3A2F">Nuotrauka: ${cap}</text>
</svg>`);
}
console.log(`${Object.keys(PHOTOS).length} placeholders written.`);

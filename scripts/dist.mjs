// Production bundle for GitHub Pages: builds, then copies only the public site into dist/.
// Included: built *.html, css/, site JS, referenced assets, favicon, robots.txt, .nojekyll.
// Excluded by construction: src/, scripts/, tests/, _archive/, .qa/, node_modules/, configs, DESIGN.md.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

execSync('node scripts/build.mjs', { stdio: 'inherit' });
rmSync('dist', { recursive: true, force: true });
const copy = f => { mkdirSync(dirname(join('dist', f)), { recursive: true }); copyFileSync(f, join('dist', f)); };

const pages = readdirSync('src/pages').filter(f => f.endsWith('.html')) /* only built pages, never drafts in the root */;
const code = [...pages, 'css/styles.css', 'js/main.js', 'js/data.js', 'js/render.js'];
code.forEach(copy);
['favicon.svg', 'robots.txt'].forEach(copy);
writeFileSync('dist/.nojekyll', '');

// Copy only assets referenced by pages, CSS or JS.
const text = code.map(f => readFileSync(f, 'utf8')).join('\n');
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name).replace(/\\/g, '/')]);
// JS template paths (e.g. `assets/img/etapas-${key}-${w}.webp`) count as a prefix: every file starting with it is copied.
const prefixes = [...text.matchAll(/(?:\.\.\/)?(assets\/[\w./-]*?)\$\{/g)].map(m => m[1]);
const assets = walk('assets').filter(f => text.includes(f) || text.includes(f.replace(/^assets\//, '../assets/')) || prefixes.some(p => f.startsWith(p)));
assets.forEach(copy);
const missing = [...text.matchAll(/(?:\.\.\/)?assets\/[\w./-]+\.(?:webp|svg|woff2)/g)].map(m => m[0].replace(/^\.\.\//, '')).filter(f => !existsSync(f));
if (missing.length) { console.error('Missing assets:', [...new Set(missing)].join(', ')); process.exit(1); }
console.log(`dist/: ${pages.length} pages, ${assets.length} assets.`);

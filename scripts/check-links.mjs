// Post-build check: every same-site URL in the built pages (href, src, srcset, action,
// content of og/twitter image tags excluded) resolves to a file in dist/ as written.
// Page links must end in "/" (Netlify 301s /about to /about/, an extra round trip per click),
// and a link to a page or asset that doesn't exist fails.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const failures = new Set();
let checked = 0;
for (const file of walk(dist)) {
  const page = relative(dist, file);
  const html = readFileSync(file, 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '');
  const urls = [...html.matchAll(/\s(?:href|src|action)="([^"]*)"/g)].map((m) => m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) urls.push(...m[1].split(',').map((c) => c.trim().split(/\s+/)[0]));
  for (const raw of urls) {
    const url = raw.replace(/&amp;/g, '&');
    if (!url.startsWith('/') || url.startsWith('//')) continue;
    const path = decodeURIComponent(url.split(/[?#]/)[0]);
    checked++;
    const target = join(dist, path);
    if (path.endsWith('/')) {
      if (!existsSync(join(target, 'index.html'))) failures.add(`${page}: ${url} -> no page at ${path}`);
    } else if (existsSync(target) && statSync(target).isFile()) {
      // asset or file
    } else if (existsSync(join(target, 'index.html'))) {
      failures.add(`${page}: ${url} -> missing trailing slash (use ${path}/)`);
    } else {
      failures.add(`${page}: ${url} -> not found in dist`);
    }
  }
}
if (failures.size) {
  console.error(`check-links: ${failures.size} problem(s)\n  - ${[...failures].join('\n  - ')}`);
  process.exit(1);
}
console.log(`check-links: ok (${checked} same-site URLs)`);

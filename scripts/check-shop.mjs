// Post-build check for /shop. Run by `pnpm build`.
//
// Expected prices come from the "Shop" table in content-reference.md, which cites the
// Society's email. Everything else is checked against the built page (dist/shop/index.html),
// so this works without importing src/data/shop.ts.
//
// Invariants:
//  1. Every item in the content-reference table appears on the page, at that price.
//  2. The page lists no items that are missing from the table.
//  3. Every item card says "plus shipping" (listed prices exclude shipping).
//  4. Every item card has exactly one action: a Stripe Payment Link (https://buy.stripe.com/...)
//     or the "Call to order" phone link while checkout is pending.
//  5. Every image the page uses (astro:assets output under /_astro/, named after the source
//     file) exists in dist, maps to an image-assets.json entry, and its alt text matches the
//     registry. Every srcset candidate exists in dist too. The page must use at least one image.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (msg) => failures.push(msg);

const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// Expected prices: the table after "## Shop" in content-reference.md
const ref = readFileSync(join(root, 'content-reference.md'), 'utf8');
const shopSection = ref.split(/^## Shop\b/m)[1]?.split(/^## /m)[0] ?? '';
const expected = new Map();
for (const m of shopSection.matchAll(/^\|\s*([a-z0-9-]+)\s*\|[^|]*\|\s*\$(\d+)\s*\|\s*$/gm)) {
  expected.set(m[1], Number(m[2]));
}
if (expected.size === 0) fail('content-reference.md: no rows found in the "## Shop" price table');

const pagePath = join(root, 'dist', 'shop', 'index.html');
if (!existsSync(pagePath)) {
  fail(`${pagePath} not found (run astro build first)`);
} else {
  const html = readFileSync(pagePath, 'utf8');
  const cards = [...html.matchAll(/<li\b[^>]*data-shop-item="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => ({ id: m[1], body: m[2] }));
  const seen = new Set();

  for (const { id, body } of cards) {
    seen.add(id);
    if (!expected.has(id)) fail(`page lists "${id}", which is not in the content-reference.md Shop table`);
    const price = body.match(/data-shop-price="[^"]*"[^>]*>\$(\d+)</);
    if (!price) fail(`"${id}": no price found on the page`);
    else if (expected.has(id) && Number(price[1]) !== expected.get(id))
      fail(`"${id}": page price $${price[1]}, content-reference.md says $${expected.get(id)}`);
    if (!/plus shipping/.test(body)) fail(`"${id}": missing "plus shipping"`);

    const buys = [...body.matchAll(/<a\b[^>]*data-shop-checkout[^>]*>/g)].map((m) => m[0]);
    const calls = [...body.matchAll(/<a\b[^>]*data-shop-call[^>]*>/g)].map((m) => m[0]);
    if (buys.length + calls.length !== 1) fail(`"${id}": expected exactly one buy or call button, found ${buys.length + calls.length}`);
    for (const a of buys) {
      const href = a.match(/href="([^"]*)"/)?.[1] ?? '';
      if (!href.startsWith('https://buy.stripe.com/')) fail(`"${id}": checkout link "${href}" is not a Stripe Payment Link`);
    }
    for (const a of calls) {
      if (!/href="tel:\d{10}"/.test(a)) fail(`"${id}": call button has no valid tel: link`);
    }
  }
  for (const id of expected.keys()) if (!seen.has(id)) fail(`"${id}" is in content-reference.md but not on the page`);

  const registry = JSON.parse(readFileSync(join(root, 'image-assets.json'), 'utf8')).image_assets;
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  if (!imgs.length) fail('the shop page has no images');
  for (const tag of imgs) {
    const src = decode(tag.match(/src="([^"]*)"/)?.[1] ?? '');
    const alt = decode(tag.match(/alt="([^"]*)"/)?.[1] ?? '');
    // astro:assets names output "<source name>.<hash>.<ext>"
    const entry = registry.find((a) => src.split('/').pop().startsWith(a.file_name.replace(/\.[^.]+$/, '') + '.'));
    if (!entry) fail(`image ${src} does not map to an image-assets.json entry`);
    else if (entry.alt_text !== alt) fail(`image ${entry.file_name}: alt text differs from image-assets.json`);
    const srcset = decode(tag.match(/srcset="([^"]*)"/)?.[1] ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean);
    for (const url of [src, ...srcset]) {
      if (!url.startsWith('/')) fail(`image ${url} is not a local path`);
      else if (!existsSync(join(root, 'dist', url))) fail(`image ${url} is missing from dist`);
    }
  }
}

if (failures.length) {
  console.error(`check-shop: ${failures.length} problem(s)\n  - ${failures.join('\n  - ')}`);
  process.exit(1);
}
console.log(`check-shop: ok (${expected.size} items checked against content-reference.md)`);

// Post-build check: no TODO reaches a published page. Run by `pnpm build`.
//
// Fails if any dist/**/*.html contains "TODO" in an HTML comment or in page
// markup/text. TODO_* values inside <script> are allowed: pages read them to
// detect pending configuration (e.g. TODO_PAYPAL_URL_* on /support).
// Put notes in Astro comments ({/* TODO: ... */}); those are never published.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const html = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? html(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);

const problems = [];
for (const file of html(dist)) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/<!--([\s\S]*?)-->/g)) {
    if (/TODO/.test(m[1])) problems.push(`${file.slice(dist.length)}: HTML comment: ${m[1].trim().slice(0, 80)}`);
  }
  const markup = src.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of markup.matchAll(/.{0,40}TODO.{0,40}/g)) problems.push(`${file.slice(dist.length)}: in page: ${m[0].trim()}`);
}
if (problems.length) {
  console.error(`check-no-todo: ${problems.length} TODO(s) would be published\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log('check-no-todo: ok');

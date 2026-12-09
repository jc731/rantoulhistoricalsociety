// Post-build check: Netlify forms are wired correctly in every built page, and no tag has a
// duplicated attribute (browsers keep the first, silently: a duplicate type="button" once turned
// all three submit buttons into plain buttons).
//
// For each <form data-netlify="true">:
//  1. it has a name, and a hidden form-name input whose value equals that name
//     (Netlify drops JS-posted submissions without it);
//  2. data-netlify-honeypot="bot-field" and an input named bot-field;
//  3. at least one <button type="submit">.
// Every page must also contain the forms we expect (newsletter, membership, volunteer).
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const failures = [];
const fail = (m) => failures.push(m);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const attrsOf = (tag) => [...tag.replace(/^<\w+/, '').matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g)].map((m) => m[1].toLowerCase());
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

const seenForms = new Set();
for (const file of walk(dist)) {
  const page = relative(dist, file);
  const html = readFileSync(file, 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '');
  for (const [tag] of html.matchAll(/<[a-zA-Z][^<>]*>/g)) {
    const names = attrsOf(tag);
    const dup = names.find((n, i) => names.indexOf(n) !== i);
    if (dup) fail(`${page}: duplicate "${dup}" attribute in ${tag.slice(0, 80)}`);
  }
  for (const m of html.matchAll(/<form\b[^>]*data-netlify="true"[^>]*>([\s\S]*?)<\/form>/g)) {
    const open = m[0].match(/<form\b[^>]*>/)[0];
    const body = m[1];
    const name = attr(open, 'name');
    if (!name) { fail(`${page}: Netlify form without a name`); continue; }
    seenForms.add(name);
    const formName = body.match(/<input\b[^>]*name="form-name"[^>]*>/)?.[0];
    if (!formName || attr(formName, 'value') !== name) fail(`${page}: form "${name}" has no hidden form-name="${name}" input`);
    if (attr(open, 'data-netlify-honeypot') !== 'bot-field' || !/<input\b[^>]*name="bot-field"/.test(body)) fail(`${page}: form "${name}" is missing the bot-field honeypot`);
    if (!/<button\b[^>]*type="submit"/.test(body)) fail(`${page}: form "${name}" has no submit button`);
  }
}
for (const f of ['newsletter', 'membership', 'volunteer']) if (!seenForms.has(f)) fail(`no built page contains the "${f}" form`);

if (failures.length) {
  console.error(`check-forms: ${failures.length} problem(s)\n  - ${failures.join('\n  - ')}`);
  process.exit(1);
}
console.log(`check-forms: ok (${[...seenForms].join(', ')})`);

# Astro audit: rantoulhistoricalsociety, 2026-12-08

## 1. Header

- **Repo:** `/home/jon/Dev/rantoulhistoricalsociety`
- **Commit audited:** `5c94e45` (local `master`, 1 commit ahead of `origin/master`; expected, see below)
- **Deployed:** Netlify site `rantoulhistory`, latest production deploy `6e217eb` (= `origin/master`), so **`5c94e45` is not live yet**
- **Stack:** Astro 7.4.14, static output, no adapter, `@astrojs/sitemap`; Tailwind 4.3.5 via `@tailwindcss/vite` (no typography plugin); `passthroughImageService()`; `compressHTML: true`; no content collections
- **What was run:**
  - `git fetch`, `git status -sb`, and `netlify api listSiteDeploys` (freshness)
  - `pnpm build`: passes, 13 pages; `check-shop` and `check-no-todo` both pass
  - `node ~/.claude/skills/astro-audit/census.mjs .`
  - Playwright (Chromium 1.65, `/usr/bin/chromium`) against `dist/` served locally, with all non-local requests aborted. The scripts are `astro-audit-checks.mjs` and `astro-audit-focus.mjs` in the session scratchpad `pw/` folder, which is temporary.
  - `curl` against the live site for the host, canonical, redirect and production-defect checks
- **Prior audit:** an unstructured audit from earlier today, at commit `795998c` (session scratchpad, not in the repo). Section 5 re-checks it.

## 2. Headline

The canonicals, `og:url`, `og:image`, the sitemap and `robots.txt` all point at `https://www.rantoulhistoricalsociety.org`, but the live site 301-redirects `www` to the bare domain. That is the most urgent defect still in the tree. The three earlier defects (volunteer form, membership form, published TODO notes) are fixed in `5c94e45`, but production still serves them until that commit is pushed. The biggest win is images: a phone loads 2.3 MiB on the home page and 2.9 MiB on `/exhibits` to draw thumbnails 96 to 192 px tall from originals about 2040 px wide.

## Status (updated 2026-12-09)

| ID | Status |
|---|---|
| D1 | Fixed in `f1a30f5` (bare domain in `site` and `robots.txt`); verified live |
| D2 | Fixed: `5c94e45` pushed and deployed; verified live |
| D3 | Fixed in `d548faa` (`--color-accent-2` #a14a08, lightbox counter #f59e0b); axe color-contrast 0 violations on all pages |
| D4, D5, M2, M11, M12, M13 | Fixed in `5baa1a5` (404 title, dead prose classes, phone hero not downloaded, `contact.phone.href`, registry entry, README; TODO comments resolved or moved to README "Waiting on the Society") |
| M1, M3, M8 | Fixed in `9be40ca` (astro:assets, `RegistryImage`, `public/images` removed). Phone image bytes on `/` 2,332 → 275 KiB, `/exhibits` 2,969 → 262 KiB |
| U1, M5 | Fixed in `778c281` (global CSS layered; 308 `[var(--color-*)]` → theme utilities) |
| M4, M6, M7, M9, M10 | Fixed in `3cc2814` (trailing slashes + `check-links`, `PageHeader`, `Button`, `NetlifyForm`/`FormField` + `check-forms`, processed scripts) |
| Found later | 404 page declared `/404/` canonical; fixed after review |
| U2–U6 | Open (theoretical; triggers in the table below) |

## 3. Findings

| ID | Sev | Label | Dimension | Finding | Evidence (file:line, count) | Smallest fix | Trigger (theoretical only) |
|---|---|---|---|---|---|---|---|
| D1 | High | defect | Output hygiene / SEO | `site` is `www`, but production redirects `www` to the bare domain (301). Every canonical, `og:url`, `og:image`, sitemap `<loc>` and the `robots.txt` Sitemap line names a URL that redirects. | `astro.config.mjs:18`, `public/robots.txt:4`; live `curl` in section 4 | Set `site: 'https://rantoulhistoricalsociety.org'` and fix `robots.txt`. Or, if `www` should be primary, swap the primary domain in Netlify. The owner decides which host is primary. | |
| D2 | High | defect | Forms (deploy) | The volunteer and membership form defects and the published TODO comments are fixed in `5c94e45` but are still live | Live `/volunteer/` and `/support/` still have `novalidate`; live `/support/` still has 2 `<!-- TODO … -->` comments | Push `5c94e45` | |
| D3 | Med | defect | Accessibility (Tailwind tokens) | `text-[var(--color-accent-2)]` (#b45309) at 12 px semibold on `paper-dark` gives **4.07:1**, below the WCAG AA 4.5:1 for normal text | `src/pages/visit.astro:127,136,145` (Phone, Email, Social labels) | Use `text-accent` (#6b4e3d) or a darker amber for these labels. The `/exhibits` category labels are 4.65:1, a pass but a narrow one. | |
| D4 | Low | defect | Layouts and pages | The 404 title repeats the site name: `Page not found — Rantoul Historical Society \| Rantoul Historical Society & Museum` | `src/pages/404.astro:6`; `dist/404.html` | `title="Page not found"` | |
| D5 | Low | defect | Tailwind | `prose prose-inherit` produce no CSS (the typography plugin isn't installed). The classes are dead, and nothing visible changes. | `src/components/Callout.astro:24`; census: `in built CSS: false` | Delete the two classes | |
| M1 | High | measured | Images | Images are served as committed: 7 unique files over 300 KB, drawn far below their size. Phone image bytes after a full scroll: `/exhibits` 2,969 KiB (7 thumbnails, drawn 267×192 from 2040×1530), `/` 2,332 KiB (3 thumbnails drawn 216×96 from 2040×1530), `/about` 1,792, `/visit` 1,009, `/support` 675, `/shop` 294 | census `servedBy: as-is`, `imageServiceConfig: passthrough`; Playwright `imageBytes_*`, `renderVsIntrinsic` | Remove `passthroughImageService()`, import from `src/images/` and render with `<Image>`/`<Picture>` (`widths`, `sizes`). The PhotoSwipe full-size `href`s and the OG image need a stable or large variant (`getImage()`). | |
| M2 | Med | measured | Images | Home hero: an eager, `fetchpriority="high"` 675 KiB image inside `hidden md:flex` is still downloaded on a 390 px phone, where it isn't shown | `src/components/Hero.astro:22-30`; Playwright `downloadedButNotRendered` on `/` at 390 px | `<Picture>` with a `media` source, or render it only at `md` through CSS `background-image`. The same file is also lazy-loaded further down `/`, so the cost is first-load priority, not total bytes after a full scroll. | |
| M3 | Med | measured | Images | Every image is committed twice (`src/images/` and `public/images/`), and all 11 pairs are byte-identical (3.9 MiB duplicated). None of the `src/` copies are imported. | census `sameNameInBoth: 11`, `notImportedFromSrc: 11`; `cmp` on each pair | Resolved by M1: keep `src/images/`, and `public/images/` only for the files that need stable URLs | |
| M4 | Med | measured | Layouts / output | Internal links omit the trailing slash, and Netlify 301s `/about` to `/about/`. 169 internal page links across `dist/` (e.g. `/visit` ×40, `/about` ×25) each cost an extra round trip. Measured cold: 0.59–1.03 s with the redirect vs 0.54–0.61 s direct (3 runs). | `curl -w` in section 4; `grep` of `dist/` | `trailingSlash: 'always'` and change `navItems` and the links to `/about/`; or `build.format: 'file'` | |
| M5 | Med | measured | Tailwind | 309 `[var(--color-…)]` arbitrary values, all 8 of which are `@theme` tokens (`text-[var(--color-accent)]` → `text-accent`) | census `arbitraryVarUtilities: 309`, e.g. `src/components/Button.astro:13`, `Callout.astro:17` | Find-and-replace after U1 (layering) | |
| M6 | Med | measured | Components | Page header block pasted 11 times: `bg-[var(--color-paper-dark)] md:py-16 px-4 py-12 text-center` and the h1 bundle, 11× each | census repeated bundles; e.g. `src/pages/404.astro:9`, `about.astro:10`, `about/library-grant.astro:10` | `PageHeader.astro` (`title`, `intro?`) | |
| M7 | Med | measured | Components | `Button.astro` is unused (0 importers), while button class bundles are pasted inline: 4× the primary bundle (census), 11 inline buttons in all (Hero ×3, Callout, NewsletterForm, 404 ×2, thank-you, volunteer, support ×2, shop, index) | census `Button.astro: 0 importer(s)`; `Hero.astro:42`, `NewsletterForm.astro:90`, `404.astro:23` | Extend `Button` (`size`, `ghost` variant, `<button>` when there's no `href`) and use it | |
| M8 | Low | measured | Components | `OptimizedImage.astro` is unused (0 importers) | census | Delete it, or make it the registry-backed image component in M1 | |
| M9 | Low | measured | Components | Form field class strings defined 3 times under different names (`input`/`inp`, `label`/`lbl`), plus 3 copies of the Netlify form boilerplate (honeypot, `form-name`) | `NewsletterForm.astro:4-5`, `support.astro:9-10`, `volunteer.astro:5-6`; census `gap-4 grid sm:grid-cols-2` 5× | `FormField.astro` and `NetlifyForm.astro` (the second guarantees `form-name` matches `name`) | |
| M10 | Low | measured | Scripts | The membership script uses `define:vars` (inline, untyped), and the volunteer script is `is:inline` with no reason given | census `defineVars: support.astro:241`, `isInline: volunteer.astro:200` | Pass the PayPal map through `data-paypal={JSON.stringify(map)}` and use processed `<script>`s, as `Header.astro` does | |
| M11 | Low | measured | Data | Registry drift: `vintage-print-shop-potbelly-stove-museum.jpg` has `dimensions: "unknown"` and `file_size: "unknown"` (actually 2040×1530). `exhibits.astro` falls back to 1200×900, which has the same 4:3 ratio, so the lightbox isn't distorted, but it caps zoom at 1200 px. | `image-assets.json`; `identify` on each file; `src/pages/exhibits.astro:12-16` | Fill in the entry now; `astro:assets` metadata replaces both fields under M1 | |
| M12 | Low | measured | Data | The `tel:` href is rebuilt with `.replace(/\D/g, '')` in 6 places (it was 5 in the prior audit; `5c94e45` added one) | `offline.astro:7`, `support.astro:189,201`, `shop.astro:17`, `visit.astro:89,130` | `contact.phone.href` in `contact.ts` | |
| M13 | Low | measured | Docs | Doc drift: README Pages table still says "see the HTML-comment TODOs" for library-grant, which `5c94e45` converted to Astro comments. The `image-assets.ts` header says "Actual image src comes from Astro imports", which isn't true. | `README.md:41`; `src/data/image-assets.ts:4` | Fix both lines | |
| U1 | Med | theoretical | Tailwind | 9 unlayered rules in `global.css` beat utilities. Reproduced: the `h1` with `font-bold` computes to **600**, and a focused nav link with `focus:outline-none` still has a 2 px solid outline. Neither is visible today: Georgia has no 600 face, and the outline sits under the `ring-2 ring-offset-2` (screenshot). | census `unlayeredGlobalRules`, `src/styles/global.css:24-75`; Playwright `h1`, `focusedNavLink` | Put element rules in `@layer base` and `.skip-link`/`.card-accent` in `@layer components`; delete `.font-heading` (the `@theme` token already generates it) | Any heading font with a 600 face (12 `<h1>`s render lighter than `font-bold`), or any change to ring offset/width (37 elements show two focus indicators) |
| U2 | Low | theoretical | Layouts | `/thank-you` has no `noindex` (it is only kept out of the sitemap) | `dist/thank-you/index.html` | `noindex` prop on `BaseLayout`/`MetaHead` | `/thank-you` appears in Search Console's indexed pages |
| U3 | Low | theoretical | Components | `Section` falls back to `id="section-heading"`, and `Callout` hardcodes `id="callout-heading"`. Both are unique today (every titled `Section` passes an `id`; one `Callout`). | `Section.astro:13,16`; `Callout.astro:19,21` | Make `id` required when `title` is set | A second `Callout` on one page, or a titled `Section` without `id` |
| U4 | Low | theoretical | Layouts | `navItems` lives inside `Header.astro`, and no link has `aria-current` | `Header.astro:4-12`; `grep aria-current` = 0 | Move it to `src/data/site.ts` and set `aria-current` from `Astro.url.pathname` | A second consumer of the nav list (footer nav, sitemap page), or an accessibility review asking for a current-page indicator |
| U5 | Low | theoretical | Data | No content collections; `image-assets.json` is typed by hand | census `contentConfig: none`, `getCollection: 0` | `file()` loader with a Zod schema when M1 lands | The first exhibit detail page (README "Future enhancements"), or a second registry drift like M11 |
| U6 | Low | theoretical | Components | The `MetaHead` local `siteTitle` duplicates `site.ts` `siteTitle`. Same value today. | `MetaHead.astro:9`, `src/data/site.ts:2` | Import it | The site name changes in one place only |

## 4. Defects

### D1: canonical, OG, sitemap and robots point at a redirecting host

```
$ curl -sI https://www.rantoulhistoricalsociety.org/about/
HTTP/2 301
location: https://rantoulhistoricalsociety.org/about/
$ curl -sI https://rantoulhistoricalsociety.org/
HTTP/2 200
$ curl -s https://rantoulhistoricalsociety.org/about/ | grep -o '<link rel="canonical"[^>]*>'
<link rel="canonical" href="https://www.rantoulhistoricalsociety.org/about/">
$ curl -s https://rantoulhistoricalsociety.org/robots.txt
Sitemap: https://www.rantoulhistoricalsociety.org/sitemap-index.xml
$ curl -s https://rantoulhistoricalsociety.org/sitemap-0.xml   # every <loc> is https://www.…
```

The README calls the bare domain the live site. Netlify agrees and redirects `www` to it. Each page's canonical, and each sitemap URL, therefore names a URL that 301s back to the page. Search engines treat a canonical that points at a redirect as a conflicting signal. The `og:image` also costs a redirect for every link-preview fetch. The fix is one line plus `robots.txt`. Only those two files hardcode the host (`grep -rln www.rantoul src public scripts astro.config.mjs`).

### D2: fixed in the tree, still live in production

```
$ curl -s https://rantoulhistoricalsociety.org/volunteer/ | grep -o novalidate
novalidate
$ curl -s https://rantoulhistoricalsociety.org/support/ | grep -o '<!--[^>]*TODO[^>]*-->'
<!-- TODO: Add PayPal Donate button here when client provides PayPal account info. -->
<!-- TODO: Confirm 501(c)(3) status language with client before launch. -->
```

The local build passes the browser re-checks in section 5. Production is at `6e217eb`, so visitors still hit the broken volunteer form and the membership form that loses failed sign-ups.

### D3: accent-2 label contrast on `/visit`

Playwright, computed styles on `/visit` at 1280 px:

```
dt "Phone"   color rgb(180, 83, 9)  on rgb(235, 231, 223)  12px / 600  ratio 4.07
/exhibits figcaption span "Education"  rgb(180, 83, 9) on rgb(248, 246, 242)  10px / 600  ratio 4.65
```

12 px semibold is normal-size text under WCAG 1.4.3, so the threshold is 4.5:1, and the three `/visit` labels fail. The exhibits labels pass, but only just, at 10 px.

### D4: doubled 404 title

```
$ grep -o '<title>[^<]*</title>' dist/404.html
<title>Page not found — Rantoul Historical Society | Rantoul Historical Society &amp; Museum</title>
```

### D5: dead `prose` classes

The census reports `prose: 1 use … in built CSS: false`. Confirmed with `grep -c prose dist/_astro/*.css`, which gives 0 in both stylesheets, while `dist/index.html` carries `class="prose prose-inherit max-w-none mb-4"`. Nothing visible depends on them.

## 5. Prior-audit re-check

The prior audit was at `795998c`. Status is against the tree at `5c94e45`. "Live" notes the production state where it differs.

| Prior finding | Status | Evidence |
|---|---|---|
| 2.1 Volunteer form errors never show; `novalidate` lets blank fields through | **FIXED** (tree); still live (D2) | Playwright: blank submit stays on `/volunteer`, first `:invalid` is `vol-first-name`, `noValidate` false. Required fields filled with no checkboxes: both error messages visible (`checkVisibility()` true, true). |
| 2.2 Membership form never validates and hides failures | **FIXED** (tree); still live (D2) | Playwright: blank submit sends 0 POSTs. Filled, with the server returning 500: stays on `/support`, error visible, button re-enabled. Server 200: `/thank-you?type=membership-pending` showing `msg-membership-pending`. |
| 2.3 HTML TODO comments ship | **FIXED** (tree); still live (D2) | census `publishedTodosInDist: none`; the only published comments are the 24 Cloudflare markers (2 × 12 pages); `check-no-todo.mjs` now runs in `pnpm build` |
| 2.4 Unlayered CSS beats utilities | **STILL-PRESENT**, relabeled theoretical (U1) | census: 9 unlayered rules. Computed values reproduce the override, but nothing renders differently today. |
| 2.5 404 title doubled | **STILL-PRESENT** (D4) | `dist/404.html` |
| 2.6 Callout `prose` classes do nothing | **STILL-PRESENT** (D5) | census, built CSS |
| 3 Full-size photos as thumbnails; per-page weights | **STILL-PRESENT** (M1) | Same KiB figures, now measured in the browser. Correction: `/exhibits` has **7** gallery images, not 8. |
| 3 Hero downloaded on phones while hidden | **STILL-PRESENT** (M2) | Now confirmed in the browser (the prior audit read the code) |
| 3 `check-shop.mjs` image check `continue`s when the regex misses | **STILL-PRESENT** | `scripts/check-shop.mjs:67`; see Invariants |
| 4.1 309 arbitrary `var()` utilities; hardcoded `#b45309` | **STILL-PRESENT** (M5) | census 309; `exhibits.astro:110` |
| 4.2 Repeated bundles; unused `Button` | **STILL-PRESENT** (M7, M9) | census; focus bundle on 37 elements |
| 4.3 `PageHeader` (11 copies) | **STILL-PRESENT** (M6) | census 11× |
| 4.4 Hardcoded alt text duplicates the registry | **STILL-PRESENT**, no drift | All 22 `/images/` `<img>` in `dist/` match `image-assets.json` (0 mismatches) |
| 4.5 `navItems` in Header; no `aria-current` | **STILL-PRESENT** (U4) | |
| 4.5 `tel:` rebuilt in 5 places | **WORSE** (M12) | Now 6: `5c94e45` added `support.astro:189` |
| 4.5 `siteTitle` defined twice | **STILL-PRESENT** (U6) | |
| 4.5 "1040 Klein Avenue" in prose on home and about | **STILL-PRESENT** | `index.astro:86`, `about.astro:21`; prose variants, acceptable |
| 4.5 `Card` template-string classes; Section/Callout ids; footer year | **STILL-PRESENT** | `Card.astro:12`; U3; footer year unchanged (theoretical, trigger: no deploy in January) |
| 5 Registry `"unknown"` dimensions | **STILL-PRESENT** (M11) | |
| 5 Content collections | **STILL-PRESENT**, theoretical (U5) | |
| 6 No `astro check` | **STILL-PRESENT** | `package.json` scripts. Theoretical; trigger: a type error reaches a build |
| 6 `@/*` alias unused | **STILL-PRESENT** | `tsconfig.json`; 0 imports use `@/` |
| 6 `trailingSlash` unset | **STILL-PRESENT**, now **measured** (M4) | `curl` redirect timing |
| 6 `site` is `www` but the README says the bare domain | **STILL-PRESENT**, now a **defect** (D1) | live 301 `www` → bare domain |
| 6 `/thank-you` and 404 lack `noindex` | **STILL-PRESENT** for `/thank-you` (U2); **OBSOLETE** for 404, which Netlify serves with status 404 | |
| 6 OG image 3224×1610, 690 KB | **STILL-PRESENT** (folded into M1) | `MetaHead.astro:12` |

## 6. Checked and fine

- **Build and post-build checks:** `pnpm build` passes; `check-shop` (3 items) and `check-no-todo` pass.
- **Layouts:** every page except `offline.astro` uses `BaseLayout`. `offline.astro` hand-rolls `<html>` on purpose: it must work with nothing else cached, and its `<style>` is inlined in `dist/offline/index.html` (no external stylesheet link).
- **Props:** every component declares a `Props` interface.
- **Islands:** 0 `client:*` directives. The 4 bundled scripts (Header menu, PhotoSwipe, thank-you message, service-worker registration) are small and justified.
- **Tailwind v4 removals:** no `bg-opacity-*`, `flex-grow` or similar. `listStylesRestored: true`, and the lists use `list-disc pl-6`.
- **Published comments:** only the Cloudflare analytics markers (24). No TODO in published HTML.
- **Astro 7 `compressHTML` trap:** handled. `compressHTML: true` is set, and `/visit` keeps the space before "give us a call".
- **Image alt text:** all 22 built `/images/` `<img>` match the registry (decorative ones are `alt=""` inside `aria-hidden`).
- **Header at 1024 px:** no horizontal overflow (Playwright).
- **Image serving:** no adapter, so no Netlify Image CDN coupling. Images are served as committed, which is portable (and is why M1 matters).
- **PWA:** the service worker caches only `/offline/`, and `netlify.toml` sets `no-cache` on it and the manifest content type. Not re-tested in a persistent browser context in this audit.

## 7. Suggested order

1. **D2:** push `5c94e45`. Production is serving the broken forms today.
2. **D1:** decide the primary host, then fix `site` and `robots.txt`, rebuild, and check the canonical with `curl`.
3. **D3, D4, D5:** one-line fixes, independent of each other.
4. **M4:** trailing slashes (config plus links). Do it before M6 and M7, so the new components are written with the final link form.
5. **M1, M2, M3, M8, M11:** images through `astro:assets`, as one change. **Dependency:** update `scripts/check-shop.mjs:65-73` in the same change (see Invariants), or it silently stops checking shop images once their URLs move to `/_astro/`.
6. **U1, then M5:** layer `global.css` first. Swapping to token utilities is only behavior-neutral once the unlayered rules no longer outrank utilities.
7. **M6, M7, M9:** `PageHeader`, `Button`, `FormField`/`NetlifyForm`.
8. **M10, M12, M13, U2 to U6:** small cleanups.

Steps 5 and 6 are multi-file and partly irreversible (the image tree move), so per the workspace `CLAUDE.md` they should get an adversarial plan review before starting.

## 8. Invariants for the refactor

| Invariant | Check |
|---|---|
| Visible text of every page unchanged | Runnable: build before and after, strip tags from each `dist/**/*.html`, and `diff`. Not scripted in the repo yet. |
| Netlify form names and field `name`s unchanged (stored submissions depend on them) | Runnable: extract `<form name>` and every `input/select/textarea name` from `dist/**/*.html` before and after, and `diff` |
| Sitemap URL set unchanged, except for the deliberate host change in D1 and the trailing slash in M4 | Runnable: `diff` the `<loc>` lists from `dist/sitemap-0.xml` |
| Shop prices match `content-reference.md` | Runnable: `scripts/check-shop.mjs` (runs in `pnpm build`) |
| Every shop card image is in the registry with matching alt, after the M1 URL change | **At risk:** `check-shop.mjs:67` `continue`s when `src` doesn't match `/images/`. It must be changed to fail when a card has no matched image, in the same commit as M1. |
| Every content `<img>` has registry alt text, or `alt=""` inside `aria-hidden` | Runnable: the alt-vs-registry script used in this audit (0 mismatches today), generalized from `check-shop` invariant 5 to all pages |
| No TODO in published HTML | Runnable: `scripts/check-no-todo.mjs` (runs in `pnpm build`) |
| Canonical host equals the served host | Runnable after D1: `curl -s https://rantoulhistoricalsociety.org/ \| grep canonical`, and `curl -sI` on the canonical returns 200, not 301 |
| Rendered styles unchanged after U1 and M5 | Not checked by code: no pixel-diff setup. Manual screenshots at 390 and 1280 px; plus the computed-style probe from this audit (h1 `font-weight`, focused-link `outline`/`box-shadow`), whose values *should* change after U1. |
| Contrast of text using `accent-2` ≥ 4.5:1 | Runnable: the computed-contrast probe from this audit (D3). No axe gate in the repo. |

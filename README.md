# Rantoul Historical Society — Website

The website of the Rantoul Historical Society & Museum: a fast, accessible static site built with **Astro** and **Tailwind**. It aims to get people interested in local history and get them through the museum door, and to invite support without feeling pushy.

**Live:** https://rantoulhistoricalsociety.org. Hosted on Netlify (site `rantoulhistory`), which deploys every push to `master`.

---

## Quick start

```bash
pnpm install    # Node 24 (Netlify's version); pnpm version is pinned in package.json
pnpm dev        # dev server → http://localhost:4321  (runs in the background; stop with: pnpm exec astro dev stop)
pnpm build      # static build → dist/, then the post-build checks in scripts/ (shop, no-todo, forms, links)
pnpm preview    # serve dist/ locally
```

If your machine has libvips installed system-wide, sharp tries to compile from source and fails during install. Use `SHARP_IGNORE_GLOBAL_LIBVIPS=1 pnpm install` instead.

---

## Purpose & funnel goals

The site is designed to move visitors through:

1. **Get interested** — story and museum appeal
2. **Get them to visit** — location, hours, what to expect
3. **Encourage support (one-time)** — subtle but visible
4. **Allude to recurring support** — membership and donations as optional, not aggressive

Primary focus: steps 1–2. Soft calls to action for 3, light framing for 4.

---

## Pages

| Route | Purpose | Linked from |
|-------|---------|-------------|
| `/` | Home — hero, why we matter, what you'll see, plan a visit, soft support CTA | Nav |
| `/about` | Who we are, mission, history, our museum | Nav |
| `/about/library-grant` | Library grant acknowledgment (details pending; see [Waiting on the Society](#waiting-on-the-society)) | About |
| `/staff` | Staff and volunteers | About |
| `/visit` | Hours, location, admission | Nav, footer |
| `/exhibits` | Exhibit themes and a photo gallery with a PhotoSwipe lightbox | Nav |
| `/support` | Membership sign-up, volunteering, newsletter, donations | Nav |
| `/shop` | Chanute memorabilia: coin, mug, shot glass. See [Shop](#shop) | Nav |
| `/volunteer` | Volunteer application | Nav, Staff, Support |
| `/newsletter` | Newsletter sign-up (the same form is also on Support) | Not linked |
| `/thank-you` | Confirmation after a form or order; message chosen by `?type=` | Form redirects |
| `404` | Not-found page (`dist/404.html`, served by Netlify) | — |
| `/offline` | Shown by the service worker when a visitor has no connection; `noindex`, not in the sitemap | Service worker |

**Navigation:** a sticky header with seven items, which collapses to a hamburger menu below the `lg` breakpoint (1024px). The footer shows the address, contact details, hours and Facebook. Before adding a nav item, check that the header still fits at 1024px.

---

## Forms & payments

### Netlify Forms

Three forms are plain HTML with `data-netlify="true"` and a honeypot field. Netlify detects them in the published HTML, so they don't need server code. A Netlify email notification fires on each submission.

Build forms from `NetlifyForm` (adds `data-netlify`, the honeypot and the hidden `form-name` input, which must equal the form's `name`) and `FormField` (label with a required `*` or "(optional)", plus the input or textarea). Submit with `<Button type="submit">`. `scripts/check-forms.mjs` fails the build if a Netlify form loses its `form-name`, honeypot or submit button, or if any tag has a duplicated attribute (browsers silently use the first).

| Form name | Where | After submit |
|-----------|-------|--------------|
| `membership` | `/support` | PayPal for the chosen tier (each tier radio's `data-paypal-url`, rendered only once a real link is set), or `/thank-you/?type=membership-pending` while the PayPal links are unset |
| `volunteer` | `/volunteer` | `/thank-you` |
| `newsletter` | `NewsletterForm` component on `/support` and `/newsletter` | `/thank-you` |

Netlify stores submissions under the form's field names. Renaming a field changes the stored data, so do it on purpose.

### Membership (PayPal, pending)

The tiers and prices are in `src/data/membership.ts`. Each tier has a `paypal_url`. All four are still `TODO_PAYPAL_URL_*`, so the form collects details and the Society follows up by phone or email. To go live, set the URLs; no code change is needed.

### Shop (Stripe, pending)

Items, prices, images and checkout links are in `src/data/shop.ts`. The prices are recorded, with their source (the Society's email), in the Shop table in `content-reference.md`.

- **Pending:** while an item's `checkout_url` is `TODO_STRIPE_LINK_*`, its card shows **Call to order** with the museum phone number.
- **To go live:** create the Stripe Payment Links and replace each `TODO_STRIPE_LINK_*` value. On each link:
  - collect a US shipping address
  - offer shipping rates for USPS plus $0 museum pickup
  - redirect to `/thank-you/?type=order` after payment
- **Build check:** `pnpm build` runs `scripts/check-shop.mjs`, which fails the build if:
  - the built `/shop` page disagrees with the content-reference price table
  - a card is missing "plus shipping"
  - a buy link isn't a `https://buy.stripe.com/` Payment Link
  - an image is missing from the registry or from `dist/images`
- **Not checked by code:** that each Stripe price matches the page, and that the shipping rates match USPS. Check both by hand before launch.

### Donations

In person only, as free-will donations. An online option is planned; see [Future enhancements](#future-enhancements).

---

## Content rules

- **Source of truth for copy:** `content-reference.md`.
- **Don't invent historical facts.** For product copy, describe only what's printed on the item.
- **Missing information never reaches a published page.** Use an Astro comment (`{/* TODO: … */}`), which is stripped at build, or a `TODO_…` value in a data file that the page detects and falls back from, as membership and the shop do. Don't use HTML comments (`<!-- … -->`): they ship in the page source. `pnpm build` runs `scripts/check-no-todo.mjs`, which fails if a TODO appears in any built page outside a `<script>`.
- **Internal links end in a slash:** `/visit/`, not `/visit`. Netlify redirects the short form (an extra round trip per click). `trailingSlash: 'always'` makes the dev server 404 the short form, and `scripts/check-links.mjs` fails the build on one.
- **Colors use the theme names:** `text-ink`, `bg-paper-dark`, `border-accent`, not `text-[var(--color-ink)]`. Global CSS goes in `@layer base` or `@layer components` in `global.css`, never unlayered (unlayered rules beat every utility).
- **Contact details, address and hours** have a single source: `src/data/contact.ts`. The header, footer, Visit, Support and Shop all read from it. Use `contact.phone.href` for `tel:` links.
- **Nonprofit status:** 501(c)(3), EIN 23-7427984, ruling date February 1975 (IRS data via ProPublica Nonprofit Explorer, checked 2026-12-09). Shown on Support.

### Waiting on the Society

Content we can't write without them. Keep this list here, not in page comments.

- **Library grant page** (`src/pages/about/library-grant.astro`): the grant program's name (e.g. LSTA, or the Illinois Heritage Digitization Project); a paragraph on what it funds (digitization, exhibit improvements, cataloging, accessibility); the award year, the amount if it can be published, and any acknowledgment wording the grant terms require. A web search on 2026-12-09 found no public record of the award.
- **Online donations** (`src/pages/support.astro`, Donations): a PayPal Donate link, or the same Stripe account as the shop. See [Future enhancements](#future-enhancements).
- **Exhibit names** (`src/data/exhibits.ts`): specific exhibits to list alongside the themes. `content-reference.md` names the themes: early settlement, town development, the railroad, Chanute AFB, local businesses, schools and civic life, and family histories.

---

## Images

- **Registry:** `image-assets.json` is authoritative. Its fields are `file_name`, `dimensions`, `file_size`, `category`, `alt_text` and `description`. Pages read alt text and captions from it; don't hardcode them.
- **Files:** each image lives once, in `src/images/`. Render it with `<RegistryImage fileName="…" widths={[…]} sizes="…" />` (`src/components/RegistryImage.astro`), which takes alt text from the registry. A file name that isn't in `src/images/` or the registry fails the build.
- **Processing:** Astro's default image service (sharp) resizes each image to the `widths` you list and serves WebP from `/_astro/`, so phones get a small file instead of the 2,000px original. Commit the original at full quality; don't pre-shrink. Pick `widths` and `sizes` to match the layout (the existing pages show the patterns: full column, half column, card, thumbnail).
- **Category decides where an image appears:**
  - The Exhibits gallery shows every category except `Facilities` and `Shop`.
  - The home banner is `HOME_BANNER_FILE_NAME` in `src/data/image-assets.ts` (the building exterior).
  - Shop images use category `Shop`.
- **Photos from phones:** strip the metadata, which can include GPS, before committing: `magick in.jpg -strip out.jpg`.

---

## Project structure

```
src/
  components/   Header, Footer, Hero, PageHeader (inner-page title band), Section, Card,
                Callout, Button, RegistryImage, NetlifyForm, FormField, NewsletterForm,
                MetaHead
  data/         contact.ts      single source for address, phone, email, hours
                exhibits.ts     exhibit themes
                image-assets.ts registry helpers; HOME_BANNER_FILE_NAME
                membership.ts   tiers, prices, PayPal links
                shop.ts         shop items, prices, Stripe links
                site.ts         site title, tagline
                staff.ts        staff list
  images/       photography (the only copy; processed by astro:assets)
  layouts/      BaseLayout.astro: <head>, header, footer, Cloudflare Web Analytics
  pages/        one file per route (see Pages)
  styles/       global.css: Tailwind and design tokens
scripts/
  check-shop.mjs     post-build check for /shop
  check-no-todo.mjs  post-build check: no TODO in published pages
  check-forms.mjs    post-build check: Netlify form wiring, no duplicated attributes
  check-links.mjs    post-build check: same-site links resolve, page links end in /
public/
  service-worker.js, manifest.webmanifest, icons/   PWA (see Deployment)
content-reference.md  copy source of truth (and shop prices)
image-assets.json     image registry
netlify.toml          build command, Node version, cache headers
```

---

## Brand & visual guidelines

- **Vibe:** simple, classic, archival. Calm and trustworthy, not flashy.
- **Colors** (tokens in `src/styles/global.css`):
  - paper `#f8f6f2` / `#ebe7df`
  - ink `#1a1a1a` / muted `#4a4a4a`
  - accent brown `#6b4e3d`, for links and buttons
  - secondary accent amber `#a14a08` (darkened from `#b45309` for AA contrast on small text), for section rules and small highlights
- **Typography:** serif headings for a museum feel, clean sans-serif body.
- **Imagery:** prominent photography, with alt text and captions from the registry.

---

## Deployment

- **Host:** Netlify builds from GitHub on every push to `master`. Its build command is `pnpm run build` and it publishes `dist/`. A failed build doesn't replace the live site.
- **`netlify.toml`** sets:
  - `NODE_VERSION = "24"`. Astro 6+ needs Node 22.12 or later.
  - `Cache-Control: immutable` for the hashed `/_astro/*` assets.
- **pnpm:** `packageManager` in `package.json` pins the pnpm version, so Netlify installs with the same version that writes `pnpm-lock.yaml`.
- **No adapter:** the site is fully static. The `@astrojs/netlify` adapter was removed in Dec 2026 because the only thing it produced was the cache header, which now lives in `netlify.toml`.
- **Installable app (PWA):** `public/manifest.webmanifest`, icons in `public/icons/`, and `public/service-worker.js`, which `BaseLayout` registers. The service worker sends every request to the network and caches only `/offline/`, so it can never serve stale hours or prices. `netlify.toml` serves it with `Cache-Control: no-cache`. The Cloudflare proxy in front of the domain changes that to `max-age=14400`, its "Browser Cache TTL" setting for static files. That's harmless: browsers fetch the service worker script fresh to check for updates regardless of that header. HTML pages still revalidate on every visit. If you change `/offline`, bump `VERSION` in the service worker.
- **Lighthouse:** the `@netlify/plugin-lighthouse` build plugin (set in the Netlify UI) scores each deploy. Find the scores with `netlify api getDeploy --data '{"deploy_id":"<id>"}'` (field `lighthouse`).
- **Analytics:** Cloudflare Web Analytics, a script in `BaseLayout.astro`, independent of the host.
- **Check a deploy without the dashboard:** `netlify api listSiteDeploys --data '{"site_id":"895127dd-b6e3-4d41-b760-754f0d928360","per_page":3}'`.

---

## Maintenance: upgrading dependencies

A passing build doesn't prove an upgrade is safe. The Astro 5 → 7 upgrade built cleanly but silently dropped visible spaces, e.g. "you —give us a call" on `/visit`. Before committing an upgrade:

1. Build the current commit and keep a copy of `dist/` as a baseline.
2. Upgrade and build.
3. Compare the two builds page by page: rendered text, links, image `src` and `alt`, form names and fields, and sitemap URLs. Also take full-page screenshots at a phone width and a desktop width.
4. Check the behavior: the hamburger menu, the `/thank-you?type=` messages, and the Exhibits lightbox.
5. Run `pnpm audit`.

Version notes:

- **`compressHTML: true`** in `astro.config.mjs` keeps the pre-Astro-7 whitespace handling on purpose. Astro 7's default (`'jsx'`) drops spaces between inline elements.
- **TypeScript stays on 5.x.** Nothing in the build runs it, so it's only for editor support. TS 7 is the native port; move to it once Astro's editor tooling supports it.
- **The build-script allowlist** in `pnpm-workspace.yaml` (`esbuild`, `sharp`) is written in both the new and old pnpm formats.

---

## Future enhancements

- **Online payments:** the shop is waiting on the Society's Stripe account. Membership and donations are waiting on PayPal links, and could move to the same Stripe account instead. Options considered for donations: PayPal Donate, Stripe, Donorbox, Square.
- **Exhibit detail pages:** once the exhibit list and copy are final.
- **Events:** no events page yet; add one if the Society wants to post events.
- **Board/officer list:** when the Society provides it, as a single data file.

---

## Conventions

- Follow **org-controller MCP** guidance for workflow and framework usage.
- Respect `mcp/preferences.json` for MCP behavior and tooling.
- **Accessibility:** WCAG-minded headings, contrast, focus states and alt text.
- **SEO:** a unique title and meta description per page, clean URLs, and `@astrojs/sitemap`, which leaves out `/thank-you`.

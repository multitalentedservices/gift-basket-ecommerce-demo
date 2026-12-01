# Gift Basket E-Commerce Demo

**Portfolio Build Queue #2 — Multi-Talented Services (MTS)**
Owner of the queue: AICOS-116 (Portfolio Curator) · Repo & hosting: AICOS-114 (GitHub, Hosting & Deployment)

- **Industry / type:** Retail / gifts — full storefront demo
- **Design system:** Editorial Luxury (cream #FAF7F2 / terracotta #D96B52 / emerald #1E3F32 / charcoal #2C2523, + Bento Grid) (house systems owned by AICOS-112)
- **Key integrations (demo data):** Cart/checkout (demo), payment-gateway placeholders (PK route note), reviews, email capture
- **Built by:** AICOS-106 (E-Commerce Builds)
- **Pricing v3 mapping:** Shopify/E-commerce tiers

**Status: BUILT — v2, 2026-11-21 · Visual Quality Scorecard 81/100 (evidence bar; see repo files for the verdict)**

Rules for this repo: one repo per portfolio asset · hosted preview link (Netlify default) once built · this asset is a **DEMO** and is labelled DEMO wherever it is shown · integrations pre-wired with demo data only · QA pass by AICOS-115 before it is shown to any prospect.

---

## Preview — Full-Page Screenshots

**Desktop — full page:**

![Homepage — desktop full page](screenshots/index-desktop.png)

**Phone — full page:**

![Homepage — phone full page](screenshots/index-phone.png)

---

## Admin Panel + Full Upgrade (2026-12-02)

### Access
- **URL:** `/admin/` (folder `admin/index.html`) — works on GitHub Pages / any static host.
- **Demo password:** `admin123` (shown on the login screen; change it in Admin → System → Users & Security).
- **Honest limit:** this is a **front-end demo admin** — no server, no database. Everything persists in the visitor's browser `localStorage` under one key, `gb_admin_v1` (orders in `gb_orders_v1`), and applies only on that device/browser. Export/Import JSON in Admin → Backup & Data moves data between devices.

### What the admin controls (sidebar groups)
- **Overview:** Dashboard — revenue, orders today/total, AOV, top product, 7-day revenue chart (SVG/CSS), low-stock alerts, recent orders.
- **Store:** Products CRUD (incl. stock, slug + per-product SEO fields, duplicate-slug guard) · Categories CRUD · Inventory (stock + low-stock threshold; stock 0 = Out of Stock badge + disabled buy) · Orders (recorded from real checkouts + clearly-labelled DEMO SEED orders; status workflow Pending → Confirmed → Packed → Dispatched → Delivered / Cancelled; detail view; delete) · Customers (auto-built from orders) · Coupons (percent/fixed, min order, expiry, active — **really applied at checkout**).
- **Content:** Banner & Branding (logo text/image, hero title/subtitle/image/CTAs, ribbon) · Pages SEO titles/descriptions · FAQ Manager (injected on Home + Contact, FAQPage schema regenerated) · Testimonials (separate from product reviews, injected on Home) · Blog/Journal CRUD (injected on Home) · Media Library (click-to-copy URLs) · Announcement Bar · Popup Campaign manager.
- **Legal Pages:** full CRUD for 8 real pages (privacy-policy, terms, refund-policy, shipping-policy, payment-policy, cookie-policy, disclaimer, accessibility) — HTML editor + live preview, Published/Draft, auto last-updated stamp, per-page SEO, duplicate, company/legal placeholder fields in Settings. Plus a working **cookie consent banner** (Accept/Decline, stored).
- **Sales Tools:** **Checkout Mode** — one global setting decides every Buy button: `payment` (cart → checkout → gateway placeholder) / `buynow` (straight to checkout) / `whatsapp` (wa.me redirect with product title, price + slug link); editable button labels; Shipping settings (fee / free-over / ETA — used by cart & checkout); Payment settings (COD / Bank Transfer / Card placeholder toggles + labels + instructions shown at checkout) · Reviews CRUD (approved reviews injected on Home + Product pages) · Social Proof Notifications (fake/real/both, position, interval; real orders log) · MTS Promo Hook settings.
- **Marketing/SEO:** global SEO fields, `sameAs` social profiles, Google verification code (applied as meta at runtime), live Site Health checklist.
- **System:** Newsletter Subscribers (storefront forms land here; CSV export) · Users & Security · Activity Log · Backup & Data (Export/Import/Reset, Orders CSV, Customers CSV) · Settings (general store settings, maintenance mode + message, company/legal fields).

### Storefront additions (all pages, same Editorial Luxury theme, SVG icons only — no emoji)
- **Purchase notification popup** — bottom-left (admin-configurable), product thumb + "Name from City purchased X" + verified check; rotates demo entries and shows real recorded orders first in "both" mode; identical design for both; a real checkout also triggers a "your purchase" notification and is logged.
- **WhatsApp float** — bottom-right green emerald circle with official WhatsApp SVG, pulse, hover label; message includes the product title on product pages.
- **MTS promo hook** — animated swinging rope + gift charm (top corner, admin position), opens the "Want a website like this?" MTS/BalanceBit modal.
- **Campaign popup**, **cookie consent banner**, **Journal section**, dynamic footer **Legal** column on every page.

### URL strategy (decided: character/slug based — never numbers)
- Products: `product.html?slug=<slug>` e.g. `product.html?slug=emerald-classic`. Slugs are lowercase, hyphenated, keyword-rich, auto-generated from the product name in Admin, editable, unique (duplicate guard). Legacy `product.html?id=…` links keep working (backwards compatibility).
- Categories: `shop.html?cat=<slug>` (already character-based). Pages: descriptive file names (`refund-policy.html`).
- Rule: **never change a published slug** without a redirect note — URLs are permanent addresses for SEO.
- Product canonical updates dynamically to the slug URL; per-product dynamic title/meta/OG + Product JSON-LD (price PKR, stock availability, AggregateRating, Review) + share buttons (WhatsApp / Facebook / Pinterest / Copy link).

### SEO / GEO / AIEO files
- Every page: unique title + meta description, keywords/author/robots, canonical, Open Graph + Twitter cards, Pinterest meta, geo tags (PK-PB, Lahore, ICBM), theme-color.
- JSON-LD: Organization, WebSite + SearchAction, Store, ItemList (shop), Product (dynamic), FAQPage, BreadcrumbList, WebPage (legal).
- `robots.txt` (AI crawlers GPTBot/ClaudeBot/PerplexityBot/Google-Extended explicitly allowed; /admin/ disallowed), `sitemap.xml` (36 URLs: pages + categories + product slugs + legal), `llms.txt` + `llms-full.txt`, custom themed `404.html`, `noindex` on admin + cart + checkout.
- Cart/checkout/admin are intentionally `noindex`. Hero image preloaded on Home; below-fold images lazy-load; product images carry descriptive alt text (Admin-editable per product).
- Guides: `SEO-OffPage-Plan.md` (Google Business Profile text, directories, outreach templates, review plan) and `SEO-Verification-Guide.md` (Search Console steps + exact test URLs). Full verification results: build report `../Gift-Basket-Admin-Upgrade-Report-2026-12-02.md`.

### How settings persist
Admin saves → `localStorage["gb_admin_v1"]` → `js/store.js` (loaded right after `js/data.js` on every page) merges products/categories synchronously, then applies branding, hero, SEO, checkout mode, shipping/coupon/payment rules, reviews/testimonials/FAQs/posts, announcement, maintenance mode and campaign on DOMContentLoaded. Legal pages load content via `js/legal.js` + `js/legal-data.js` (seeded defaults baked into each page as fallback).

### AdSense Readiness
- **Privacy Policy** includes the full Google AdSense disclosure (third-party vendors, DART cookie, personalised ads, opt-out via Google Ads Settings + aboutads.info); Cookie Policy covers advertising cookies; cookie consent banner live.
- **Content volume:** Journal with **8 complete original articles** (429–529 words each, multi-section) at `journal.html` + full article pages at `post.html?slug=…` with Article JSON-LD — all editable in Admin → Blog/Journal.
- **ads.txt** at site root (placeholder publisher ID — replace after approval; Admin → SEO shows the generated line with a copy button and a Publisher ID field).
- **Admin → SEO** has an "AdSense / Head Code" field: pasted AdSense code is injected into `<head>` of content pages only — never admin/cart/checkout — plus a Show Ads toggle and placement advice (ads on Journal/content pages only, never on checkout/cart/buy areas).
- **AdSense Readiness checklist** in Admin → SEO auto-checks: privacy disclosure, legal pages published, journal count ≥ 8, ads.txt, About/Contact substance, broken internal links.
- **Honest note:** Google alone decides AdSense approval — no website can guarantee 100%. Every approval requirement a website controls is implemented here; a brand-new domain with low traffic still lowers first-try odds, so follow the sequence in `SEO-OffPage-Plan.md` §7 (Search Console → build traffic → then apply).

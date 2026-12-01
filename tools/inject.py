#!/usr/bin/env python3
"""Idempotent injector: addons CSS/JS, SEO meta, JSON-LD, footer Legal column
into the 10 storefront pages; generates the 8 legal pages; writes
robots.txt, sitemap.xml, llms.txt, llms-full.txt."""
import json, re, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://multitalentedservices.github.io/gift-basket-ecommerce-demo/"
PAGES = ["index.html","shop.html","product.html","build.html","cart.html","checkout.html","occasions.html","corporate.html","about.html","contact.html"]
CRUMB = {"shop.html":"Shop","product.html":"Product","build.html":"Build Your Basket","cart.html":"Cart","checkout.html":"Checkout","occasions.html":"Occasions","corporate.html":"Corporate Gifting","about.html":"About","contact.html":"Contact"}

LEGAL = json.loads(subprocess.check_output(["node","-e",
  "global.window={}; require('./js/legal-data.js'); process.stdout.write(JSON.stringify(window.GB_LEGAL_DEFAULTS))"],
  cwd=ROOT, text=True))
COMPANY = {"legalName":"The Gilded Basket (Demonstration Store)","email":"hello@gildedbasket.example",
           "phone":"+92 42 3577 1234","address":"14-B Gulberg III, Lahore, Punjab, Pakistan",
           "contactPerson":"Customer Care Team — The Gilded Basket"}
def fill(html):
    for k,v in COMPANY.items():
        html = html.replace("{{"+k+"}}", v)
    return html

LEGAL_LINKS = "\n".join(
  f'          <li><a href="{p["slug"]}.html">{p["title"]}</a></li>' for p in LEGAL)
FOOTER_LEGAL = f"""      <nav aria-label="Legal">
        <h4>Legal</h4>
        <ul class="gb-legal-links">
{LEGAL_LINKS}
        </ul>
      </nav>
"""

def seo_block(page):
    return f"""<!-- GB-SEO -->
<meta name="keywords" content="gift baskets Pakistan, luxury gift hampers, gift baskets Lahore, corporate gifting Pakistan, chocolate gift box, dry fruit hamper">
<meta name="author" content="The Gilded Basket — built by Multi-Talented Services (MTS)">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{BASE}{page}">
<meta property="og:image" content="{BASE}images/hero.jpg">
<meta property="og:url" content="{BASE}{page}">
<meta property="og:site_name" content="The Gilded Basket">
<meta property="og:locale" content="en_PK">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{BASE}images/hero.jpg">
<meta name="geo.region" content="PK-PB">
<meta name="geo.placename" content="Lahore">
<meta name="geo.position" content="31.5204;74.3587">
<meta name="ICBM" content="31.5204, 74.3587">
<!-- /GB-SEO -->"""

def jsonld(page):
    blocks = []
    if page == "index.html":
        blocks.append({"@context":"https://schema.org","@type":"Organization","name":"The Gilded Basket","url":BASE,"logo":BASE+"images/hero.jpg","email":"hello@gildedbasket.example","telephone":"+92 42 3577 1234","address":{"@type":"PostalAddress","streetAddress":"14-B Gulberg III","addressLocality":"Lahore","addressRegion":"Punjab","addressCountry":"PK"}})
        blocks.append({"@context":"https://schema.org","@type":"WebSite","name":"The Gilded Basket","url":BASE,"potentialAction":{"@type":"SearchAction","target":BASE+"shop.html?q={search_term_string}","query-input":"required name=search_term_string"}})
        blocks.append({"@context":"https://schema.org","@type":"Store","name":"The Gilded Basket — Gift Atelier","url":BASE,"image":BASE+"images/hero.jpg","priceRange":"PKR 3,450 – PKR 18,900","currenciesAccepted":"PKR","paymentAccepted":"Cash on Delivery, Bank Transfer, Card","address":{"@type":"PostalAddress","addressLocality":"Lahore","addressCountry":"PK"},"aggregateRating":{"@type":"AggregateRating","ratingValue":"4.9","reviewCount":"1041"}})
    if page == "shop.html":
        names = ["The Emerald Classic","Terracotta Indulgence Box","Royal Dry Fruit Hamper","Chai & Biscotti Ritual","Serenity Spa Basket","Golden Date & Nut Crate","Midnight Chocolate Tower","Blossom Baby Basket","The Wedding Keepsake","Roast & Ground Coffee Crate","Honey & Herb Pantry Box","Rose & Oud Indulgence","Little Luxuries Mini","Grand Celebration Hamper"]
        ids = ["emerald-classic","terracotta-indulgence","royal-dry-fruit-hamper","chai-biscotti-ritual","serenity-spa-basket","golden-date-crate","midnight-chocolate-tower","blossom-baby-basket","wedding-keepsake","roast-ground-crate","honey-herb-pantry","rose-oud-indulgence","little-luxuries-mini","grand-celebration-hamper"]
        blocks.append({"@context":"https://schema.org","@type":"ItemList","name":"Gift Baskets — Full Collection","itemListElement":[{"@type":"ListItem","position":i+1,"item":{"@type":"Product","name":n,"url":BASE+"product.html?id="+ids[i],"image":BASE+"images/products/"+ids[i]+".jpg"}} for i,n in enumerate(names)]})
    if page in CRUMB:
        blocks.append({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":BASE+"index.html"},{"@type":"ListItem","position":2,"name":CRUMB[page],"item":BASE+page}]})
    if not blocks: return ""
    return "\n" + "\n".join(f'<script type="application/ld+json">{json.dumps(b)}</script>' for b in blocks) + "\n<!-- GB-JSONLD -->"

for page in PAGES:
    p = ROOT / page
    html = p.read_text(encoding="utf-8")
    if "GB-SEO" not in html:
        html = html.replace('<meta name="theme-color" content="#1E3F32">',
                            '<meta name="theme-color" content="#1E3F32">\n' + seo_block(page), 1)
    if "GB-JSONLD" not in html:
        html = html.replace("</head>", jsonld(page) + "\n</head>", 1)
    if "css/addons.css" not in html:
        html = re.sub(r'(<link rel="stylesheet" href="css/main\.css">)', r'\1\n<link rel="stylesheet" href="css/addons.css">', html, count=1)
    if "js/store.js" not in html:
        html = html.replace('<script src="js/data.js"></script>',
                            '<script src="js/data.js"></script>\n<script src="js/store.js"></script>', 1)
    if "gb-legal-links" not in html:
        html = html.replace("""      <div>
        <h4>Visit or write</h4>""", FOOTER_LEGAL + """      <div>
        <h4>Visit or write</h4>""", 1)
    if "pinterest-rich-pin" not in html:
        html = html.replace("<!-- /GB-SEO -->", '<meta name="pinterest-rich-pin" content="true">\n<meta property="og:type" content="website">\n<!-- /GB-SEO -->', 1)
    if page == "index.html" and 'rel="preload" as="image"' not in html:
        html = html.replace('<link rel="stylesheet" href="assets/fonts/fonts.css">',
          '<link rel="stylesheet" href="assets/fonts/fonts.css">\n<link rel="preload" as="image" href="images/hero.jpg" fetchpriority="high">', 1)
    if page in ("cart.html", "checkout.html") and "noindex" not in html:
        html = html.replace('<meta name="theme-color" content="#1E3F32">',
          '<meta name="theme-color" content="#1E3F32">\n<meta name="robots" content="noindex, nofollow">', 1)
    if "js/legal.js" not in html:
        html = html.replace("</body>",
          '<script src="js/social-proof.js"></script>\n<script src="js/promo-hook.js"></script>\n'
          '<script src="js/legal-data.js"></script>\n<script src="js/legal.js"></script>\n</body>', 1)
    p.write_text(html, encoding="utf-8")
    print("injected:", page)

# ---------- Legal pages from about.html shell ----------
about = (ROOT / "about.html").read_text(encoding="utf-8")
header = about[about.index('<header class="site-header">'):about.index("</header>") + len("</header>")]
footer = about[about.index('<footer class="site-footer">'):about.index("</footer>") + len("</footer>")]
drawer = about[about.index('<div class="drawer-overlay">'):about.index('<script src="js/data.js">')]
for lp in LEGAL:
    slug, title = lp["slug"], lp["title"]
    crumbs = {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":BASE+"index.html"},{"@type":"ListItem","position":2,"name":title,"item":BASE+slug+".html"}]}
    webpage = {"@context":"https://schema.org","@type":"WebPage","name":lp["seoTitle"],"description":lp["seoDescription"],"url":BASE+slug+".html","dateModified":lp["updated"]}
    doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{lp['seoTitle']}</title>
<meta name="description" content="{lp['seoDescription']}">
<meta name="keywords" content="gift baskets Pakistan, {title.lower()}, The Gilded Basket">
<meta name="author" content="The Gilded Basket — built by Multi-Talented Services (MTS)">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{BASE}{slug}.html">
<meta property="og:title" content="{lp['seoTitle']}">
<meta property="og:description" content="{lp['seoDescription']}">
<meta property="og:type" content="website">
<meta property="og:image" content="{BASE}images/hero.jpg">
<meta property="og:url" content="{BASE}{slug}.html">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{BASE}images/hero.jpg">
<meta name="geo.region" content="PK-PB">
<meta name="geo.placename" content="Lahore">
<meta name="geo.position" content="31.5204;74.3587">
<meta name="ICBM" content="31.5204, 74.3587">
<meta name="theme-color" content="#1E3F32">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='12' fill='%231E3F32'/%3E%3Cpath d='M14 20h20l-2.2 12.2a3 3 0 0 1-3 2.8H19.2a3 3 0 0 1-3-2.8L14 20Z' fill='none' stroke='%23FAF7F2' stroke-width='2.4'/%3E%3Cpath d='M17 20c1-4.4 3.8-6.6 7-6.6s6 2.2 7 6.6' fill='none' stroke='%23D96B52' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="stylesheet" href="assets/fonts/fonts.css">
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="css/main.css">
<link rel="stylesheet" href="css/addons.css">
<script type="application/ld+json">{json.dumps(webpage)}</script>
<script type="application/ld+json">{json.dumps(crumbs)}</script>
</head>
<body data-legal-slug="{slug}">
<a class="skip-link" href="#main">Skip to main content</a>
<div class="demo-ribbon">Demonstration storefront — <strong>no real orders are taken</strong> · Portfolio piece</div>
{header}
<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> · <b>{title}</b></nav>
      <span class="eyebrow">Legal</span>
      <h1 id="legal-title">{lp['heading']}</h1>
    </div>
  </section>
  <section class="section" style="padding-top:1.5rem">
    <div class="wrap">
      <div class="legal-meta"><span>Last updated: <strong id="legal-updated">{lp['updated']}</strong></span><span>·</span><button type="button" class="btn btn--ghost btn--sm" onclick="window.print()">Print this page</button></div>
      <div class="legal-body" id="legal-body">
{fill(lp['body'])}
      </div>
    </div>
  </section>
</main>
{footer}
{drawer}
<script src="js/data.js"></script>
<script src="js/store.js"></script>
<script src="js/app.js"></script>
<script src="js/social-proof.js"></script>
<script src="js/promo-hook.js"></script>
<script src="js/legal-data.js"></script>
<script src="js/legal.js"></script>
</body>
</html>
"""
    (ROOT / f"{slug}.html").write_text(doc, encoding="utf-8")
    print("legal page:", slug)

# ---------- 404.html ----------
doc404 = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Page Not Found (404) — The Gilded Basket</title>
<meta name="description" content="That page could not be found. Browse luxury gift baskets, hand-packed in Lahore and delivered across Pakistan.">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="{BASE}404.html">
<meta property="og:title" content="Page Not Found — The Gilded Basket">
<meta property="og:image" content="{BASE}images/hero.jpg">
<meta name="geo.region" content="PK-PB">
<meta name="geo.placename" content="Lahore">
<meta name="ICBM" content="31.5204, 74.3587">
<meta name="theme-color" content="#1E3F32">
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="css/main.css">
<link rel="stylesheet" href="css/addons.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="demo-ribbon">Demonstration storefront — <strong>no real orders are taken</strong> · Portfolio piece</div>
{header}
<main id="main">
  <section class="section"><div class="wrap" style="max-width:720px;text-align:center">
    <span class="eyebrow">Error 404</span>
    <h1 style="margin:.8rem 0 1rem">This basket is empty — the page went missing.</h1>
    <p style="color:var(--ink-soft)">The link may be old or mistyped. Search the shop, or start from one of our most-loved baskets:</p>
    <form action="shop.html" method="get" class="newsletter-form" style="justify-content:center;margin:1.4rem 0" role="search">
      <label class="skip-link" for="nf-q" style="position:absolute;left:-9999px">Search baskets</label>
      <input type="search" id="nf-q" name="q" placeholder="Search baskets…" aria-label="Search baskets">
      <button type="submit" class="btn btn--terra">Search</button>
    </form>
    <div style="display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap">
      <a class="btn" href="shop.html">Shop all baskets</a>
      <a class="btn btn--ghost" href="product.html?slug=emerald-classic">The Emerald Classic</a>
      <a class="btn btn--ghost" href="build.html">Build your own</a>
      <a class="btn btn--ghost" href="index.html">Home</a>
    </div>
  </div></section>
</main>
{footer}
{drawer}
<script src="js/data.js"></script>
<script src="js/store.js"></script>
<script src="js/app.js"></script>
<script src="js/social-proof.js"></script>
<script src="js/promo-hook.js"></script>
<script src="js/legal-data.js"></script>
<script src="js/legal.js"></script>
</body>
</html>
"""
(ROOT / "404.html").write_text(doc404, encoding="utf-8")
print("404 page written")

# ---------- Journal + article pages + ads.txt ----------
POST_SLUGS = ["how-to-choose-a-gift-basket","birthday-gift-guide-pakistan","wedding-gift-baskets-guide","eid-gift-baskets-guide","corporate-gifting-etiquette-pakistan","dry-fruits-benefits-and-gifting","chocolate-gift-guide-origins","new-baby-gift-basket-guide"]
def shell(title, desc, canon, main_html, extra_head=""):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="keywords" content="gift baskets Pakistan, gift guide, The Gilded Basket Journal">
<meta name="author" content="The Gilded Basket — built by Multi-Talented Services (MTS)">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{BASE}{canon}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="{BASE}images/hero.jpg">
<meta property="og:url" content="{BASE}{canon}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{BASE}images/hero.jpg">
<meta name="geo.region" content="PK-PB">
<meta name="geo.placename" content="Lahore">
<meta name="geo.position" content="31.5204;74.3587">
<meta name="ICBM" content="31.5204, 74.3587">
<meta name="theme-color" content="#1E3F32">
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="css/main.css">
<link rel="stylesheet" href="css/addons.css">
{extra_head}</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="demo-ribbon">Demonstration storefront — <strong>no real orders are taken</strong> · Portfolio piece</div>
{header}
{main_html}
{footer}
{drawer}
<script src="js/data.js"></script>
<script src="js/store.js"></script>
<script src="js/app.js"></script>
<script src="js/journal-data.js"></script>
<script src="js/journal.js"></script>
<script src="js/social-proof.js"></script>
<script src="js/promo-hook.js"></script>
<script src="js/legal-data.js"></script>
<script src="js/legal.js"></script>
</body>
</html>
"""
journal_main = """<main id="main">
  <section class="page-hero"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> · <b>Journal</b></nav>
    <span class="eyebrow">The Journal</span>
    <h1>Notes from the <em>atelier</em></h1>
    <p>Original guides on gifting well in Pakistan — birthdays, weddings, Eid, corporate etiquette, chocolate, dry fruits and new babies. Written by the people who pack the baskets.</p>
  </div></section>
  <section class="section" style="padding-top:1rem"><div class="wrap">
    <div class="gb-journal-grid" id="journal-grid"></div>
  </div></section>
</main>"""
(ROOT / "journal.html").write_text(shell("The Journal — Gift Guides & Atelier Notes | The Gilded Basket", "Original gift guides from The Gilded Basket atelier: birthday, wedding, Eid and corporate gifting in Pakistan, chocolate and dry fruit guides.", "journal.html", journal_main), encoding="utf-8")
post_main = """<main id="main">
  <section class="page-hero"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> · <a href="journal.html">Journal</a> · <b>Article</b></nav>
    <span class="eyebrow">The Journal</span>
    <h1 id="post-title">Article</h1>
    <p id="post-meta"></p>
  </div></section>
  <section class="section" style="padding-top:1.5rem"><div class="wrap">
    <div id="post-root" aria-live="polite"></div>
  </div></section>
  <section class="section section--tight" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">Keep reading</span><h2>More from the Journal</h2></div>
    <div class="gb-journal-grid" id="post-related"></div>
  </div></section>
</main>"""
(ROOT / "post.html").write_text(shell("Journal Article — The Gilded Basket", "An original article from The Gilded Basket Journal — gift guides and atelier notes from Lahore, Pakistan.", "post.html", post_main), encoding="utf-8")
print("journal + post pages written")
(ROOT / "ads.txt").write_text("# ads.txt — replace pub-XXXXXXXXXXXXXXXX with the real AdSense publisher ID after approval.\n# The same line is generated for you in Admin -> SEO & AI Search -> AdSense panel.\ngoogle.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\n", encoding="utf-8")
print("ads.txt written")

# ---------- robots.txt ----------
(ROOT / "robots.txt").write_text(f"""User-agent: *
Allow: /
Disallow: /admin/
Disallow: /checkout.html
Disallow: /cart.html

# AI search & answer engines (GEO / AIEO) — explicitly welcome
User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: {BASE}sitemap.xml
""", encoding="utf-8")

# ---------- sitemap.xml ----------
urls = [(p, "weekly" if p in ("index.html","shop.html") else "monthly", "1.0" if p=="index.html" else "0.8") for p in PAGES if p not in ("cart.html","checkout.html")]
urls += [(f'{p["slug"]}.html', "yearly", "0.5") for p in LEGAL if p["status"] == "published"]
CATS = ["signature","chocolate","dry-fruits","tea-coffee","spa","celebration"]
urls += [(f"shop.html?cat={c}", "weekly", "0.7") for c in CATS]
PROD_SLUGS = ["emerald-classic","terracotta-indulgence","royal-dry-fruit-hamper","chai-biscotti-ritual","serenity-spa-basket","golden-date-crate","midnight-chocolate-tower","blossom-baby-basket","wedding-keepsake","roast-ground-crate","honey-herb-pantry","rose-oud-indulgence","little-luxuries-mini","grand-celebration-hamper"]
urls += [(f"product.html?slug={s}", "weekly", "0.8") for s in PROD_SLUGS]
urls += [("journal.html", "weekly", "0.7")] + [(f"post.html?slug={s}", "monthly", "0.6") for s in POST_SLUGS]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for loc, cf, pr in urls:
    sm.append(f"  <url><loc>{BASE}{loc}</loc><changefreq>{cf}</changefreq><priority>{pr}</priority></url>")
sm.append("</urlset>")
(ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")

# ---------- llms.txt / llms-full.txt ----------
llms = f"""# The Gilded Basket — Gift Atelier (Demonstration Storefront)

> Editorial-luxury gift baskets, hand-packed to order in Lahore, Pakistan and delivered nationwide. Signature hampers, chocolate towers, dry fruit chests, spa baskets and build-your-own gift baskets. Prices in PKR. This is a demonstration storefront built by Multi-Talented Services (MTS) / BalanceBit Solutions as a portfolio piece — no real orders are taken.

## Store pages
- Home: {BASE}index.html
- Shop all baskets: {BASE}shop.html
- Build your own basket: {BASE}build.html
- Occasions: {BASE}occasions.html
- Corporate gifting: {BASE}corporate.html
- About: {BASE}about.html
- Contact: {BASE}contact.html
- Journal (8 original gift guides): {BASE}journal.html

## Products (PKR)
- The Emerald Classic — PKR 8,450 — signature basket, bestseller
- Terracotta Indulgence Box — PKR 6,250 — chocolate truffles
- Royal Dry Fruit Hamper — PKR 12,900 — premium dry fruits
- Chai & Biscotti Ritual — PKR 4,850 — tea & coffee
- Serenity Spa Basket — PKR 7,650 — spa & care
- Golden Date & Nut Crate — PKR 9,750 — dates & nuts
- Midnight Chocolate Tower — PKR 10,400 — chocolate tower
- Blossom Baby Basket — PKR 6,950 — new baby
- The Wedding Keepsake — PKR 15,500 — weddings
- Roast & Ground Coffee Crate — PKR 5,950 — coffee
- Honey & Herb Pantry Box — PKR 5,450 — pantry gifts
- Rose & Oud Indulgence — PKR 8,950 — fragrance / spa
- Little Luxuries Mini — PKR 3,450 — mini gift box
- Grand Celebration Hamper — PKR 18,900 — premium celebration hamper

## Policies
- Privacy Policy: {BASE}privacy-policy.html
- Terms & Conditions: {BASE}terms.html
- Refund & Returns (7 days for damaged/incorrect items): {BASE}refund-policy.html
- Shipping (flat PKR 350, free over PKR 10,000, 2–4 working days nationwide): {BASE}shipping-policy.html
- Payment (COD, bank transfer, card gateway): {BASE}payment-policy.html
- Cookie Policy: {BASE}cookie-policy.html
- Disclaimer: {BASE}disclaimer.html
- Accessibility Statement: {BASE}accessibility.html

## About the builder
This complete online store — catalogue, cart, checkout modes (payment / buy-now / WhatsApp), admin panel, reviews, purchase notifications, legal pages and SEO/GEO/AIEO — was designed and built by Multi-Talented Services (MTS), web: https://balancebitsolutions.com
"""
(ROOT / "llms.txt").write_text(llms, encoding="utf-8")
(ROOT / "llms-full.txt").write_text(llms + """
## Frequently asked questions
- How long does delivery take? Packed within 48 hours; Lahore 1–2 working days, nationwide 2–4 working days.
- Is delivery free? Free on orders over PKR 10,000; otherwise a flat PKR 350.
- Can I include a personal message? Yes, a hand-written card is included free with every basket.
- What is the refund policy? Damaged, incorrect or missing items are replaced or refunded when reported within 7 days of delivery.
- How can I pay? Cash on Delivery, bank transfer, or card through the payment gateway (demo).
- Do you handle corporate orders? Yes, from 10 to 1,000+ baskets with branded sleeves and staggered delivery.
""", encoding="utf-8")
print("robots/sitemap/llms written")

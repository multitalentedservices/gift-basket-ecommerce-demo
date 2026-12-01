# Google Verification Guide — The Gilded Basket

## 1. Google Search Console setup (live deployment)

1. Go to https://search.google.com/search-console and add a **Domain property** for the real domain (or URL-prefix property for the GitHub Pages URL).
2. Choose the **HTML tag** verification method. Copy only the `content="…"` value.
3. In **Admin → Marketing/SEO → SEO & AI Search**, paste that value into
   "Google Search Console verification code" and Save. js/store.js applies it as the
   `google-site-verification` meta tag on every storefront page at runtime.
   (For a permanent production build, also bake the same meta tag into each page's `<head>`.)
4. Back in Search Console, click **Verify**.
5. Submit the sitemap: **Sitemaps →** `https://multitalentedservices.github.io/gift-basket-ecommerce-demo/sitemap.xml`
6. Use **URL Inspection** on the home page and one product slug URL, then "Request indexing".

## 2. Exact URLs to test after deployment

Replace the base with the live domain when it changes.

- PageSpeed Insights: https://pagespeed.web.dev/analysis?url=https://multitalentedservices.github.io/gift-basket-ecommerce-demo/ (also test /shop.html and /product.html?slug=emerald-classic)
- Rich Results Test: https://search.google.com/test/rich-results?url=https://multitalentedservices.github.io/gift-basket-ecommerce-demo/product.html%3Fslug%3Demerald-classic (Product + Review snippets), and the home page (Organization / FAQ)
- Mobile-Friendly Test (inside Search Console URL Inspection → Test Live URL)
- Schema validator: https://validator.schema.org/?url=https://multitalentedservices.github.io/gift-basket-ecommerce-demo/
- Facebook Sharing Debugger: https://developers.facebook.com/tools/debug/ (OG cards)
- Twitter Card Validator: via https://cards-dev.twitter.com/validator

## 3. What has already been verified locally

See the build report (`Gift-Basket-Admin-Upgrade-Report-2026-12-02.md`) — SEO Verification
section: JSON-LD parse validation, title/description length audit, alt-text audit,
sitemap XML validity, robots.txt parse, page-weight report, and local Lighthouse scores
where the tooling ran.

## 4. Honest ranking statement

No one can guarantee a #1 ranking on Google — anyone who does is selling something.
What is guaranteed here: every ranking factor under the website's own control is
implemented (technical SEO, on-page SEO, structured data, speed practices, slug URLs,
internal linking, share readiness). Ranking beyond that depends on content depth,
genuine backlinks, reviews, time, and Search Console submission — see
`SEO-OffPage-Plan.md` for the prepared off-page programme.

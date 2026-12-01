/* ============================================================
   THE GILDED BASKET — Store Settings Engine (Admin Upgrade v2)
   Loads everything saved by /admin/ from localStorage
   (key: gb_admin_v1) and applies it live to the storefront:
   products, categories, stock, branding, hero, page SEO,
   checkout mode, shipping, coupons, payments, reviews,
   testimonials, FAQs, journal posts, announcement bar,
   campaign popup, newsletter capture and maintenance mode.
   With no saved settings, the site behaves exactly as built.
   ============================================================ */
(function () {
  "use strict";
  var KEY = "gb_admin_v1";
  var ORDERS_KEY = "gb_orders_v1";

  function deepMerge(base, over) {
    if (!over || typeof over !== "object") return base;
    Object.keys(over).forEach(function (k) {
      if (over[k] && typeof over[k] === "object" && !Array.isArray(over[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) deepMerge(base[k], over[k]);
      else if (over[k] !== undefined) base[k] = over[k];
    });
    return base;
  }
  function fmt(n) { return "PKR " + Number(n || 0).toLocaleString("en-PK"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slugify(s) { return String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }

  function defaultProducts() {
    if (typeof PRODUCTS === "undefined") return [];
    return PRODUCTS.map(function (p, i) {
      return { id: p.id, slug: p.slug || p.id, alt: p.alt || (p.name + " — luxury gift basket, hand-packed in Lahore"), seoTitle: p.seoTitle || "", seoDesc: p.seoDesc || "", focusKeyword: p.focusKeyword || "", name: p.name, price: p.price, was: p.was || null, category: p.category, img: p.img || ("images/products/" + p.id + ".jpg"), description: p.description || "", tagline: p.tagline || "", badge: p.badge || "", badgeTone: p.badgeTone || "emerald", rating: p.rating || 4.8, reviews: p.reviews || 0, motif: p.motif || "basket", c1: p.c1 || "#1E3F32", c2: p.c2 || "#2A5A47", contents: p.contents || [], stock: 24 - (i % 5) * 4, active: true };
    });
  }
  function defaultCategories() {
    if (typeof CATEGORIES === "undefined") return [];
    return CATEGORIES.filter(function (c) { return c.id !== "all"; }).map(function (c) { return { id: c.id, label: c.label }; });
  }

  function defaults() {
    return {
      version: 2,
      password: "admin123",
      profile: { name: "Store Admin", email: "admin@gildedbasket.example", role: "Owner / Administrator" },
      general: { storeName: "The Gilded Basket", tagline: "Gift Atelier · Lahore", email: "hello@gildedbasket.example", phone: "+92 42 3577 1234", whatsapp: "923001234567", address: "14-B Gulberg III, Lahore, Pakistan", currency: "PKR", closed: false, closedMessage: "Our atelier is briefly closed while we restock the shelves. Please check back soon — or message us on WhatsApp and we will help you personally." },
      company: { legalName: "The Gilded Basket (Demonstration Store)", email: "hello@gildedbasket.example", phone: "+92 42 3577 1234", address: "14-B Gulberg III, Lahore, Punjab, Pakistan", contactPerson: "Customer Care Team — The Gilded Basket" },
      products: null,
      categories: null,
      inventory: { lowThreshold: 5 },
      coupons: [
        { id: "cp1", code: "WELCOME10", type: "percent", value: 10, minOrder: 5000, expiry: "", active: true },
        { id: "cp2", code: "FLAT500", type: "fixed", value: 500, minOrder: 8000, expiry: "", active: true }
      ],
      shipping: { fee: 350, freeOver: 10000, days: "2–4 working days (Lahore: 1–2)" },
      payments: { cod: true, bank: true, card: true, bankLabel: "Bank Transfer", bankInstructions: "Transfer to: The Gilded Basket — Bank Alfalah, IBAN PK00 DEMO 0000 0000 0000 (demo details). Share the receipt on WhatsApp to confirm your order.", cardLabel: "Card / Payment Gateway (Demo)", cardInstructions: "Card payments run through a secure payment gateway at the live store. This demonstration never charges a card." },
      branding: { logoText: "", logoSub: "", logoImage: "" },
      hero: { title: "", subtitle: "", image: "", cta1Text: "", cta1Link: "", cta2Text: "", cta2Link: "" },
      ribbon: "",
      announcement: { enabled: false, text: "", link: "", bg: "#1E3F32", color: "#FAF7F2" },
      pages: {},
      checkout: { mode: "payment", whatsappNumber: "923001234567", labels: { payment: "Add", buynow: "Buy Now", whatsapp: "Order on WhatsApp" } },
      reviews: [
        { id: "r1", name: "Ayesha R.", rating: 5, product: "The Emerald Classic", text: "The Emerald Classic arrived looking like a magazine cover. My mother-in-law kept the basket. I consider that a complete victory.", approved: true },
        { id: "r2", name: "Bilal K.", rating: 5, product: "Corporate order", text: "We ordered forty custom baskets for clients. Every single one was identical, on time, and better than the photos.", approved: true },
        { id: "r3", name: "Sana M.", rating: 5, product: "Custom build", text: "Built my own basket for my sister's wedding — the live total meant no surprises, and the hand-written card made her tear up.", approved: true }
      ],
      testimonials: [
        { id: "t1", name: "Mahnoor S.", role: "Lahore · Eid gifting", rating: 5, text: "Ordered six hampers for Eid — every box was sealed, labelled and gift-ready. Zero effort on my side, all the credit on theirs." },
        { id: "t2", name: "Daniyal A.", role: "Karachi · Anniversary", rating: 5, text: "The WhatsApp ordering took two minutes and the basket reached my wife before noon. The hand-written card did the rest." }
      ],
      faqs: [
        { id: "f1", q: "How long does delivery take?", a: "Baskets are packed to order within 48 hours. Lahore delivery is 1–2 working days after dispatch; nationwide delivery takes 2–4 working days.", visible: true },
        { id: "f2", q: "Can I include a personal message?", a: "Yes — every basket includes a hand-written card at no charge. Add your words in the order notes at checkout.", visible: true },
        { id: "f3", q: "What is your refund policy?", a: "If a basket arrives damaged or incorrect, contact us within 7 days for a replacement or refund. See the full Refund & Returns Policy in the footer.", visible: true }
      ],
      posts: [
        { id: "b1", slug: "how-to-choose-a-gift-basket", title: "How to Choose a Gift Basket They Will Actually Remember", excerpt: "Start from the person, not the price tag. Our atelier method for matching mood, taste and occasion — in that order.", img: "images/atelier.jpg", date: "2026-11-10", published: true, body: "" },
        { id: "b2", slug: "birthday-gift-guide-pakistan", title: "Birthday Gifts in Pakistan: A Practical Guide by Age and Relationship", excerpt: "What to send a colleague, a mother-in-law, a best friend and a boss — with realistic PKR budgets and delivery timing.", img: "images/products/midnight-chocolate-tower.jpg", date: "2026-11-14", published: true, body: "" },
        { id: "b3", slug: "wedding-gift-baskets-guide", title: "Wedding Gifts, Done Properly: Baskets, Budgets and Etiquette", excerpt: "Cash in an envelope is expected — a composed keepsake basket is remembered. Wedding gifting at every budget.", img: "images/products/wedding-keepsake.jpg", date: "2026-11-18", published: true, body: "" },
        { id: "b4", slug: "eid-gift-baskets-guide", title: "Eid Gifting Guide: Dates, Dry Fruits and the Art of the Eidi Basket", excerpt: "Why dates done properly beat another box of generic mithai — Eid gifting for family, elders, staff and corporate lists.", img: "images/products/golden-date-crate.jpg", date: "2026-11-21", published: true, body: "" },
        { id: "b5", slug: "corporate-gifting-etiquette-pakistan", title: "Corporate Gifting Etiquette in Pakistan: A Field Guide for Businesses", excerpt: "When to gift, what never to send, how branding should behave, and the Ramzan timing mistake companies make every year.", img: "images/products/grand-celebration-hamper.jpg", date: "2026-11-25", published: true, body: "" },
        { id: "b6", slug: "dry-fruits-benefits-and-gifting", title: "Dry Fruits, Honestly: Benefits, Grades and Why Grading Matters in a Gift", excerpt: "What the nutrition actually says, why two hampers at the same weight can differ threefold in value, and how to spot grade.", img: "images/products/royal-dry-fruit-hamper.jpg", date: "2026-11-28", published: true, body: "" },
        { id: "b7", slug: "chocolate-gift-guide-origins", title: "A Beginner's Guide to Gifting Chocolate: Percentages, Origins and Towers", excerpt: "What 70% actually means, milk versus dark versus couverture, and when a tower beats a box.", img: "images/products/terracotta-indulgence.jpg", date: "2026-12-01", published: true, body: "" },
        { id: "b8", slug: "new-baby-gift-basket-guide", title: "New Baby Gifts That Help: What New Parents Actually Need", excerpt: "Skip the seventh identical sleepsuit — baby gifts that support the parents and respect the first fragile weeks.", img: "images/products/blossom-baby-basket.jpg", date: "2026-12-01", published: true, body: "" }
      ],
      campaign: { enabled: false, heading: "Seasonal gifting, composed for you", text: "Explore the new collection — hand-packed in Lahore and delivered across Pakistan.", img: "images/hero.jpg", ctaText: "Shop the collection", ctaLink: "shop.html", delay: 8, oncePerSession: true },
      notifications: {
        enabled: true, mode: "both", position: "bottom-left", interval: 14, duration: 6,
        fake: [
          { name: "Ayesha", city: "Karachi", product: "The Emerald Classic", ago: 12 },
          { name: "Fatima", city: "Lahore", product: "Terracotta Indulgence Box", ago: 28 },
          { name: "Ahmed", city: "Islamabad", product: "Royal Dry Fruit Hamper", ago: 45 },
          { name: "Zainab", city: "Faisalabad", product: "Serenity Spa Basket", ago: 63 },
          { name: "Usman", city: "Rawalpindi", product: "Midnight Chocolate Tower", ago: 87 }
        ]
      },
      promo: { enabled: true, label: "Want a website like this?", heading: "Want a website like this for your business?", text: "This complete online store — with product catalogue, cart, checkout modes, reviews, purchase notifications and a full admin panel — was designed and built by Multi-Talented Services (MTS) / BalanceBit Solutions. We can build the same for your shop, restaurant, pharmacy or brand.", whatsapp: "923001234567", link: "https://balancebitsolutions.com", position: "right" },
      seo: { adsensePub: "", headCode: "", showAds: false, sameAs: "", suffix: "", description: "", keywords: "gift baskets Pakistan, luxury gift hampers, gift baskets Lahore, corporate gifting Pakistan, chocolate gift box, dry fruit hamper", ogImage: "images/hero.jpg", canonicalBase: "https://multitalentedservices.github.io/gift-basket-ecommerce-demo/", verification: "" },
      subscribers: [],
      legalPages: null,
      activity: []
    };
  }

  function load() {
    var d = defaults();
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var saved = JSON.parse(raw); if (saved && typeof saved === "object") d = deepMerge(d, saved); }
    } catch (e) {}
    return d;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function logActivity(action) {
    try {
      var s = load(); if (!Array.isArray(s.activity)) s.activity = [];
      s.activity.unshift({ at: Date.now(), action: action }); s.activity = s.activity.slice(0, 200); save(s);
    } catch (e) {}
  }

  var settings = load();

  /* ---- Synchronous catalogue overrides (before page renderers run) ---- */
  function stockOf(id) {
    if (!Array.isArray(settings.products)) return null;
    var p = settings.products.find(function (x) { return x.id === id; });
    return p ? Number(p.stock) : null;
  }
  if (Array.isArray(settings.categories) && settings.categories.length && typeof CATEGORIES !== "undefined") {
    var keepAll = CATEGORIES.filter(function (c) { return c.id === "all"; });
    CATEGORIES.length = 0;
    keepAll.forEach(function (c) { CATEGORIES.push(c); });
    settings.categories.forEach(function (c) { CATEGORIES.push({ id: c.id, label: c.label }); });
  }
  if (Array.isArray(settings.products) && settings.products.length && typeof PRODUCTS !== "undefined") {
    var active = settings.products.filter(function (p) { return p.active !== false; });
    PRODUCTS.length = 0;
    active.forEach(function (p) {
      PRODUCTS.push({ id: p.id, slug: p.slug || p.id, alt: p.alt || "", seoTitle: p.seoTitle || "", seoDesc: p.seoDesc || "", focusKeyword: p.focusKeyword || "", name: p.name, category: p.category || "signature", price: Number(p.price) || 0, was: p.was ? Number(p.was) : null, rating: Number(p.rating) || 4.8, reviews: Number(p.reviews) || 0, badge: (Number(p.stock) === 0) ? "Out of Stock" : (p.badge || null), badgeTone: p.badgeTone || "emerald", motif: p.motif || "basket", c1: p.c1 || "#1E3F32", c2: p.c2 || "#2A5A47", tagline: p.tagline || "", description: p.description || "", contents: Array.isArray(p.contents) ? p.contents : [], img: p.img || "", stock: Number(p.stock) });
    });
  }

  function loadOrders() { try { var r = localStorage.getItem(ORDERS_KEY); var a = r ? JSON.parse(r) : []; return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveOrders(a) { try { localStorage.setItem(ORDERS_KEY, JSON.stringify(a.slice(0, 100))); } catch (e) {} }
  function saveOrder(o) { var a = loadOrders(); a.unshift(o); saveOrders(a); return a; }
  function pageFile() { var p = window.location.pathname.split("/").pop(); return p || "index.html"; }

  /* ---- Coupons ---- */
  function appliedCoupon() { try { var c = JSON.parse(sessionStorage.getItem("gb_coupon") || "null"); return c && c.code ? c : null; } catch (e) { return null; } }
  function validateCoupon(code, subtotal) {
    var c = (settings.coupons || []).find(function (x) { return x.active !== false && String(x.code).toUpperCase() === String(code || "").toUpperCase(); });
    if (!c) return { ok: false, msg: "That code is not valid." };
    if (c.expiry && new Date(c.expiry + "T23:59:59") < new Date()) return { ok: false, msg: "That code has expired." };
    if (Number(c.minOrder) > 0 && subtotal < Number(c.minOrder)) return { ok: false, msg: "This code needs an order of at least " + fmt(c.minOrder) + "." };
    var amount = c.type === "percent" ? Math.round(subtotal * Number(c.value) / 100) : Math.min(Number(c.value), subtotal);
    return { ok: true, coupon: c, amount: amount };
  }
  function discountFor(subtotal) { var a = appliedCoupon(); if (!a) return 0; var v = validateCoupon(a.code, subtotal); return v.ok ? v.amount : 0; }

  function waLink(product) {
    var num = String((settings.general && settings.general.whatsapp) || settings.checkout.whatsappNumber || "").replace(/\D/g, "");
    var msg = "Hello! I want to order a gift basket.";
    if (product) msg = "Hello! I want to order: " + product.name + " (" + fmt(product.price) + ")\n" + window.location.origin + window.location.pathname.replace(/[^/]*$/, "") + "product.html?slug=" + (product.slug || product.id);
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }
  function handleBuy(product, qty) {
    var mode = settings.checkout.mode || "payment";
    if (mode === "whatsapp") { window.open(waLink(product), "_blank"); return true; }
    if (mode === "buynow") {
      if (typeof CartStore !== "undefined" && typeof productToCartItem !== "undefined") CartStore.add(productToCartItem(product), qty || 1);
      window.location.href = "checkout.html"; return true;
    }
    return false;
  }
  document.addEventListener("click", function (e) {
    var mode = settings.checkout.mode || "payment";
    if (mode === "payment") return;
    if (!e.target.closest) return;
    var addBtn = e.target.closest("[data-add]");
    var pdBtn = e.target.closest("#pd-add");
    if (!addBtn && !pdBtn) return;
    if (addBtn && addBtn.disabled) return;
    var product = null, qty = 1;
    if (addBtn && typeof PRODUCTS !== "undefined") product = PRODUCTS.find(function (x) { return x.id === addBtn.getAttribute("data-add"); });
    if (pdBtn) {
      var id = new URLSearchParams(window.location.search).get("id");
      if (typeof PRODUCTS !== "undefined") product = PRODUCTS.find(function (x) { return x.id === id; }) || PRODUCTS[0];
      var out = document.getElementById("qty-out"); if (out) qty = Math.max(1, parseInt(out.textContent, 10) || 1);
    }
    if (!product) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    handleBuy(product, qty);
  }, true);

  /* ================= DOM application ================= */
  function stars(r) { var f = Math.round(Number(r) || 5); var out = ""; for (var i = 0; i < 5; i++) out += i < f ? "\u2605" : "\u2606"; return out; }

  function applyDom() {
    var s = settings, file = pageFile();
    /* Maintenance mode (admin session bypasses) */
    var isAdmin = false; try { isAdmin = sessionStorage.getItem("gb_admin_auth") === "1"; } catch (e) {}
    if (s.general && s.general.closed && !isAdmin) {
      var main = document.querySelector("main");
      if (main) main.innerHTML = '<section class="section"><div class="wrap" style="max-width:680px;text-align:center"><span class="eyebrow">Temporarily closed</span><h1 style="margin:.8rem 0 1rem">Our atelier is resting</h1><p style="color:var(--ink-soft)">' + esc(s.general.closedMessage) + "</p></div></section>";
    }
    /* Page SEO override */
    var pg = s.pages && s.pages[file];
    if (pg) {
      if (pg.title) document.title = pg.title;
      if (pg.description) { var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", pg.description); }
    }
    /* Announcement bar / ribbon */
    var rib = document.querySelector(".demo-ribbon");
    if (rib) {
      if (s.announcement && s.announcement.enabled && s.announcement.text) {
        rib.style.background = s.announcement.bg || "#1E3F32"; rib.style.color = s.announcement.color || "#FAF7F2";
        rib.innerHTML = s.announcement.link ? '<a href="' + esc(s.announcement.link) + '" style="color:inherit;text-decoration:underline">' + esc(s.announcement.text) + "</a>" : esc(s.announcement.text);
      } else if (s.ribbon) rib.innerHTML = esc(s.ribbon);
    }
    /* Branding */
    var logoText = (s.branding && s.branding.logoText) || (s.general && s.general.storeName) || "";
    var logoSub = (s.branding && s.branding.logoSub) || (s.general && s.general.tagline) || "";
    if (logoText || (s.branding && s.branding.logoImage)) {
      document.querySelectorAll(".logo").forEach(function (logo) {
        var txt = logo.querySelector(".logo-text");
        if (s.branding && s.branding.logoImage) {
          var mark = logo.querySelector(".logo-mark");
          if (mark) { var img = document.createElement("img"); img.src = s.branding.logoImage; img.alt = ""; img.className = "logo-mark"; img.style.objectFit = "contain"; mark.replaceWith(img); }
        }
        if (txt && logoText) {
          var small = txt.querySelector("small");
          if (txt.childNodes[0]) txt.childNodes[0].textContent = logoText;
          if (small && logoSub) small.textContent = logoSub;
        }
      });
    }
    /* Footer contact from General settings */
    if (s.general && (s.general.email || s.general.phone)) {
      document.querySelectorAll('.site-footer a[href^="mailto:"]').forEach(function (a) { if (s.general.email) { a.href = "mailto:" + s.general.email; a.textContent = s.general.email; } });
      document.querySelectorAll('.site-footer a[href^="tel:"]').forEach(function (a) { if (s.general.phone) a.textContent = s.general.phone; });
    }
    /* Hero */
    if (file === "index.html" && s.hero) {
      var h1 = document.querySelector(".hero h1"); if (h1 && s.hero.title) h1.textContent = s.hero.title;
      var lede = document.querySelector(".hero-lede"); if (lede && s.hero.subtitle) lede.textContent = s.hero.subtitle;
      var himg = document.querySelector(".hero-img"); if (himg && s.hero.image) himg.src = s.hero.image;
      var ctas = document.querySelectorAll(".hero-cta .btn");
      if (ctas[0]) { if (s.hero.cta1Text) ctas[0].textContent = s.hero.cta1Text; if (s.hero.cta1Link) ctas[0].setAttribute("href", s.hero.cta1Link); }
      if (ctas[1]) { if (s.hero.cta2Text) ctas[1].textContent = s.hero.cta2Text; if (s.hero.cta2Link) ctas[1].setAttribute("href", s.hero.cta2Link); }
    }
    /* Google Search Console verification (from Admin SEO tab) */
    if (s.seo && s.seo.verification && !document.querySelector('meta[name="google-site-verification"]')) {
      var vm = document.createElement("meta"); vm.name = "google-site-verification"; vm.content = s.seo.verification; document.head.appendChild(vm);
    }
    if (s.seo && s.seo.sameAs && !document.getElementById("gb-org-schema")) {
      var org = document.createElement("script"); org.type = "application/ld+json"; org.id = "gb-org-schema";
      org.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: (s.general && s.general.storeName) || "The Gilded Basket", url: (s.seo.canonicalBase || ""), email: (s.general && s.general.email) || "", telephone: (s.general && s.general.phone) || "", sameAs: String(s.seo.sameAs).split(/\n|,/).map(function (x) { return x.trim(); }).filter(Boolean) });
      document.head.appendChild(org);
    }
    if (file === "product.html") enhanceProductPage();
    applyBuyLabels();
    markStock();
    injectReviews();
    injectTestimonials();
    injectFaqs();
    if (file === "index.html") injectPosts();
    captureNewsletter();
    /* AdSense / head code (Admin → SEO): content pages only — never cart/checkout/admin */
    if (s.seo && s.seo.headCode && file !== "checkout.html" && file !== "cart.html") {
      try { var tpl = document.createElement("template"); tpl.innerHTML = s.seo.headCode; document.head.appendChild(tpl.content.cloneNode(true)); } catch (e) {}
    }
    if (file === "checkout.html") { patchCartStore(); setupCheckoutExtras(); watchCheckout(); }
    else patchCartStore();
    if (s.campaign && s.campaign.enabled) scheduleCampaign();
  }

  function patchCartStore() {
    if (typeof CartStore === "undefined" || CartStore.__gbPatched) return;
    CartStore.__gbPatched = true;
    CartStore.deliveryFee = function () {
      var st = CartStore.subtotal(); if (st === 0) return 0;
      var fee = Number(settings.shipping && settings.shipping.fee != null ? settings.shipping.fee : 350);
      var over = Number(settings.shipping && settings.shipping.freeOver != null ? settings.shipping.freeOver : 10000);
      return st >= over ? 0 : fee;
    };
    CartStore.total = function () { var st = CartStore.subtotal(); return Math.max(0, st - discountFor(st)) + CartStore.deliveryFee(); };
    CartStore.discount = function () { return discountFor(CartStore.subtotal()); };
  }

  function applyBuyLabels() {
    var mode = settings.checkout.mode || "payment";
    var label = (settings.checkout.labels && settings.checkout.labels[mode]) || "Add";
    document.querySelectorAll("[data-add]").forEach(function (b) {
      var pid = b.getAttribute("data-add");
      if (stockOf(pid) === 0 && Array.isArray(settings.products)) { b.disabled = true; b.textContent = "Out of Stock"; return; }
      var svg = b.querySelector("svg");
      b.textContent = ""; if (svg) b.appendChild(svg);
      b.appendChild(document.createTextNode(label));
    });
    var pd = document.getElementById("pd-add");
    if (pd && mode !== "payment") { var ps = document.getElementById("pd-add-price"); if (pd.childNodes[0]) pd.childNodes[0].textContent = label + (ps ? " — " : ""); }
  }
  function markStock() { applyBuyLabels(); }

  function injectReviews() {
    var approved = (settings.reviews || []).filter(function (r) { return r.approved !== false; });
    var grid = document.querySelector(".rev-grid");
    if (grid && approved.length) {
      approved.forEach(function (r) {
        if (grid.querySelector('[data-gb-rev="' + r.id + '"]')) return;
        var card = document.createElement("div"); card.className = "rev-card"; card.setAttribute("data-gb-rev", r.id);
        var ini = r.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
        card.innerHTML = '<div class="stars" aria-label="' + esc(r.rating) + ' out of 5">' + stars(r.rating) + '</div><blockquote>\u201C' + esc(r.text) + '\u201D</blockquote><div class="rev-who"><span class="rev-ava" style="background:var(--emerald)">' + esc(ini) + '</span><span><strong>' + esc(r.name) + '</strong><span>' + esc(r.product || "") + "</span></span></div>";
        grid.appendChild(card);
      });
    }
    if (pageFile() === "product.html" && !grid) {
      var root = document.getElementById("pd-root");
      if (!root || document.getElementById("gb-reviews") || !approved.length) return;
      var sec = document.createElement("section");
      sec.id = "gb-reviews"; sec.className = "section section--tight"; sec.style.paddingTop = "0";
      sec.innerHTML = '<div class="wrap"><div class="sec-head"><span class="eyebrow">Customer reviews</span><h2>What gift-givers say</h2></div><div class="rev-grid">' + approved.map(function (r) {
        var ini = r.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
        return '<div class="rev-card"><div class="stars">' + stars(r.rating) + '</div><blockquote>\u201C' + esc(r.text) + '\u201D</blockquote><div class="rev-who"><span class="rev-ava" style="background:var(--emerald)">' + esc(ini) + '</span><span><strong>' + esc(r.name) + "</strong><span>" + esc(r.product || "") + "</span></span></div></div>";
      }).join("") + "</div></div>";
      var secs = document.querySelectorAll("main .section");
      if (secs[1]) secs[1].parentNode.insertBefore(sec, secs[1]); else root.closest(".section").after(sec);
    }
  }

  function injectTestimonials() {
    if (pageFile() !== "index.html") return;
    var grid = document.querySelector(".rev-grid");
    if (!grid) return;
    (settings.testimonials || []).forEach(function (t) {
      if (grid.querySelector('[data-gb-test="' + t.id + '"]')) return;
      var card = document.createElement("div"); card.className = "rev-card"; card.setAttribute("data-gb-test", t.id);
      var ini = t.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
      card.innerHTML = '<div class="stars">' + stars(t.rating || 5) + '</div><blockquote>\u201C' + esc(t.text) + '\u201D</blockquote><div class="rev-who"><span class="rev-ava" style="background:var(--terra-dark)">' + esc(ini) + '</span><span><strong>' + esc(t.name) + "</strong><span>" + esc(t.role || "") + "</span></span></div>";
      grid.appendChild(card);
    });
  }

  function injectFaqs() {
    var file = pageFile();
    if (file !== "index.html" && file !== "contact.html") return;
    var box = document.querySelector(".faq");
    if (!box) return;
    var visible = (settings.faqs || []).filter(function (f) { return f.visible !== false; });
    visible.forEach(function (f) {
      if (box.querySelector('[data-gb-faq="' + f.id + '"]')) return;
      var item = document.createElement("div"); item.className = "faq-item"; item.setAttribute("data-gb-faq", f.id);
      item.innerHTML = '<button type="button" class="faq-q" aria-expanded="false">' + esc(f.q) + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button><div class="faq-a"><p>' + esc(f.a) + "</p></div>";
      box.appendChild(item);
    });
    if (visible.length && !document.getElementById("gb-faq-schema")) {
      var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.id = "gb-faq-schema";
      sc.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: visible.map(function (f) { return { "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }; }) });
      document.head.appendChild(sc);
    }
  }

  function injectPosts() {
    var posts = (settings.posts || []).filter(function (p) { return p.published !== false; });
    if (!posts.length || document.getElementById("gb-journal")) return;
    var main = document.querySelector("main"); if (!main) return;
    var sec = document.createElement("section");
    sec.id = "gb-journal"; sec.className = "section section--tight";
    sec.innerHTML = '<div class="wrap"><div class="sec-head"><span class="eyebrow">The Journal</span><h2>Notes from the atelier</h2></div><div class="gb-journal-grid">' + posts.map(function (p) {
      return '<article class="gb-post"><a href="post.html?slug=' + esc(p.slug || p.id) + '"><img src="' + esc(p.img || "images/atelier.jpg") + '" alt="' + esc(p.title) + '" loading="lazy"></a><div><time>' + esc(p.date || "") + "</time><h3><a href=\"post.html?slug=" + esc(p.slug || p.id) + "\">" + esc(p.title) + "</a></h3><p>" + esc(p.excerpt) + "</p></div></article>";
    }).join("") + "</div></div>";
    main.appendChild(sec);
  }

  function captureNewsletter() {
    document.querySelectorAll(".js-newsletter").forEach(function (form) {
      form.addEventListener("submit", function () {
        var input = form.querySelector('input[type="email"]');
        var val = input ? input.value.trim() : "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return;
        var s = load();
        if (!Array.isArray(s.subscribers)) s.subscribers = [];
        if (!s.subscribers.some(function (x) { return x.email === val; })) { s.subscribers.unshift({ email: val, at: Date.now(), source: pageFile() }); save(s); }
      });
    });
  }

  function scheduleCampaign() {
    var c = settings.campaign;
    try { if (c.oncePerSession && sessionStorage.getItem("gb_campaign_seen") === "1") return; } catch (e) {}
    setTimeout(function () {
      if (document.querySelector(".gb-campaign")) return;
      var wrap = document.createElement("div");
      wrap.className = "gb-campaign"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", c.heading || "Promotion");
      wrap.innerHTML = '<div class="gb-campaign-backdrop" data-x></div><div class="gb-campaign-card">' +
        (c.img ? '<img src="' + esc(c.img) + '" alt="">' : "") +
        '<button type="button" class="gb-campaign-close" aria-label="Close promotion"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        "<h2>" + esc(c.heading) + "</h2><p>" + esc(c.text) + '</p><a class="btn btn--terra" href="' + esc(c.ctaLink || "shop.html") + '">' + esc(c.ctaText || "Shop now") + "</a></div>";
      document.body.appendChild(wrap);
      requestAnimationFrame(function () { wrap.classList.add("show"); });
      try { sessionStorage.setItem("gb_campaign_seen", "1"); } catch (e) {}
      function close() { wrap.classList.remove("show"); setTimeout(function () { wrap.remove(); }, 250); }
      wrap.querySelector("[data-x]").addEventListener("click", close);
      wrap.querySelector(".gb-campaign-close").addEventListener("click", close);
    }, Math.max(1, Number(c.delay) || 8) * 1000);
  }

  /* ---------- Checkout extras: coupons, payments, shipping note ---------- */
  function setupCheckoutExtras() {
    var summary = document.getElementById("order-summary");
    if (!summary || document.getElementById("gb-coupon")) return;
    var box = document.createElement("div");
    box.id = "gb-coupon"; box.className = "gb-coupon";
    box.innerHTML = '<label for="gb-coupon-input">Coupon code</label><div class="gb-coupon-row"><input type="text" id="gb-coupon-input" placeholder="e.g. WELCOME10" autocomplete="off"><button type="button" class="btn btn--sm" id="gb-coupon-apply">Apply</button></div><p class="gb-coupon-msg" role="status" aria-live="polite"></p>' +
      (settings.shipping && settings.shipping.days ? '<p class="gb-ship-note">Estimated delivery: ' + esc(settings.shipping.days) + " · Delivery " + fmt(settings.shipping.fee) + ", free over " + fmt(settings.shipping.freeOver) + ".</p>" : "");
    summary.after(box);
    var existing = appliedCoupon();
    if (existing) { box.querySelector("input").value = existing.code; }
    box.querySelector("#gb-coupon-apply").addEventListener("click", function () {
      var code = box.querySelector("input").value.trim();
      var msg = box.querySelector(".gb-coupon-msg");
      if (!code) { try { sessionStorage.removeItem("gb_coupon"); } catch (e) {} msg.textContent = "Coupon removed."; refreshSummaryTotals(); return; }
      var v = validateCoupon(code, CartStore.subtotal());
      if (!v.ok) { msg.textContent = v.msg; msg.style.color = "#B3261E"; return; }
      try { sessionStorage.setItem("gb_coupon", JSON.stringify({ code: v.coupon.code })); } catch (e) {}
      msg.style.color = "#1E3F32"; msg.textContent = "Coupon applied — you saved " + fmt(v.amount) + ".";
      refreshSummaryTotals();
    });
    /* Payment methods from settings */
    var pay = settings.payments || {};
    var codR = document.getElementById("pay-cod"), cardR = document.getElementById("pay-card");
    if (codR && pay.cod === false) { var f1 = codR.closest(".radio-opt") || codR.parentElement; if (f1) f1.style.display = "none"; }
    if (cardR) {
      if (pay.card === false) { var f2 = cardR.closest(".radio-opt") || cardR.parentElement; if (f2) f2.style.display = "none"; }
      else { var cl = cardR.parentElement.querySelector("strong"); if (cl && pay.cardLabel) cl.textContent = pay.cardLabel; }
    }
    var radioRow = document.querySelector(".radio-row");
    if (radioRow && pay.bank !== false) {
      var opt = document.createElement("div"); opt.className = "radio-opt";
      opt.innerHTML = '<input type="radio" name="pay" id="pay-bank"><label for="pay-bank"><strong>' + esc(pay.bankLabel || "Bank Transfer") + "</strong><span>" + esc(pay.bankInstructions || "") + "</span></label>";
      radioRow.appendChild(opt);
    }
    if (radioRow && pay.card !== false && pay.cardInstructions) {
      var note = document.createElement("p"); note.className = "gb-pay-note"; note.textContent = pay.cardInstructions;
      radioRow.after(note);
    }
  }
  function refreshSummaryTotals() {
    var summary = document.getElementById("order-summary"); if (!summary) return;
    var totalLine = summary.querySelector(".sum-line.total strong");
    if (totalLine) totalLine.textContent = fmt(CartStore.total());
    var old = summary.querySelector(".gb-disc-line"); if (old) old.remove();
    var disc = CartStore.discount ? CartStore.discount() : 0;
    if (disc > 0) {
      var line = document.createElement("div"); line.className = "sum-line gb-disc-line";
      line.innerHTML = "<span>Coupon discount</span><strong>− " + fmt(disc) + "</strong>";
      var tl = summary.querySelector(".sum-line.total"); if (tl) summary.insertBefore(line, tl);
    }
  }

  function enhanceProductPage() {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var info = document.querySelector(".pd-info");
      if (!info && tries < 40) return;
      clearInterval(timer);
      if (!info || typeof PRODUCTS === "undefined") return;
      var key = new URLSearchParams(window.location.search).get("slug") || new URLSearchParams(window.location.search).get("id");
      var prod = PRODUCTS.find(function (x) { return x.id === key || x.slug === key; }) || PRODUCTS[0];
      if (!prod) return;
      var base = (settings.seo && settings.seo.canonicalBase) || (window.location.origin + window.location.pathname.replace(/[^/]*$/, ""));
      var url = base + "product.html?slug=" + (prod.slug || prod.id);
      var title = prod.seoTitle || (prod.name + " — Luxury Gift Basket in Pakistan | The Gilded Basket");
      var desc = prod.seoDesc || ((prod.tagline || prod.description || "") + " Price " + fmt(prod.price) + ". Hand-packed in Lahore, delivered across Pakistan.");
      document.title = title.slice(0, 70);
      var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", desc.slice(0, 165));
      var can = document.querySelector('link[rel="canonical"]'); if (can) can.setAttribute("href", url);
      [["og:title", title], ["og:description", desc], ["og:url", url], ["og:image", base + (prod.img || "images/hero.jpg")]].forEach(function (pair) {
        var m = document.querySelector('meta[property="' + pair[0] + '"]'); if (m) m.setAttribute("content", pair[1]);
      });
      if (!document.getElementById("gb-product-schema")) {
        var revs = (settings.reviews || []).filter(function (r) { return r.approved !== false && (r.product === prod.name || r.product === prod.id); });
        var schema = { "@context": "https://schema.org", "@type": "Product", name: prod.name, image: [base + (prod.img || "")], description: desc, sku: prod.id, brand: { "@type": "Brand", name: "The Gilded Basket" },
          aggregateRating: { "@type": "AggregateRating", ratingValue: String(prod.rating || 4.8), reviewCount: String(prod.reviews || revs.length || 1) },
          offers: { "@type": "Offer", url: url, priceCurrency: "PKR", price: String(prod.price), availability: (Number(prod.stock) === 0 && Array.isArray(settings.products)) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition" } };
        if (revs.length) schema.review = revs.map(function (r) { return { "@type": "Review", author: { "@type": "Person", name: r.name }, reviewRating: { "@type": "Rating", ratingValue: String(r.rating || 5) }, reviewBody: r.text }; });
        var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.id = "gb-product-schema"; sc.textContent = JSON.stringify(schema);
        document.head.appendChild(sc);
      }
      if (!document.querySelector(".gb-share")) {
        var share = document.createElement("div"); share.className = "gb-share"; share.setAttribute("aria-label", "Share this basket");
        var eu = encodeURIComponent(url), et = encodeURIComponent(prod.name + " — " + fmt(prod.price) + " at The Gilded Basket");
        var svgP = function (d) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>'; };
        share.innerHTML = "<span>Share:</span>" +
          '<a href="https://wa.me/?text=' + et + "%20" + eu + '" target="_blank" rel="noopener" aria-label="Share on WhatsApp">' + svgP("M12.04 2C6.56 2 2.1 6.45 2.1 11.93c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.48 0 9.94-4.45 9.94-9.93C21.98 6.45 17.52 2 12.04 2zM12.04 20.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.12.82.83-3.04-.2-.31a8.13 8.13 0 0 1-1.24-4.33c0-4.48 3.65-8.13 8.16-8.13 2.17 0 4.21.85 5.75 2.39a8.08 8.08 0 0 1 2.38 5.74c0 4.48-3.66 8.13-8.13 8.13zm4.45-6.03c-.25-.12-1.47-.72-1.69-.8-.22-.09-.39-.13-.55.12-.16.25-.63.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.03-.38-1.96-1.21-.73-.65-1.21-1.45-1.35-1.69-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.35-.76-1.85-.2-.48-.41-.42-.55-.43h-.47c-.16 0-.43.06-.64.31-.21.25-.82.82-.82 2s.84 2.33.96 2.49c.12.16 1.66 2.53 4.02 3.55.56.24 1 .39 1.34.49.56.18 1.07.15 1.47.09.45-.07 1.47-.57 1.68-1.13.21-.56.21-1.03.14-1.13-.06-.1-.22-.16-.47-.28z") + "</a>" +
          '<a href="https://www.facebook.com/sharer/sharer.php?u=' + eu + '" target="_blank" rel="noopener" aria-label="Share on Facebook">' + svgP("M13.5 21v-8.2h2.76l.41-3.2H13.5V7.55c0-.93.26-1.56 1.58-1.56h1.7V3.14c-.29-.04-1.3-.13-2.47-.13-2.44 0-4.11 1.49-4.11 4.23v2.36H7.44v3.2h2.76V21h3.3z") + "</a>" +
          '<a href="https://pinterest.com/pin/create/button/?url=' + eu + "&description=" + et + '" target="_blank" rel="noopener" aria-label="Share on Pinterest">' + svgP("M12 2a10 10 0 0 0-3.65 19.31c-.05-.82-.1-2.07.02-2.96l1.17-4.96s-.3-.6-.3-1.48c0-1.39.8-2.42 1.81-2.42.85 0 1.27.64 1.27 1.41 0 .86-.55 2.14-.83 3.33-.24 1 .5 1.81 1.48 1.81 1.78 0 3.14-1.87 3.14-4.58 0-2.4-1.72-4.07-4.18-4.07a4.34 4.34 0 0 0-4.52 4.35c0 .86.33 1.79.75 2.29.08.1.09.19.07.29l-.28 1.13c-.04.18-.15.22-.34.13-1.25-.58-2.03-2.4-2.03-3.87 0-3.15 2.29-6.04 6.6-6.04 3.46 0 6.16 2.47 6.16 5.77 0 3.44-2.17 6.22-5.19 6.22-1.01 0-1.97-.53-2.29-1.15l-.62 2.37c-.23.87-.84 1.96-1.25 2.62A10 10 0 1 0 12 2z") + "</a>" +
          '<button type="button" class="gb-share-copy" aria-label="Copy product link">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.2 1.1"/><path d="M14 10a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 19.1l1.2-1.1"/></svg>' + "</button>";
        info.appendChild(share);
        share.querySelector(".gb-share-copy").addEventListener("click", function () {
          if (navigator.clipboard) navigator.clipboard.writeText(url);
          if (window.GB_toast) window.GB_toast("Product link copied");
        });
      }
    }, 250);
  }

  var orderRecorded = false, cartSnapshot = null;
  function watchCheckout() {
    var form = document.getElementById("checkout-form");
    if (!form) return;
    form.addEventListener("submit", function () {
      if (typeof CartStore !== "undefined") cartSnapshot = CartStore.load().slice();
    }, true);
    var timer = setInterval(function () {
      var conf = document.getElementById("confirmation");
      if (conf && !conf.hidden && !orderRecorded) {
        orderRecorded = true; clearInterval(timer);
        var val = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
        var items = cartSnapshot || [];
        var subtotal = items.reduce(function (a, i) { return a + i.price * i.qty; }, 0);
        var disc = discountFor(subtotal);
        var fee = subtotal === 0 ? 0 : (subtotal >= Number(settings.shipping.freeOver || 10000) ? 0 : Number(settings.shipping.fee || 350));
        var payEl = document.querySelector('input[name="pay"]:checked');
        var payLabel = payEl ? (payEl.id === "pay-bank" ? (settings.payments.bankLabel || "Bank Transfer") : (payEl.id === "pay-card" ? (settings.payments.cardLabel || "Card (Demo)") : "Cash on Delivery")) : "Cash on Delivery";
        var firstItem = items[0] || { name: "Gift Basket", img: "" };
        var orderNoEl = document.getElementById("conf-order-no");
        var order = {
          id: orderNoEl ? orderNoEl.textContent.trim() : ("GB-" + Date.now()),
          name: val("co-name") || "Customer", firstName: (val("co-name") || "Customer").split(" ")[0],
          email: val("co-email"), phone: val("co-phone"), city: val("co-city"), address: val("co-address"),
          product: firstItem.name, img: firstItem.img || "",
          items: items.map(function (i) { return { name: i.name, qty: i.qty, price: i.price }; }),
          subtotal: subtotal, discount: disc, coupon: appliedCoupon() ? appliedCoupon().code : "",
          delivery: fee, total: Math.max(0, subtotal - disc) + fee,
          payment: payLabel, status: "Pending", at: Date.now(), demo: false
        };
        order.name = order.firstName; /* social-proof compat (first name) */
        order.customer = val("co-name");
        saveOrder(order);
        try { sessionStorage.setItem("gb_last_order", JSON.stringify(order)); sessionStorage.removeItem("gb_coupon"); } catch (e) {}
        if (window.GB_showOwnPurchase) window.GB_showOwnPurchase(order);
      }
    }, 400);
    setTimeout(function () { clearInterval(timer); }, 120000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (/\/admin\//.test(window.location.pathname)) return; /* admin panel manages its own UI */
    applyDom();
    var mo = new MutationObserver(function () { applyBuyLabels(); });
    document.querySelectorAll("#shop-grid, #home-bestsellers, #related-grid").forEach(function (el) { mo.observe(el, { childList: true }); });
  });

  window.GBStore = { KEY: KEY, ORDERS_KEY: ORDERS_KEY, load: load, save: save, defaults: defaults, settings: settings, loadOrders: loadOrders, saveOrders: saveOrders, saveOrder: saveOrder, waLink: waLink, fmt: fmt, esc: esc, slugify: slugify, defaultProducts: defaultProducts, defaultCategories: defaultCategories, validateCoupon: validateCoupon, appliedCoupon: appliedCoupon, logActivity: logActivity, stockOf: stockOf };
})();

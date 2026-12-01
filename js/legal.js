/* ============================================================
   THE GILDED BASKET — Legal Pages Loader + Cookie Consent
   On a legal page (body[data-legal-slug]): if Admin edited the
   page in localStorage, apply the saved title/heading/body/
   last-updated and SEO meta; otherwise the baked-in default
   content stays. Draft pages show a notice to visitors.
   On every page: cookie consent banner (Accept / Decline,
   choice stored in localStorage gb_cookie_consent).
   ============================================================ */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function fillPlaceholders(html, s) {
    var c = (s && s.company) || {};
    var g = (s && s.general) || {};
    var map = {
      legalName: c.legalName || "The Gilded Basket (Demonstration Store)",
      email: c.email || g.email || "hello@gildedbasket.example",
      phone: c.phone || g.phone || "+92 42 3577 1234",
      address: c.address || g.address || "14-B Gulberg III, Lahore, Pakistan",
      contactPerson: c.contactPerson || "Customer Care Team"
    };
    return String(html || "").replace(/\{\{(legalName|email|phone|address|contactPerson)\}\}/g, function (m, k) { return esc(map[k]); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var s = window.GBStore ? window.GBStore.load() : null;

    /* ---------- Legal page content ---------- */
    var slug = document.body.getAttribute("data-legal-slug");
    if (slug) {
      var saved = null;
      if (s && Array.isArray(s.legalPages)) saved = s.legalPages.find(function (p) { return p.slug === slug; });
      var def = (window.GB_LEGAL_DEFAULTS || []).find(function (p) { return p.slug === slug; });
      var page = saved || def;
      if (page) {
        var h1 = document.getElementById("legal-title");
        var body = document.getElementById("legal-body");
        var upd = document.getElementById("legal-updated");
        if (saved) {
          if (h1 && page.heading) h1.textContent = page.heading;
          if (page.seoTitle) document.title = page.seoTitle;
          var md = document.querySelector('meta[name="description"]');
          if (md && page.seoDescription) md.setAttribute("content", page.seoDescription);
        }
        if (body && page.body) body.innerHTML = fillPlaceholders(page.body, s);
        if (upd && page.updated) upd.textContent = page.updated;
        if (saved && saved.status === "draft") {
          var notice = document.createElement("div");
          notice.className = "gb-draft-notice"; notice.setAttribute("role", "note");
          notice.textContent = "This page is currently in Draft status in the admin panel and is shown here for preview only.";
          if (body) body.before(notice);
        }
      }
    }

    /* ---------- Footer Legal links sync with admin ---------- */
    if (s && Array.isArray(s.legalPages)) {
      document.querySelectorAll(".gb-legal-links").forEach(function (ul) {
        var existing = {};
        ul.querySelectorAll("a").forEach(function (a) { existing[a.getAttribute("href")] = a.parentElement; });
        s.legalPages.forEach(function (p) {
          var href = p.slug + ".html";
          if (p.status !== "published") { if (existing[href]) existing[href].remove(); return; }
          if (!existing[href]) {
            var li = document.createElement("li");
            var a = document.createElement("a"); a.href = href; a.textContent = p.title;
            li.appendChild(a); ul.appendChild(li);
          }
        });
      });
    }

    /* ---------- Cookie consent ---------- */
    var choice = null;
    try { choice = localStorage.getItem("gb_cookie_consent"); } catch (e) {}
    if (choice) return;
    var banner = document.createElement("div");
    banner.className = "gb-cookie"; banner.setAttribute("role", "region"); banner.setAttribute("aria-label", "Cookie consent");
    banner.innerHTML = '<p><strong>We value your privacy.</strong> We use essential cookies and local storage so your cart and checkout work, and optional cookies to improve the store. Read our <a href="cookie-policy.html">Cookie Policy</a>.</p>' +
      '<div class="gb-cookie-btns"><button type="button" class="btn btn--sm" data-accept>Accept</button><button type="button" class="btn btn--ghost btn--sm" data-decline>Decline</button></div>';
    document.body.appendChild(banner);
    requestAnimationFrame(function () { banner.classList.add("show"); });
    function choose(v) {
      try { localStorage.setItem("gb_cookie_consent", v); } catch (e) {}
      banner.classList.remove("show"); setTimeout(function () { banner.remove(); }, 300);
    }
    banner.querySelector("[data-accept]").addEventListener("click", function () { choose("accepted"); });
    banner.querySelector("[data-decline]").addEventListener("click", function () { choose("declined"); });
  });
})();

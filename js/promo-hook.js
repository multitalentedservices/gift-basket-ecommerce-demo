/* ============================================================
   THE GILDED BASKET — MTS Promo Hook
   A gently swinging rope + gift charm hanging at a top corner.
   Clicking it opens a modal promoting the store's builder:
   Multi-Talented Services (MTS) / BalanceBit Solutions.
   Fully configurable + disable-able from /admin/ (Promo tab).
   ============================================================ */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.GBStore) return;
    var s = window.GBStore.load();
    var promo = s.promo || {};
    if (promo.enabled === false) return;
    var side = promo.position === "left" ? "gb-hook--left" : "gb-hook--right";

    var hook = document.createElement("button");
    hook.type = "button"; hook.className = "gb-hook " + side;
    hook.setAttribute("aria-label", (promo.label || "Want a website like this?") + " — built by Multi-Talented Services");
    hook.setAttribute("aria-haspopup", "dialog");
    hook.innerHTML =
      '<span class="gb-hook-rope" aria-hidden="true"></span>' +
      '<span class="gb-hook-charm" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v9H4z"/><path d="M12 11v9"/><path d="M4 7h16v4H4z"/><path d="M12 7c-3.2 0-4.4-1-4.4-2.2C7.6 3.6 8.6 3 9.7 3 11.3 3 12 4.8 12 7Zm0 0c3.2 0 4.4-1 4.4-2.2C16.4 3.6 15.4 3 14.3 3 12.7 3 12 4.8 12 7Z"/></svg>' +
        '<span class="gb-hook-shine" aria-hidden="true"></span>' +
      "</span>" +
      '<span class="gb-hook-tag">' + esc(promo.label || "Want a website like this?") + "</span>";
    document.body.appendChild(hook);

    var modal = document.createElement("div");
    modal.className = "gb-promo-modal"; modal.hidden = true;
    modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "gb-promo-title");
    var waNum = String(promo.whatsapp || (s.checkout && s.checkout.whatsappNumber) || "").replace(/\D/g, "");
    var waHref = waNum ? "https://wa.me/" + waNum + "?text=" + encodeURIComponent("Hello MTS! I saw your gift basket store demo and I want a website like this for my business.") : (promo.link || "https://balancebitsolutions.com");
    modal.innerHTML =
      '<div class="gb-promo-backdrop" data-close></div>' +
      '<div class="gb-promo-card">' +
        '<button type="button" class="gb-promo-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<span class="gb-promo-eyebrow">Built by Multi-Talented Services</span>' +
        '<h2 id="gb-promo-title">' + esc(promo.heading || "Want a website like this for your business?") + "</h2>" +
        "<p>" + esc(promo.text || "") + "</p>" +
        '<ul class="gb-promo-feats"><li>Full product catalogue &amp; cart</li><li>Admin panel — products, prices, banners</li><li>WhatsApp ordering &amp; payment checkout modes</li><li>Reviews, purchase notifications &amp; SEO built in</li></ul>' +
        '<div class="gb-promo-ctas"><a class="btn btn--terra" href="' + esc(waHref) + '" target="_blank" rel="noopener">Contact MTS on WhatsApp</a>' +
        '<a class="btn btn--ghost" href="' + esc(promo.link || "https://balancebitsolutions.com") + '" target="_blank" rel="noopener">View this store\u2019s builder</a></div>' +
        '<p class="gb-promo-note">Multi-Talented Services (MTS) \u00B7 BalanceBit Solutions \u2014 websites, stores &amp; software for growing businesses.</p>' +
      "</div>";
    document.body.appendChild(modal);

    function open() { modal.hidden = false; requestAnimationFrame(function () { modal.classList.add("show"); }); var c = modal.querySelector(".gb-promo-close"); if (c) c.focus(); }
    function close() { modal.classList.remove("show"); setTimeout(function () { modal.hidden = true; hook.focus(); }, 250); }
    hook.addEventListener("click", open);
    modal.querySelector("[data-close]").addEventListener("click", close);
    modal.querySelector(".gb-promo-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });
  });
})();

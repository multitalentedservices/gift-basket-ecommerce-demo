/* ============================================================
   THE GILDED BASKET — Social Proof + WhatsApp Float
   Purchase notification popup (bottom-left by default) driven
   by admin settings: fake entries, real orders log, or both.
   Real and demo entries use the identical card design.
   WhatsApp floating button sits bottom-right — no collision.
   ============================================================ */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
  var WA_PATH = "M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.77.37-.25.3-1.02 1-1.02 2.46s1.05 2.87 1.19 3.07c.15.2 2.06 3.14 4.99 4.41.7.3 1.24.48 1.67.62.7.22 1.34.19 1.84.11.56-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.04 2C6.56 2 2.1 6.45 2.1 11.93c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.48 0 9.94-4.45 9.94-9.93C21.98 6.45 17.52 2 12.04 2";

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.GBStore) return;
    var s = window.GBStore.load();
    var cfg = s.notifications || {};

    /* ---------- WhatsApp floating button (bottom-right) ---------- */
    var num = String((s.checkout && s.checkout.whatsappNumber) || "").replace(/\D/g, "");
    if (num) {
      var onProduct = /product\.html/.test(window.location.pathname);
      var msg = "Hello! I want to order a gift basket.";
      if (onProduct && typeof PRODUCTS !== "undefined") {
        var id = new URLSearchParams(window.location.search).get("id");
        var p = PRODUCTS.find(function (x) { return x.id === id; }) || PRODUCTS[0];
        if (p) msg = "Hello! I want to order: " + p.name + " (" + window.GBStore.fmt(p.price) + ")";
      }
      var wa = document.createElement("a");
      wa.className = "gb-wa-float"; wa.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
      wa.target = "_blank"; wa.rel = "noopener"; wa.setAttribute("aria-label", "Chat on WhatsApp to order");
      wa.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + WA_PATH + '"/></svg><span class="gb-wa-label">Order on WhatsApp</span>';
      document.body.appendChild(wa);
    }

    /* ---------- Purchase notifications ---------- */
    if (cfg.enabled === false) { attachOwnPurchaseOnly(); return; }
    var pos = cfg.position === "bottom-right" ? "gb-sp--right" : "gb-sp--left";
    var card = document.createElement("div");
    card.className = "gb-sp " + pos; card.setAttribute("role", "status"); card.setAttribute("aria-live", "polite"); card.hidden = true;
    card.innerHTML = '<img class="gb-sp-img" alt=""><div class="gb-sp-body"><p class="gb-sp-text"></p><p class="gb-sp-meta"><span class="gb-sp-badge">' + CHECK + 'Verified order</span><span class="gb-sp-time"></span></p></div><button type="button" class="gb-sp-close" aria-label="Dismiss notification"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    document.body.appendChild(card);
    var dismissed = false, hideTimer = null, paused = false;
    card.querySelector(".gb-sp-close").addEventListener("click", function () { dismissed = true; hide(); });
    card.addEventListener("mouseenter", function () { paused = true; });
    card.addEventListener("mouseleave", function () { paused = false; });

    function imgFor(name) {
      if (typeof PRODUCTS !== "undefined") { var p = PRODUCTS.find(function (x) { return x.name === name; }); if (p) return p.img || ("images/products/" + p.id + ".jpg"); }
      return "images/hero.jpg";
    }
    function agoText(ts) {
      var mins = Math.max(1, Math.round((Date.now() - ts) / 60000));
      if (mins < 60) return mins + " min ago";
      var h = Math.round(mins / 60); return h + (h === 1 ? " hour ago" : " hours ago");
    }
    function show(entry) {
      if (dismissed) return;
      var img = card.querySelector(".gb-sp-img");
      img.src = entry.img || imgFor(entry.product); img.alt = esc(entry.product);
      card.querySelector(".gb-sp-text").innerHTML = "<strong>" + esc(entry.name) + "</strong> from " + esc(entry.city || "Pakistan") + " purchased <strong>" + esc(entry.product) + "</strong>";
      card.querySelector(".gb-sp-time").textContent = entry.timeText || agoText(entry.at || Date.now());
      card.hidden = false;
      requestAnimationFrame(function () { card.classList.add("show"); });
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { if (!paused) hide(); else hideTimer = setTimeout(hide, 2500); }, (Number(cfg.duration) || 6) * 1000);
    }
    function hide() { card.classList.remove("show"); setTimeout(function () { card.hidden = true; }, 350); }
    window.GB_showProof = show;

    /* Build rotation queue: real orders first (when mode allows), then fake */
    var queue = [];
    var mode = cfg.mode || "both";
    if (mode === "real" || mode === "both") {
      window.GBStore.loadOrders().forEach(function (o) { queue.push({ name: o.name, city: o.city, product: o.product, img: o.img, at: o.at }); });
    }
    if (mode === "fake" || mode === "both") {
      (cfg.fake || []).forEach(function (f) { queue.push({ name: f.name, city: f.city, product: f.product, at: Date.now() - (Number(f.ago) || 15) * 60000, timeText: (f.ago || 15) + " min ago" }); });
    }
    if (!queue.length) { attachOwnPurchaseOnly(); return; }
    var idx = 0;
    function tick() { if (!dismissed) { show(queue[idx % queue.length]); idx++; } }
    setTimeout(tick, 3500);
    setInterval(tick, Math.max(6, Number(cfg.interval) || 14) * 1000);
    attachOwnPurchaseOnly();
    function attachOwnPurchaseOnly() {
      window.GB_showOwnPurchase = function (order) {
        if (window.GB_showProof) window.GB_showProof({ name: "You", city: order.city || "", product: order.product, img: order.img, timeText: "Just now" });
        else if (window.GB_toast) window.GB_toast("Order placed — thank you!");
      };
    }
  });
})();

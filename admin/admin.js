/* ============================================================
   THE GILDED BASKET — Admin Panel Engine (Demo)
   Front-end demo admin: no server, no database. All state is
   persisted in localStorage via js/store.js (gb_admin_v1) and
   orders in gb_orders_v1, and applied live to the storefront.
   ============================================================ */
(function () {
  "use strict";
  var esc = window.GBStore.esc, fmt = window.GBStore.fmt;
  var S = window.GBStore.load();
  var orders = window.GBStore.loadOrders();
  var view = document.getElementById("view");
  var currentView = "dashboard";
  var editing = {}; /* entityKey -> id being edited */

  /* ---------- Seed demo orders (labelled) if none exist ---------- */
  function seedOrders() {
    if (orders.length) return;
    var now = Date.now(), day = 86400000;
    var seed = [
      { id: "GB-DEMO-1001", customer: "Ayesha Khan", name: "Ayesha", email: "ayesha.k@example.pk", phone: "0300 1112233", city: "Karachi", product: "The Emerald Classic", img: "images/products/emerald-classic.jpg", items: [{ name: "The Emerald Classic", qty: 1, price: 8450 }], subtotal: 8450, discount: 0, coupon: "", delivery: 350, total: 8800, payment: "Cash on Delivery", status: "Delivered", at: now - 5 * day, demo: true },
      { id: "GB-DEMO-1002", customer: "Bilal Ahmed", name: "Bilal", email: "bilal.a@example.pk", phone: "0321 4455667", city: "Lahore", product: "Royal Dry Fruit Hamper", img: "images/products/royal-dry-fruit-hamper.jpg", items: [{ name: "Royal Dry Fruit Hamper", qty: 1, price: 12900 }], subtotal: 12900, discount: 1290, coupon: "WELCOME10", delivery: 0, total: 11610, payment: "Bank Transfer", status: "Dispatched", at: now - 2 * day, demo: true },
      { id: "GB-DEMO-1003", customer: "Sana Malik", name: "Sana", email: "sana.m@example.pk", phone: "0333 9988776", city: "Islamabad", product: "Serenity Spa Basket", img: "images/products/serenity-spa-basket.jpg", items: [{ name: "Serenity Spa Basket", qty: 2, price: 7650 }], subtotal: 15300, discount: 0, coupon: "", delivery: 0, total: 15300, payment: "Card / Payment Gateway (Demo)", status: "Packed", at: now - 1 * day, demo: true },
      { id: "GB-DEMO-1004", customer: "Usman Tariq", name: "Usman", email: "usman.t@example.pk", phone: "0345 1239876", city: "Rawalpindi", product: "Midnight Chocolate Tower", img: "images/products/midnight-chocolate-tower.jpg", items: [{ name: "Midnight Chocolate Tower", qty: 1, price: 10400 }], subtotal: 10400, discount: 0, coupon: "", delivery: 0, total: 10400, payment: "Cash on Delivery", status: "Pending", at: now - 3 * 3600000, demo: true }
    ];
    orders = seed; window.GBStore.saveOrders(orders);
  }
  seedOrders();

  if (!Array.isArray(S.products) || !S.products.length) S.products = window.GBStore.defaultProducts();
  if (!Array.isArray(S.categories) || !S.categories.length) S.categories = window.GBStore.defaultCategories();
  if (!Array.isArray(S.legalPages) || !S.legalPages.length) S.legalPages = (window.GB_LEGAL_DEFAULTS || []).map(function (p) { return JSON.parse(JSON.stringify(p)); });
  if (!Array.isArray(S.mediaUrls)) S.mediaUrls = [];
  if (!Array.isArray(S.deletedCustomers)) S.deletedCustomers = [];
  if (!Array.isArray(S.activity)) S.activity = [];

  function save(action) {
    if (action) { S.activity.unshift({ at: Date.now(), action: action }); S.activity = S.activity.slice(0, 200); }
    window.GBStore.save(S);
    if (action) toast("Saved — " + action);
  }
  function toast(msg) {
    var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(t._h); t._h = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function uid(p) { return (p || "x") + Math.random().toString(36).slice(2, 8); }
  function products() { return S.products || []; }
  function activeProducts() { return products().filter(function (p) { return p.active !== false; }); }
  function lowStock() { var th = Number((S.inventory || {}).lowThreshold || 5); return products().filter(function (p) { return Number(p.stock) <= th; }); }
  function revenue() { return orders.filter(function (o) { return o.status !== "Cancelled"; }).reduce(function (a, o) { return a + Number(o.total || 0); }, 0); }
  function customers() {
    var map = {};
    orders.forEach(function (o) {
      var key = (o.email || o.phone || o.customer || o.name || "unknown").toLowerCase();
      if (!map[key]) map[key] = { key: key, name: o.customer || o.name || "Customer", email: o.email || "", phone: o.phone || "", orders: 0, spent: 0, last: 0 };
      map[key].orders++; if (o.status !== "Cancelled") map[key].spent += Number(o.total || 0);
      map[key].last = Math.max(map[key].last, o.at || 0);
    });
    return Object.keys(map).map(function (k) { return map[k]; }).filter(function (c) { return S.deletedCustomers.indexOf(c.key) === -1; }).sort(function (a, b) { return b.spent - a.spent; });
  }
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n"); }
  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
  }
  function dateStr(ts) { return ts ? new Date(ts).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" }) : "—"; }

  /* ================= Navigation ================= */
  var ICONS = {
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 9h16l-1.5 9.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5L4 9Z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5a3.5 3.5 0 0 1 0 6.5M21 20c0-2.8-1.9-4.7-4.5-5.3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 12h7M9 16h7"/></svg>',
    img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M3 18l5-5 4 4 3-3 6 6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v18M5 21h14M12 6l-6 0M12 6l6 0M6 6l-2.5 6a3.5 3.5 0 0 0 5 0L6 6zM18 6l-2.5 6a3.5 3.5 0 0 0 5 0L18 6z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>'
  };
  var NAV = [
    { group: "Overview", items: [["dashboard", "Dashboard", "dash"]] },
    { group: "Store", items: [["products", "Products", "box"], ["categories", "Categories", "tag"], ["inventory", "Inventory", "chart"], ["orders", "Orders", "cart"], ["customers", "Customers", "users"], ["coupons", "Coupons & Discounts", "tag"]] },
    { group: "Content", items: [["branding", "Banner & Branding", "img"], ["pages", "Pages & SEO Titles", "doc"], ["faqs", "FAQ Manager", "doc"], ["testimonials", "Testimonials", "star"], ["posts", "Blog / Journal", "doc"], ["media", "Media Library", "img"], ["announcement", "Announcement Bar", "bell"], ["campaign", "Popup Campaign", "bell"]] },
    { group: "Legal Pages", items: [["legal", "Legal Pages CRUD", "scale"]] },
    { group: "Sales Tools", items: [["checkout-mode", "Checkout Mode", "cart"], ["reviews", "Reviews", "star"], ["social-proof", "Social Proof Notifications", "bell"], ["promo", "MTS Promo Hook", "star"]] },
    { group: "Marketing / SEO", items: [["seo", "SEO & AI Search", "chart"]] },
    { group: "System", items: [["subscribers", "Newsletter Subscribers", "users"], ["users", "Users & Security", "users"], ["activity", "Activity Log", "doc"], ["backup", "Backup & Data", "gear"], ["settings", "Settings", "gear"]] }
  ];
  var TITLES = {};
  NAV.forEach(function (g) { g.items.forEach(function (it) { TITLES[it[0]] = it[1]; }); });

  function renderNav() {
    var nav = document.getElementById("side-nav");
    nav.innerHTML = NAV.map(function (g) {
      return '<div class="nav-group">' + esc(g.group) + "</div>" + g.items.map(function (it) {
        return '<button type="button" class="nav-item' + (currentView === it[0] ? " active" : "") + '" data-view="' + it[0] + '">' + ICONS[it[2]] + "<span>" + esc(it[1]) + "</span></button>";
      }).join("");
    }).join("");
    nav.querySelectorAll("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { go(b.getAttribute("data-view")); document.querySelector(".sidebar").classList.remove("open"); });
    });
  }
  function go(v) { currentView = v; editing = {}; renderNav(); document.getElementById("view-title").textContent = TITLES[v] || "Admin"; RENDER[v] ? RENDER[v]() : (view.innerHTML = ""); window.scrollTo(0, 0); }

  /* ================= Generic form helpers ================= */
  function field(label, inner, full) { return '<div class="field' + (full ? " field--full" : "") + '"><label>' + esc(label) + "</label>" + inner + "</div>"; }
  function inp(id, val, type, extra) { return '<input id="' + id + '" type="' + (type || "text") + '" value="' + esc(val == null ? "" : val) + '"' + (extra || "") + ">"; }
  function num(id, val) { return inp(id, val, "number"); }
  function ta(id, val, cls) { return '<textarea id="' + id + '" class="' + (cls || "") + '">' + esc(val == null ? "" : val) + "</textarea>"; }
  function sel(id, val, options) { return '<select id="' + id + '">' + options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>"; }
  function chk(id, on, label) { return '<div class="field"><label class="check"><input type="checkbox" id="' + id + '"' + (on ? " checked" : "") + "> " + esc(label) + "</label></div>"; }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function numVal(id) { return Number(val(id)) || 0; }
  function chkVal(id) { var el = document.getElementById(id); return el ? el.checked : false; }
  function saveBtn(label) { return '<div class="form-actions"><button type="button" class="btn btn--terra" id="save-btn">' + esc(label || "Save changes") + "</button></div>"; }

  /* Generic CRUD for list entities stored as arrays on S */
  function crud(cfg) {
    var list = S[cfg.key] || (S[cfg.key] = []);
    var editId = editing[cfg.key];
    var item = editId ? list.find(function (x) { return x.id === editId; }) : null;
    var rows = list.map(function (x) {
      return "<tr>" + cfg.cols.map(function (c) { return "<td>" + c(x) + "</td>"; }).join("") +
        '<td><div class="row-btns"><button type="button" class="mini-btn" data-edit="' + x.id + '">Edit</button><button type="button" class="mini-btn danger" data-del="' + x.id + '">Delete</button></div></td></tr>';
    }).join("");
    var formFields = cfg.fields.map(function (f) {
      var v = item ? item[f.k] : (f.def != null ? f.def : "");
      if (f.t === "textarea") return field(f.label, ta("f-" + f.k, v, f.cls), f.full);
      if (f.t === "select") return field(f.label, sel("f-" + f.k, v, f.options));
      if (f.t === "check") return chk("f-" + f.k, item ? v !== false : f.def !== false, f.label);
      return field(f.label, inp("f-" + f.k, v, f.t === "number" ? "number" : (f.t === "date" ? "date" : "text")), f.full);
    }).join("");
    view.innerHTML =
      '<div class="split"><div class="card"><h3>' + (item ? "Edit " : "Add ") + cfg.singular + "</h3>" +
      '<div class="form-grid" style="grid-template-columns:1fr">' + formFields + "</div>" +
      '<div class="form-actions"><button type="button" class="btn btn--terra" id="crud-save">' + (item ? "Update" : "Add") + " " + cfg.singular + "</button>" +
      (item ? '<button type="button" class="btn btn--ghost" id="crud-cancel">Cancel</button>' : "") + "</div>" +
      (cfg.hint ? '<p class="hint" style="margin-top:.8rem">' + cfg.hint + "</p>" : "") + "</div>" +
      '<div class="card"><h3>' + cfg.title + ' (' + list.length + ')</h3><div style="overflow-x:auto"><table class="tbl"><thead><tr>' +
      cfg.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "<th>Actions</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="9">Nothing here yet.</td></tr>') + "</tbody></table></div></div></div>";
    view.querySelectorAll("[data-edit]").forEach(function (b) { b.addEventListener("click", function () { editing[cfg.key] = b.getAttribute("data-edit"); RENDER[currentView](); }); });
    view.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!confirm("Delete this " + cfg.singular.toLowerCase() + "?")) return;
        S[cfg.key] = list.filter(function (x) { return x.id !== b.getAttribute("data-del"); });
        save(cfg.singular + " deleted"); RENDER[currentView]();
      });
    });
    var cancel = document.getElementById("crud-cancel");
    if (cancel) cancel.addEventListener("click", function () { editing = {}; RENDER[currentView](); });
    document.getElementById("crud-save").addEventListener("click", function () {
      var obj = item ? item : { id: uid(cfg.key.slice(0, 2)) };
      cfg.fields.forEach(function (f) {
        var el = document.getElementById("f-" + f.k); if (!el) return;
        obj[f.k] = f.t === "check" ? el.checked : (f.t === "number" ? Number(el.value) || 0 : el.value.trim());
      });
      if (cfg.validate && !cfg.validate(obj)) return;
      if (!item) list.push(obj);
      save(cfg.singular + (item ? " updated" : " added")); editing = {}; RENDER[currentView]();
    });
  }

  var RENDER = {};

  /* ================= Dashboard ================= */
  RENDER.dashboard = function () {
    var today = orders.filter(function (o) { return new Date(o.at).toDateString() === new Date().toDateString(); });
    var counts = {};
    orders.forEach(function (o) { (o.items || []).forEach(function (i) { counts[i.name] = (counts[i.name] || 0) + (i.qty || 1); }); if (!o.items && o.product) counts[o.product] = (counts[o.product] || 0) + 1; });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0] || "—";
    var avg = orders.length ? Math.round(revenue() / Math.max(1, orders.filter(function (o) { return o.status !== "Cancelled"; }).length)) : 0;
    var days = [], max = 1;
    for (var d = 6; d >= 0; d--) {
      var dt = new Date(); dt.setHours(0, 0, 0, 0); dt.setDate(dt.getDate() - d);
      var sum = orders.filter(function (o) { var od = new Date(o.at); od.setHours(0, 0, 0, 0); return od.getTime() === dt.getTime() && o.status !== "Cancelled"; }).reduce(function (a, o) { return a + Number(o.total || 0); }, 0);
      days.push({ label: dt.toLocaleDateString("en-PK", { weekday: "short" }), sum: sum }); if (sum > max) max = sum;
    }
    var low = lowStock();
    view.innerHTML =
      '<div class="stat-grid">' +
      stat("Total Revenue", fmt(revenue()), orders.some(function (o) { return o.demo; }) ? "Includes labelled demo seed orders" : "From recorded orders") +
      stat("Orders", String(orders.length), today.length + " today") +
      stat("Avg Order Value", fmt(avg), "Excluding cancelled") +
      stat("Products", String(activeProducts().length), products().length + " total incl. inactive") +
      stat("Customers", String(customers().length), "Derived from orders") +
      stat("Reviews", String((S.reviews || []).length), (S.reviews || []).filter(function (r) { return r.approved !== false; }).length + " approved") +
      stat("Checkout Mode", (S.checkout.mode || "payment").toUpperCase(), "Admin decides the buy action") +
      stat("Subscribers", String((S.subscribers || []).length), "Newsletter signups") +
      "</div>" +
      '<div class="card chart-wrap"><h3>Revenue — last 7 days</h3><div class="chart">' +
      days.map(function (d) { return '<div class="bar" title="' + fmt(d.sum) + '"><i style="height:' + Math.max(4, Math.round(d.sum / max * 130)) + 'px"></i><span>' + d.label + "<br>" + (d.sum ? fmt(d.sum) : "—") + "</span></div>"; }).join("") + "</div></div>" +
      '<div class="card"><h3>Low-stock alerts</h3>' + (low.length ? '<table class="tbl"><thead><tr><th>Product</th><th>Stock</th><th>Status</th></tr></thead><tbody>' + low.map(function (p) { return "<tr><td>" + esc(p.name) + "</td><td>" + Number(p.stock) + '</td><td>' + (Number(p.stock) === 0 ? '<span class="badge badge--err">Out of stock</span>' : '<span class="badge badge--warn">Low stock</span>') + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="hint">No products at or below the low-stock threshold (' + Number((S.inventory || {}).lowThreshold || 5) + ").</p>") + "</div>" +
      '<div class="card"><h3>Top-selling product</h3><p><strong>' + esc(top) + "</strong>" + (counts[top] ? " — " + counts[top] + " sold" : "") + '</p></div>' +
      '<div class="card"><h3>Recent orders</h3>' + ordersTable(orders.slice(0, 5), false) + "</div>" +
      '<div class="card"><h3>Quick links</h3><div class="form-actions" style="margin-top:0">' +
      ["products", "orders", "branding", "checkout-mode", "legal", "seo", "backup"].map(function (v) { return '<button type="button" class="btn btn--ghost btn--sm" data-go="' + v + '">' + TITLES[v] + "</button>"; }).join("") + "</div></div>";
    view.querySelectorAll("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); }); });
    function stat(l, v, sub) { return '<div class="stat"><span>' + l + "</span><strong>" + v + "</strong><small>" + sub + "</small></div>"; }
  };

  function ordersTable(list, full) {
    if (!list.length) return '<p class="hint">No orders recorded yet. Real checkout completions on this device appear here automatically.</p>';
    return '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th>' + (full ? "<th>Actions</th>" : "") + '</tr></thead><tbody>' +
      list.map(function (o) {
        var items = (o.items || []).map(function (i) { return esc(i.name) + " × " + (i.qty || 1); }).join(", ") || esc(o.product || "");
        return "<tr><td><strong>" + esc(o.id) + "</strong>" + (o.demo ? ' <span class="badge badge--warn">DEMO SEED</span>' : "") + "</td><td>" + dateStr(o.at) + "</td><td>" + esc(o.customer || o.name || "") + (o.city ? "<br><small>" + esc(o.city) + "</small>" : "") + "</td><td>" + items + "</td><td>" + fmt(o.total) + "</td><td>" + esc(o.payment || "—") + '</td><td><span class="badge ' + (o.status === "Delivered" ? "badge--ok" : o.status === "Cancelled" ? "badge--err" : "badge--warn") + '">' + esc(o.status || "Pending") + "</span></td>" +
          (full ? '<td><div class="row-btns"><button type="button" class="mini-btn" data-view-order="' + esc(o.id) + '">View</button><button type="button" class="mini-btn danger" data-del-order="' + esc(o.id) + '">Delete</button></div></td>' : "") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  /* ================= Orders ================= */
  RENDER.orders = function () {
    view.innerHTML = '<div class="card"><h3>Orders (' + orders.length + ')</h3><p class="hint">Real orders are recorded automatically when a checkout completes on this device. Seed orders are clearly labelled DEMO SEED. Click View to change status (Pending → Confirmed → Packed → Dispatched → Delivered / Cancelled).</p><div id="order-detail"></div>' + ordersTable(orders, true) + "</div>";
    view.querySelectorAll("[data-del-order]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!confirm("Delete this order record?")) return;
        orders = orders.filter(function (o) { return o.id !== b.getAttribute("data-del-order"); });
        window.GBStore.saveOrders(orders); save("Order deleted"); RENDER.orders();
      });
    });
    view.querySelectorAll("[data-view-order]").forEach(function (b) {
      b.addEventListener("click", function () {
        var o = orders.find(function (x) { return x.id === b.getAttribute("data-view-order"); });
        if (!o) return;
        var box = document.getElementById("order-detail");
        box.innerHTML = '<div class="card" style="background:var(--cream)"><h3>Order ' + esc(o.id) + (o.demo ? ' <span class="badge badge--warn">DEMO SEED</span>' : "") + "</h3>" +
          "<p><strong>Customer:</strong> " + esc(o.customer || o.name || "") + " · " + esc(o.email || "") + " · " + esc(o.phone || "") + "<br><strong>Address:</strong> " + esc(o.address || "") + ", " + esc(o.city || "") + "<br><strong>Placed:</strong> " + dateStr(o.at) + " · <strong>Payment:</strong> " + esc(o.payment || "—") + (o.coupon ? " · <strong>Coupon:</strong> " + esc(o.coupon) : "") + "</p>" +
          '<table class="tbl"><thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>' + (o.items || []).map(function (i) { return "<tr><td>" + esc(i.name) + "</td><td>" + (i.qty || 1) + "</td><td>" + fmt(i.price) + "</td></tr>"; }).join("") + "</tbody></table>" +
          "<p>Subtotal " + fmt(o.subtotal) + " · Discount −" + fmt(o.discount) + " · Delivery " + fmt(o.delivery) + " · <strong>Total " + fmt(o.total) + "</strong></p>" +
          '<div class="form-grid">' + field("Order status", sel("ord-status", o.status || "Pending", [["Pending", "Pending"], ["Confirmed", "Confirmed"], ["Packed", "Packed"], ["Dispatched", "Dispatched"], ["Delivered", "Delivered"], ["Cancelled", "Cancelled"]])) + "</div>" +
          '<div class="form-actions"><button type="button" class="btn btn--terra" id="ord-save">Update status</button><button type="button" class="btn btn--ghost" id="ord-close">Close</button></div></div>';
        document.getElementById("ord-close").addEventListener("click", function () { box.innerHTML = ""; });
        document.getElementById("ord-save").addEventListener("click", function () {
          o.status = val("ord-status"); window.GBStore.saveOrders(orders); save("Order " + o.id + " → " + o.status); RENDER.orders();
        });
        box.scrollIntoView({ behavior: "smooth" });
      });
    });
  };

  /* ================= Customers ================= */
  RENDER.customers = function () {
    var list = customers();
    view.innerHTML = '<div class="card"><h3>Customers (' + list.length + ')</h3><p class="hint">Built automatically from orders — name, contact, order count and total spent. Deleting a customer here hides them from this list only; their orders remain in Orders.</p>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Total spent</th><th>Last order</th><th>Actions</th></tr></thead><tbody>' +
      (list.map(function (c) { return "<tr><td><strong>" + esc(c.name) + "</strong></td><td>" + esc(c.email) + "</td><td>" + esc(c.phone) + "</td><td>" + c.orders + "</td><td>" + fmt(c.spent) + "</td><td>" + dateStr(c.last) + '</td><td><button type="button" class="mini-btn danger" data-del-cust="' + esc(c.key) + '">Delete</button></td></tr>'; }).join("") || '<tr><td colspan="7">No customers yet.</td></tr>') +
      "</tbody></table></div></div>";
    view.querySelectorAll("[data-del-cust]").forEach(function (b) {
      b.addEventListener("click", function () { if (!confirm("Remove this customer from the list?")) return; S.deletedCustomers.push(b.getAttribute("data-del-cust")); save("Customer removed"); RENDER.customers(); });
    });
  };

  /* ================= Products / Categories / Inventory / Coupons ================= */
  var CAT_OPTS = function () { return (S.categories || []).map(function (c) { return [c.id, c.label]; }); };
  var IMG_OPTS = ["emerald-classic", "terracotta-indulgence", "royal-dry-fruit-hamper", "chai-biscotti-ritual", "serenity-spa-basket", "golden-date-crate", "midnight-chocolate-tower", "blossom-baby-basket", "wedding-keepsake", "roast-ground-crate", "honey-herb-pantry", "rose-oud-indulgence", "little-luxuries-mini", "grand-celebration-hamper"];
  RENDER.products = function () {
    crud({
      key: "products", singular: "Product", title: "Products",
      headers: ["Image", "Name", "Price", "Category", "Stock", "Active"],
      cols: [function (p) { return '<img class="thumb" src="../' + esc(p.img || "") + '" alt="">'; }, function (p) { return "<strong>" + esc(p.name) + "</strong><br><small>" + esc(p.id) + "</small>"; }, function (p) { return fmt(p.price) + (p.was ? "<br><small>was " + fmt(p.was) + "</small>" : ""); }, function (p) { return esc(p.category); }, function (p) { return String(p.stock != null ? p.stock : "—"); }, function (p) { return p.active !== false ? '<span class="badge badge--ok">Active</span>' : '<span class="badge badge--err">Hidden</span>'; }],
      fields: [
        { k: "name", label: "Product name", t: "text" }, { k: "id", label: "ID (internal, unique)", t: "text" },
        { k: "slug", label: "URL slug (auto from name if empty — lowercase, hyphens, keyword-rich)", t: "text" },
        { k: "alt", label: "Image alt text (auto = name + gift basket if empty)", t: "text", full: true },
        { k: "seoTitle", label: "SEO meta title (50–60 chars ideal)", t: "text", full: true },
        { k: "seoDesc", label: "SEO meta description (150–160 chars ideal)", t: "text", full: true },
        { k: "focusKeyword", label: "Focus keyword", t: "text" },
        { k: "price", label: "Price (PKR)", t: "number" }, { k: "was", label: "Was price (PKR, optional)", t: "number" },
        { k: "category", label: "Category / collection", t: "select", options: CAT_OPTS() },
        { k: "img", label: "Image URL (or pick in Media Library)", t: "text", full: true },
        { k: "tagline", label: "Tagline", t: "text", full: true },
        { k: "description", label: "Description", t: "textarea", full: true },
        { k: "badge", label: "Badge (e.g. Bestseller)", t: "text" },
        { k: "badgeTone", label: "Badge tone", t: "select", options: [["emerald", "Emerald"], ["terra", "Terracotta"]] },
        { k: "rating", label: "Rating (0–5)", t: "number" }, { k: "reviews", label: "Review count (display)", t: "number" },
        { k: "stock", label: "Stock quantity", t: "number", def: 20 },
        { k: "motif", label: "Fallback motif", t: "select", options: [["basket", "Basket"], ["box", "Box"], ["hamper", "Hamper"], ["tower", "Tower"], ["jar", "Jar"]] },
        { k: "active", label: "Active (visible in store)", t: "check", def: true }
      ],
      hint: "Existing product images: " + IMG_OPTS.map(function (i) { return "images/products/" + i + ".jpg"; }).join(" · ") + ". Edits apply live to Shop, Home bestsellers and Product pages on this device.",
      validate: function (o) {
        if (!o.name || !o.id) { alert("Name and ID are required."); return false; }
        if (!o.slug) o.slug = window.GBStore.slugify(o.name.replace(/^the\s+/i, "")) ;
        o.slug = window.GBStore.slugify(o.slug);
        if (!o.alt) o.alt = o.name + " — luxury gift basket, hand-packed in Lahore";
        var dup = products().some(function (x) { return x.slug === o.slug && x.id !== o.id; });
        if (dup) { alert("Duplicate slug — another product already uses '" + o.slug + "'. Slugs must be unique."); return false; }
        return true;
      }
    });
  };
  RENDER.categories = function () {
    crud({
      key: "categories", singular: "Category", title: "Categories / Collections",
      headers: ["Label", "ID", "Products"],
      cols: [function (c) { return "<strong>" + esc(c.label) + "</strong>"; }, function (c) { return esc(c.id); }, function (c) { return String(products().filter(function (p) { return p.category === c.id; }).length); }],
      fields: [{ k: "label", label: "Category label", t: "text" }, { k: "id", label: "Category ID (slug)", t: "text" }],
      hint: "Categories appear in the Shop filter and product forms. The built-in 'All Baskets' entry is added automatically.",
      validate: function (o) { if (!o.label || !o.id) { alert("Label and ID are required."); return false; } return true; }
    });
  };
  RENDER.inventory = function () {
    var th = Number((S.inventory || {}).lowThreshold || 5);
    view.innerHTML = '<div class="card"><h3>Inventory</h3><p class="hint">Stock 0 automatically shows an “Out of Stock” badge and disables buying on the storefront. Products at or below the threshold appear as low-stock alerts on the Dashboard.</p>' +
      '<div class="form-grid">' + field("Low-stock threshold", num("inv-th", th)) + "</div>" +
      '<table class="tbl"><thead><tr><th>Product</th><th>Price</th><th>Stock qty</th><th>Status</th></tr></thead><tbody>' +
      products().map(function (p, i) { return "<tr><td><strong>" + esc(p.name) + '</strong></td><td>' + fmt(p.price) + '</td><td><input type="number" min="0" data-stock="' + i + '" value="' + Number(p.stock || 0) + '" style="width:110px;border:1.5px solid var(--line-strong);border-radius:8px;padding:.35rem .6rem"></td><td>' + (Number(p.stock) === 0 ? '<span class="badge badge--err">Out of stock</span>' : Number(p.stock) <= th ? '<span class="badge badge--warn">Low stock</span>' : '<span class="badge badge--ok">In stock</span>') + "</td></tr>"; }).join("") +
      "</tbody></table>" + saveBtn("Save inventory") + "</div>";
    document.getElementById("save-btn").addEventListener("click", function () {
      S.inventory.lowThreshold = numVal("inv-th");
      view.querySelectorAll("[data-stock]").forEach(function (el) { products()[Number(el.getAttribute("data-stock"))].stock = Number(el.value) || 0; });
      save("Inventory updated"); RENDER.inventory();
    });
  };
  RENDER.coupons = function () {
    crud({
      key: "coupons", singular: "Coupon", title: "Coupons & Discounts",
      headers: ["Code", "Discount", "Min order", "Expiry", "Active"],
      cols: [function (c) { return "<strong>" + esc(c.code) + "</strong>"; }, function (c) { return c.type === "percent" ? c.value + "% off" : fmt(c.value) + " off"; }, function (c) { return Number(c.minOrder) ? fmt(c.minOrder) : "—"; }, function (c) { return esc(c.expiry || "No expiry"); }, function (c) { return c.active !== false ? '<span class="badge badge--ok">Active</span>' : '<span class="badge badge--err">Off</span>'; }],
      fields: [
        { k: "code", label: "Coupon code", t: "text" },
        { k: "type", label: "Type", t: "select", options: [["percent", "Percent %"], ["fixed", "Fixed PKR"]] },
        { k: "value", label: "Value (% or PKR)", t: "number" },
        { k: "minOrder", label: "Minimum order (PKR, 0 = none)", t: "number", def: 0 },
        { k: "expiry", label: "Expiry date (optional)", t: "date" },
        { k: "active", label: "Active", t: "check", def: true }
      ],
      hint: "Coupons are genuinely applied at checkout on this device: customers enter the code on checkout.html and the discount reduces the total.",
      validate: function (o) { if (!o.code) { alert("Code is required."); return false; } o.code = o.code.toUpperCase(); return true; }
    });
  };

  /* ================= Content views ================= */
  RENDER.branding = function () {
    var b = S.branding, h = S.hero, g = S.general;
    view.innerHTML = '<div class="card"><h3>Logo & Branding</h3><div class="form-grid">' +
      field("Logo text", inp("br-logo", b.logoText || g.storeName)) +
      field("Logo sub-text", inp("br-sub", b.logoSub || g.tagline)) +
      field("Logo image URL (optional — replaces the logo mark)", inp("br-img", b.logoImage), true) +
      "</div>" + saveBtn() + '<p class="hint">Applied to the header and footer logo on every page.</p></div>' +
      '<div class="card"><h3>Main Hero Banner (Home)</h3><div class="form-grid">' +
      field("Hero title", inp("h-title", h.title), true) +
      field("Hero subtitle / lede", ta("h-sub", h.subtitle), true) +
      field("Hero image URL", inp("h-img", h.image), true) +
      field("CTA 1 text", inp("h-c1t", h.cta1Text)) + field("CTA 1 link", inp("h-c1l", h.cta1Link)) +
      field("CTA 2 text", inp("h-c2t", h.cta2Text)) + field("CTA 2 link", inp("h-c2l", h.cta2Link)) +
      "</div>" + '<div class="form-actions"><button type="button" class="btn btn--terra" id="save-hero">Save banner</button></div>' +
      '<p class="hint">Leave a field empty to keep the built-in original. Changes apply live on index.html.</p></div>' +
      '<div class="card"><h3>Demo / Announcement Ribbon Text</h3><div class="form-grid">' +
      field("Ribbon text (plain text, shown at the very top of every page)", inp("rb-text", S.ribbon), true) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="save-ribbon">Save ribbon</button></div>' +
      '<p class="hint">If the Announcement Bar (Content → Announcement Bar) is enabled, it takes precedence over this ribbon text.</p></div>';
    document.getElementById("save-btn").addEventListener("click", function () {
      S.branding.logoText = val("br-logo"); S.branding.logoSub = val("br-sub"); S.branding.logoImage = val("br-img");
      S.general.storeName = val("br-logo") || S.general.storeName; save("Branding updated");
    });
    document.getElementById("save-hero").addEventListener("click", function () {
      S.hero = { title: val("h-title"), subtitle: val("h-sub"), image: val("h-img"), cta1Text: val("h-c1t"), cta1Link: val("h-c1l"), cta2Text: val("h-c2t"), cta2Link: val("h-c2l") };
      save("Hero banner updated");
    });
    document.getElementById("save-ribbon").addEventListener("click", function () { S.ribbon = val("rb-text"); save("Ribbon text updated"); });
  };

  var PAGE_LIST = ["index.html", "shop.html", "product.html", "build.html", "cart.html", "checkout.html", "occasions.html", "corporate.html", "about.html", "contact.html"];
  RENDER.pages = function () {
    view.innerHTML = '<div class="card"><h3>Pages — SEO title & meta description</h3><p class="hint">Stored per page and applied at runtime by js/store.js when a visitor opens that page. All 10 pages stay visible in this demo; page visibility is controlled by your hosting/navigation in a live build — this panel manages their SEO text.</p>' +
      PAGE_LIST.map(function (p, i) {
        var pg = (S.pages || {})[p] || {};
        return '<div class="card" style="background:var(--cream)"><h3 style="font-size:1rem">' + p + '</h3><div class="form-grid">' +
          field("SEO title", inp("pg-t-" + i, pg.title)) + field("Meta description", inp("pg-d-" + i, pg.description)) + "</div></div>";
      }).join("") + saveBtn("Save all page SEO") + "</div>";
    document.getElementById("save-btn").addEventListener("click", function () {
      PAGE_LIST.forEach(function (p, i) { S.pages[p] = { title: val("pg-t-" + i), description: val("pg-d-" + i) }; });
      save("Page SEO updated");
    });
  };

  RENDER.faqs = function () {
    crud({
      key: "faqs", singular: "FAQ", title: "FAQs",
      headers: ["Question", "Visible"],
      cols: [function (f) { return "<strong>" + esc(f.q) + "</strong><br><small>" + esc(f.a) + "</small>"; }, function (f) { return f.visible !== false ? '<span class="badge badge--ok">Visible</span>' : '<span class="badge badge--err">Hidden</span>'; }],
      fields: [{ k: "q", label: "Question", t: "text", full: true }, { k: "a", label: "Answer", t: "textarea", full: true }, { k: "visible", label: "Visible on storefront", t: "check", def: true }],
      hint: "Visible FAQs are injected into the FAQ sections on index.html and contact.html, and the FAQPage JSON-LD schema is regenerated from this list at runtime.",
      validate: function (o) { if (!o.q || !o.a) { alert("Question and answer are required."); return false; } return true; }
    });
  };
  RENDER.testimonials = function () {
    crud({
      key: "testimonials", singular: "Testimonial", title: "Testimonials (separate from product reviews)",
      headers: ["Name", "Role", "Rating", "Text"],
      cols: [function (t) { return "<strong>" + esc(t.name) + "</strong>"; }, function (t) { return esc(t.role || ""); }, function (t) { return String(t.rating || 5) + " / 5"; }, function (t) { return esc(t.text); }],
      fields: [{ k: "name", label: "Name", t: "text" }, { k: "role", label: "Role / context", t: "text" }, { k: "rating", label: "Rating (1–5)", t: "number", def: 5 }, { k: "text", label: "Testimonial text", t: "textarea", full: true }],
      hint: "Testimonials are injected into the home page guest-book section, alongside (but separate from) product reviews.",
      validate: function (o) { if (!o.name || !o.text) { alert("Name and text are required."); return false; } return true; }
    });
  };
  RENDER.posts = function () {
    crud({
      key: "posts", singular: "Post", title: "Blog / Journal Posts",
      headers: ["Image", "Title", "Date", "Published"],
      cols: [function (p) { return '<img class="thumb" src="../' + esc(p.img || "") + '" alt="">'; }, function (p) { return "<strong>" + esc(p.title) + "</strong><br><small>" + esc(p.excerpt) + "</small>"; }, function (p) { return esc(p.date || ""); }, function (p) { return p.published !== false ? '<span class="badge badge--ok">Published</span>' : '<span class="badge badge--err">Draft</span>'; }],
      fields: [{ k: "title", label: "Title", t: "text", full: true }, { k: "slug", label: "URL slug (auto from title if empty)", t: "text" }, { k: "excerpt", label: "Excerpt / meta description", t: "textarea", full: true }, { k: "body", label: "Full article body — HTML allowed (leave empty to use the built-in original article for this slug)", t: "textarea", cls: "code", full: true }, { k: "img", label: "Image URL", t: "text" }, { k: "date", label: "Date", t: "date" }, { k: "published", label: "Published", t: "check", def: true }],
      hint: "Published posts appear on the home Journal section, on journal.html, and as full articles at post.html?slug=… with Article schema. The 8 seeded articles are original, complete articles (bodies built in; edit the body field to override).",
      validate: function (o) { if (!o.title) { alert("Title is required."); return false; } if (!o.slug) o.slug = window.GBStore.slugify(o.title); o.slug = window.GBStore.slugify(o.slug); return true; }
    });
  };
  RENDER.media = function () {
    var known = ["images/hero.jpg", "images/atelier.jpg", "images/builder.jpg"].concat(IMG_OPTS.map(function (i) { return "images/products/" + i + ".jpg"; }));
    var extra = S.mediaUrls || [];
    var all = known.concat(extra.filter(function (u) { return known.indexOf(u) === -1; }));
    view.innerHTML = '<div class="card"><h3>Media Library</h3><p class="hint">Click any image to copy its URL — paste it into a product, banner or post. URLs are relative to the store root.</p>' +
      '<div class="form-grid">' + field("Add an image URL", inp("md-url", ""), true) + '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="md-add">Add URL</button></div></div>' +
      '<div class="card"><div class="media-grid">' + all.map(function (u) { return '<button type="button" class="media-item" data-copy="' + esc(u) + '"><img src="../' + esc(u) + '" alt="" loading="lazy" onerror="this.style.opacity=.3"><span>' + esc(u) + "</span></button>"; }).join("") + "</div></div>";
    document.getElementById("md-add").addEventListener("click", function () {
      var u = val("md-url"); if (!u) return;
      S.mediaUrls.unshift(u); save("Media URL added"); RENDER.media();
    });
    view.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var u = b.getAttribute("data-copy");
        if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast("Copied: " + u); }, function () { prompt("Copy this URL:", u); });
        else prompt("Copy this URL:", u);
      });
    });
  };
  RENDER.announcement = function () {
    var a = S.announcement;
    view.innerHTML = '<div class="card"><h3>Announcement Bar</h3><div class="form-grid">' +
      chk("an-on", a.enabled, "Announcement bar enabled (replaces the top ribbon)") +
      field("Text", inp("an-text", a.text), true) +
      field("Link (optional)", inp("an-link", a.link), true) +
      field("Background colour (theme colours recommended)", inp("an-bg", a.bg || "#1E3F32")) +
      field("Text colour", inp("an-color", a.color || "#FAF7F2")) +
      "</div>" + saveBtn() + '<p class="hint">Theme colours: Emerald #1E3F32 · Terracotta #D96B52 · Charcoal #2C2523 · Cream #FAF7F2.</p></div>';
    document.getElementById("save-btn").addEventListener("click", function () {
      S.announcement = { enabled: chkVal("an-on"), text: val("an-text"), link: val("an-link"), bg: val("an-bg"), color: val("an-color") };
      save("Announcement bar updated");
    });
  };
  RENDER.campaign = function () {
    var c = S.campaign;
    view.innerHTML = '<div class="card"><h3>Popup / Campaign Manager</h3><p class="hint">A general promotional popup for the store — separate from the MTS Promo Hook. Shows on every storefront page when enabled.</p><div class="form-grid">' +
      chk("cp-on", c.enabled, "Campaign popup enabled") +
      chk("cp-once", c.oncePerSession !== false, "Show once per session only") +
      field("Heading", inp("cp-h", c.heading), true) +
      field("Text", ta("cp-t", c.text), true) +
      field("Image URL", inp("cp-img", c.img), true) +
      field("CTA text", inp("cp-ct", c.ctaText)) + field("CTA link", inp("cp-cl", c.ctaLink)) +
      field("Delay before showing (seconds)", num("cp-delay", c.delay || 8)) +
      "</div>" + saveBtn() + "</div>";
    document.getElementById("save-btn").addEventListener("click", function () {
      S.campaign = { enabled: chkVal("cp-on"), oncePerSession: chkVal("cp-once"), heading: val("cp-h"), text: val("cp-t"), img: val("cp-img"), ctaText: val("cp-ct"), ctaLink: val("cp-cl"), delay: numVal("cp-delay") || 8 };
      save("Campaign popup updated");
    });
  };

  /* ================= Legal Pages CRUD ================= */
  RENDER.legal = function () {
    var list = S.legalPages || [];
    var editSlug = editing.legal;
    var page = editSlug ? list.find(function (p) { return p.slug === editSlug; }) : null;
    var isNew = editing.legal === "__new";
    if (isNew) page = { slug: "", title: "", heading: "", seoTitle: "", seoDescription: "", body: "", status: "draft", updated: "", core: false };
    var rows = list.map(function (p) {
      return "<tr><td><strong>" + esc(p.title) + "</strong><br><small>/" + esc(p.slug) + ".html</small></td><td>" + (p.status === "published" ? '<span class="badge badge--ok">Published</span>' : '<span class="badge badge--warn">Draft</span>') + (p.core ? ' <span class="badge">Core</span>' : "") + "</td><td>" + esc(p.updated || "—") + '</td><td><div class="row-btns"><a class="mini-btn" href="../' + esc(p.slug) + '.html" target="_blank" rel="noopener">View</a><button type="button" class="mini-btn" data-ledit="' + esc(p.slug) + '">Edit</button><button type="button" class="mini-btn" data-ldup="' + esc(p.slug) + '">Duplicate</button><button type="button" class="mini-btn danger" data-ldel="' + esc(p.slug) + '">Delete</button></div></td></tr>';
    }).join("");
    view.innerHTML =
      '<div class="card"><h3>Legal Pages (' + list.length + ')</h3><p class="hint">These pages are real storefront pages (privacy-policy.html, terms.html, …) linked from the footer of every page and listed in sitemap.xml. Edits saved here are applied to the live page on this device by js/legal.js; the seeded default text stays baked into each page as fallback. Published pages appear in the footer Legal column.</p>' +
      '<div class="form-actions" style="margin:0 0 1rem"><button type="button" class="btn btn--terra btn--sm" id="legal-new">+ Add new legal page</button></div>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Page</th><th>Status</th><th>Last updated</th><th>Actions</th></tr></thead><tbody>' + rows + "</tbody></table></div></div>" +
      (page ? '<div class="card"><h3>' + (isNew ? "New legal page" : "Edit — " + esc(page.title)) + '</h3><div class="form-grid">' +
        field("Page title", inp("lg-title", page.title)) +
        field("Slug (file name, no .html)", inp("lg-slug", page.slug, "text", isNew ? "" : " readonly")) +
        field("Page heading (H1)", inp("lg-heading", page.heading), true) +
        field("SEO title", inp("lg-seot", page.seoTitle), true) +
        field("SEO meta description", inp("lg-seod", page.seoDescription), true) +
        field("Status", sel("lg-status", page.status, [["published", "Published"], ["draft", "Draft"]])) +
        field("Last updated (auto-stamped on save)", inp("lg-updated", page.updated, "text", " readonly")) +
        field("Body content — HTML allowed. Placeholders: {{legalName}} {{email}} {{phone}} {{address}} {{contactPerson}}", ta("lg-body", page.body, "code"), true) +
        '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="lg-save">' + (isNew ? "Create page" : "Save page") + '</button><button type="button" class="btn btn--ghost" id="lg-preview">Live preview</button><button type="button" class="btn btn--ghost" id="lg-cancel">Close editor</button></div>' +
        '<div id="lg-preview-box" style="margin-top:1rem"></div>' +
        (isNew ? '<p class="hint">Note (honest demo limit): a brand-new slug is fully stored and editable here, and appears in the footer Legal links — but a static host cannot create a new .html file from the browser. On GitHub Pages the new page resolves once a matching file is published; the 8 core pages below are real files.</p>' : "") +
        "</div>" : "");
    document.getElementById("legal-new").addEventListener("click", function () { editing.legal = "__new"; RENDER.legal(); });
    view.querySelectorAll("[data-ledit]").forEach(function (b) { b.addEventListener("click", function () { editing.legal = b.getAttribute("data-ledit"); RENDER.legal(); }); });
    view.querySelectorAll("[data-ldup]").forEach(function (b) {
      b.addEventListener("click", function () {
        var src = list.find(function (p) { return p.slug === b.getAttribute("data-ldup"); });
        var copy = JSON.parse(JSON.stringify(src)); copy.slug = src.slug + "-copy"; copy.title = src.title + " (Copy)"; copy.core = false; copy.status = "draft"; copy.updated = new Date().toISOString().slice(0, 10);
        list.push(copy); save("Legal page duplicated"); RENDER.legal();
      });
    });
    view.querySelectorAll("[data-ldel]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = list.find(function (x) { return x.slug === b.getAttribute("data-ldel"); });
        if (p && p.core) {
          if (!confirm("This is a CORE legal page. Deleting removes it completely; setting it to Draft is usually safer. Delete anyway?")) return;
        } else if (!confirm("Delete this legal page?")) return;
        S.legalPages = list.filter(function (x) { return x.slug !== p.slug; });
        save("Legal page deleted"); RENDER.legal();
      });
    });
    if (page) {
      document.getElementById("lg-cancel").addEventListener("click", function () { editing = {}; RENDER.legal(); });
      document.getElementById("lg-preview").addEventListener("click", function () {
        document.getElementById("lg-preview-box").innerHTML = '<div class="preview-box"><h1 style="font-family:var(--font-display)">' + esc(val("lg-heading") || val("lg-title")) + '</h1><div class="legal-body">' + val("lg-body") + "</div></div>";
      });
      document.getElementById("lg-save").addEventListener("click", function () {
        var slug = window.GBStore.slugify(val("lg-slug"));
        if (!slug || !val("lg-title")) { alert("Title and slug are required."); return; }
        var stamp = new Date().toISOString().slice(0, 10);
        if (isNew) {
          if (list.some(function (p) { return p.slug === slug; })) { alert("A page with that slug already exists."); return; }
          list.push({ slug: slug, title: val("lg-title"), heading: val("lg-heading"), seoTitle: val("lg-seot"), seoDescription: val("lg-seod"), status: val("lg-status"), body: val("lg-body"), updated: stamp, core: false });
        } else {
          page.title = val("lg-title"); page.heading = val("lg-heading"); page.seoTitle = val("lg-seot"); page.seoDescription = val("lg-seod"); page.status = val("lg-status"); page.body = val("lg-body"); page.updated = stamp;
        }
        editing = {}; save("Legal page saved (" + slug + ", v. " + stamp + ")"); RENDER.legal();
      });
    }
  };

  /* ================= Sales Tools ================= */
  RENDER["checkout-mode"] = function () {
    var c = S.checkout;
    view.innerHTML = '<div class="card"><h3>Checkout / Sales Mode — the key setting</h3><p class="hint">One global mode decides what every Buy / Add-to-Cart button in the store does.</p><div class="form-grid">' +
      field("Global buy mode", sel("cm-mode", c.mode, [["payment", "Payment — normal cart → checkout → payment gateway (placeholder)"], ["buynow", "Buy Now — straight to checkout with that item"], ["whatsapp", "WhatsApp — redirect to wa.me with product title, price & page link"]])) +
      field("Store WhatsApp number (wa.me, with country code)", inp("cm-wa", c.whatsappNumber)) +
      field("Button label — Payment mode", inp("cm-lp", c.labels.payment)) +
      field("Button label — Buy Now mode", inp("cm-lb", c.labels.buynow)) +
      field("Button label — WhatsApp mode", inp("cm-lw", c.labels.whatsapp)) +
      "</div>" + saveBtn() + "</div>" +
      '<div class="card"><h3>Shipping Settings</h3><div class="form-grid">' +
      field("Flat delivery fee (PKR)", num("sh-fee", S.shipping.fee)) +
      field("Free delivery over (PKR)", num("sh-over", S.shipping.freeOver)) +
      field("Estimated delivery time (shown at checkout)", inp("sh-days", S.shipping.days), true) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="save-ship">Save shipping</button></div>' +
      '<p class="hint">Checkout and cart totals use these values instead of the built-in defaults (fee PKR 350 / free over PKR 10,000).</p></div>' +
      '<div class="card"><h3>Payment Settings</h3><div class="form-grid">' +
      chk("pay-cod", S.payments.cod !== false, "Cash on Delivery enabled") +
      chk("pay-bank", S.payments.bank !== false, "Bank Transfer enabled") +
      chk("pay-card", S.payments.card !== false, "Card / Payment Gateway (placeholder) enabled") +
      field("Bank transfer label", inp("pay-bl", S.payments.bankLabel)) +
      field("Card gateway label", inp("pay-cl", S.payments.cardLabel)) +
      field("Bank transfer instructions (shown at checkout)", ta("pay-bi", S.payments.bankInstructions), true) +
      field("Card gateway note (shown at checkout)", ta("pay-ci", S.payments.cardInstructions), true) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="save-pay">Save payment settings</button></div></div>';
    document.getElementById("save-btn").addEventListener("click", function () {
      S.checkout = { mode: val("cm-mode"), whatsappNumber: val("cm-wa").replace(/\D/g, ""), labels: { payment: val("cm-lp"), buynow: val("cm-lb"), whatsapp: val("cm-lw") } };
      S.general.whatsapp = S.checkout.whatsappNumber; save("Checkout mode → " + S.checkout.mode);
    });
    document.getElementById("save-ship").addEventListener("click", function () {
      S.shipping = { fee: numVal("sh-fee"), freeOver: numVal("sh-over"), days: val("sh-days") }; save("Shipping settings updated");
    });
    document.getElementById("save-pay").addEventListener("click", function () {
      S.payments = { cod: chkVal("pay-cod"), bank: chkVal("pay-bank"), card: chkVal("pay-card"), bankLabel: val("pay-bl"), cardLabel: val("pay-cl"), bankInstructions: val("pay-bi"), cardInstructions: val("pay-ci") };
      save("Payment settings updated");
    });
  };
  RENDER.reviews = function () {
    crud({
      key: "reviews", singular: "Review", title: "Product Reviews",
      headers: ["Name", "Rating", "Product", "Approved", "Text"],
      cols: [function (r) { return "<strong>" + esc(r.name) + "</strong>"; }, function (r) { return String(r.rating) + " / 5"; }, function (r) { return esc(r.product || ""); }, function (r) { return r.approved !== false ? '<span class="badge badge--ok">Approved</span>' : '<span class="badge badge--warn">Pending</span>'; }, function (r) { return esc(r.text); }],
      fields: [{ k: "name", label: "Reviewer name", t: "text" }, { k: "rating", label: "Rating (1–5)", t: "number", def: 5 }, { k: "product", label: "Product name", t: "text" }, { k: "text", label: "Review text", t: "textarea", full: true }, { k: "approved", label: "Approved (shown in store)", t: "check", def: true }],
      hint: "Approved reviews are injected into the home guest-book and a reviews section is added to product pages.",
      validate: function (o) { if (!o.name || !o.text) { alert("Name and text are required."); return false; } return true; }
    });
  };
  RENDER["social-proof"] = function () {
    var n = S.notifications;
    view.innerHTML = '<div class="card"><h3>Purchase Notifications (Social Proof)</h3><p class="hint">Popup position: bottom-LEFT on desktop by default — the WhatsApp button stays bottom-right, so they never collide. Real purchases recorded at checkout appear to later visitors; demo (seeded) and real entries use the identical card design, exactly as customers see them.</p><div class="form-grid">' +
      chk("np-on", n.enabled, "Notifications enabled") +
      field("Mode", sel("np-mode", n.mode, [["fake", "Demo entries only"], ["real", "Real orders only"], ["both", "Both — real first, then demo"]])) +
      field("Position", sel("np-pos", n.position, [["bottom-left", "Bottom-left"], ["bottom-right", "Bottom-right"]])) +
      field("Interval between popups (seconds)", num("np-int", n.interval)) +
      field("Display duration (seconds)", num("np-dur", n.duration)) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="np-save">Save notification settings</button></div></div>' +
      '<div class="card"><h3>Real Orders Log (' + orders.length + ')</h3>' + ordersTable(orders.slice(0, 8), false) + '<p class="hint">Recorded automatically at checkout. Manage full order details under Store → Orders.</p></div>';
    document.getElementById("np-save").addEventListener("click", function () {
      S.notifications.enabled = chkVal("np-on"); S.notifications.mode = val("np-mode"); S.notifications.position = val("np-pos");
      S.notifications.interval = numVal("np-int") || 14; S.notifications.duration = numVal("np-dur") || 6;
      save("Notification settings updated");
    });
    /* Fake entries CRUD below the settings card */
    var holder = document.createElement("div"); view.appendChild(holder);
    var list = S.notifications.fake;
    holder.innerHTML = '<div class="card"><h3>Demo Purchase Entries (' + list.length + ')</h3><div class="form-grid">' +
      field("Buyer first name", inp("fk-name", "")) + field("City", inp("fk-city", "")) +
      field("Product", sel("fk-prod", "", products().map(function (p) { return [p.name, p.name]; }))) +
      field("Minutes ago", num("fk-ago", 15)) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="fk-add">Add entry</button></div>' +
      '<table class="tbl" style="margin-top:1rem"><thead><tr><th>Buyer</th><th>City</th><th>Product</th><th>When</th><th>Actions</th></tr></thead><tbody>' +
      list.map(function (f, i) { return "<tr><td>" + esc(f.name) + "</td><td>" + esc(f.city) + "</td><td>" + esc(f.product) + "</td><td>" + Number(f.ago) + ' min ago</td><td><button type="button" class="mini-btn danger" data-fkdel="' + i + '">Delete</button></td></tr>'; }).join("") + "</tbody></table></div>";
    document.getElementById("fk-add").addEventListener("click", function () {
      if (!val("fk-name")) { alert("Buyer name is required."); return; }
      list.push({ name: val("fk-name"), city: val("fk-city"), product: val("fk-prod"), ago: numVal("fk-ago") || 15 });
      save("Demo purchase entry added"); RENDER["social-proof"]();
    });
    holder.querySelectorAll("[data-fkdel]").forEach(function (b) {
      b.addEventListener("click", function () { list.splice(Number(b.getAttribute("data-fkdel")), 1); save("Demo purchase entry deleted"); RENDER["social-proof"](); });
    });
  };
  RENDER.promo = function () {
    var p = S.promo;
    view.innerHTML = '<div class="card"><h3>MTS Promo Hook</h3><p class="hint">The animated swinging rope + gift charm at the top corner of every storefront page. Clicking it opens the “Want a website like this?” popup — the store\u2019s built-in promotion for Multi-Talented Services (MTS) / BalanceBit.</p><div class="form-grid">' +
      chk("pr-on", p.enabled, "Promo hook enabled") +
      field("Corner", sel("pr-pos", p.position, [["right", "Top-right"], ["left", "Top-left"]])) +
      field("Hook label text", inp("pr-label", p.label), true) +
      field("Popup heading", inp("pr-h", p.heading), true) +
      field("Popup text", ta("pr-t", p.text), true) +
      field("MTS WhatsApp number", inp("pr-wa", p.whatsapp)) +
      field("Builder link", inp("pr-link", p.link)) +
      "</div>" + saveBtn() + "</div>";
    document.getElementById("save-btn").addEventListener("click", function () {
      S.promo = { enabled: chkVal("pr-on"), position: val("pr-pos"), label: val("pr-label"), heading: val("pr-h"), text: val("pr-t"), whatsapp: val("pr-wa").replace(/\D/g, ""), link: val("pr-link") };
      save("Promo hook updated");
    });
  };

  /* ================= SEO & AI Search ================= */
  RENDER.seo = function () {
    var s = S.seo;
    view.innerHTML = '<div class="card"><h3>Global SEO</h3><div class="form-grid">' +
      field("Site title suffix", inp("seo-suffix", s.suffix)) +
      field("Global meta description (fallback)", inp("seo-desc", s.description), true) +
      field("Keywords", inp("seo-kw", s.keywords), true) +
      field("Default OG image URL", inp("seo-og", s.ogImage)) +
      field("Canonical base URL", inp("seo-can", s.canonicalBase)) +
      field("Google Search Console verification code (applied as meta tag on save)", inp("seo-ver", s.verification)) +
      field("Social profiles — sameAs (one URL per line: Facebook, Instagram, LinkedIn…)", ta("seo-sameas", s.sameAs || ""), true) +
      "</div>" + saveBtn() + '<p class="hint">Every page already ships with full meta, Open Graph + Twitter cards, geo tags (PK-PB / Lahore), canonical URLs and JSON-LD (Organization, WebSite + SearchAction, Store, Product/ItemList, FAQPage, BreadcrumbList, AggregateRating). AI search: robots.txt explicitly allows GPTBot, ClaudeBot, PerplexityBot and Google-Extended, and llms.txt / llms-full.txt describe the store for AI engines (GEO / AIEO).</p></div>' +
      '<div class="card"><h3>AdSense — Publisher & Head Code</h3><div class="form-grid">' +
      field("AdSense Publisher ID (pub-XXXXXXXXXXXXXXXX)", inp("seo-pub", s.adsensePub || "")) +
      chk("seo-showads", s.showAds, "Show ads ON (when head code is set)") +
      field("AdSense / Head Code — pasted code is injected into <head> of content pages only (never admin, cart or checkout)", ta("seo-head", s.headCode || "", "code"), true) +
      '</div><p class="hint"><strong>Placement advice:</strong> run ads on the Journal, article pages and content pages only. <strong>Never</strong> place ads on checkout, cart or the product buy area — it costs far more in lost sales than it earns. Your ads.txt line (copy-paste into ads.txt at the site root after approval — a static file cannot rewrite itself):</p>' +
      '<div class="field"><textarea id="adstxt-box" readonly class="code" style="min-height:60px">google.com, ' + esc(s.adsensePub || "pub-XXXXXXXXXXXXXXXX") + ', DIRECT, f08c47fec0942fa0</textarea></div>' +
      '<div class="form-actions"><button type="button" class="btn btn--ghost btn--sm" id="adstxt-copy">Copy ads.txt line</button></div></div>' +
      '<div class="card"><h3>AdSense Readiness Checklist</h3><p class="hint">Auto-checked against this site. Google alone decides approval — this panel makes sure every requirement a website controls is met.</p><ul class="health" id="adsense-list"><li>Running checks…</li></ul></div>' +
      '<div class="card"><h3>Site Health / SEO Checklist</h3><p class="hint">Live checks run against the actual files next to this panel.</p><ul class="health" id="health-list"><li>Running checks…</li></ul></div>';
    document.getElementById("save-btn").addEventListener("click", function () {
      S.seo = { suffix: val("seo-suffix"), description: val("seo-desc"), keywords: val("seo-kw"), ogImage: val("seo-og"), canonicalBase: val("seo-can"), verification: val("seo-ver"), sameAs: val("seo-sameas"), adsensePub: val("seo-pub"), headCode: val("seo-head"), showAds: chkVal("seo-showads") };
      var ab = document.getElementById("adstxt-box"); if (ab) ab.value = "google.com, " + (S.seo.adsensePub || "pub-XXXXXXXXXXXXXXXX") + ", DIRECT, f08c47fec0942fa0";
      save("SEO settings updated");
    });
    var checks = [
      ["Title tag on home page", "../index.html", function (t) { return /<title>[^<]{10,}<\/title>/.test(t); }],
      ["Meta description on home page", "../index.html", function (t) { return /name="description"/.test(t); }],
      ["Open Graph tags", "../index.html", function (t) { return /property="og:title"/.test(t) && /property="og:image"/.test(t); }],
      ["JSON-LD structured data", "../index.html", function (t) { return /application\/ld\+json/.test(t); }],
      ["Geo tags (PK-PB / Lahore)", "../index.html", function (t) { return /geo\.region/.test(t); }],
      ["sitemap.xml present with legal pages", "../sitemap.xml", function (t) { return /privacy-policy\.html/.test(t) && /terms\.html/.test(t); }],
      ["robots.txt allows AI crawlers + sitemap", "../robots.txt", function (t) { return /GPTBot/.test(t) && /Sitemap:/.test(t); }],
      ["llms.txt present (AIEO)", "../llms.txt", function (t) { return t.length > 200; }],
      ["Admin excluded from indexing", null, function () { return !!document.querySelector('meta[name="robots"][content*="noindex"]'); }],
      ["Slug-based product URLs (no numeric IDs)", "../js/app.js", function (t) { return /product\.html\?slug=/.test(t); }],
      ["Product JSON-LD schema generator", "../js/store.js", function (t) { return /gb-product-schema/.test(t) && /AggregateRating/.test(t); }],
      ["Sitemap includes products & categories", "../sitemap.xml", function (t) { return /product\.html\?slug=/.test(t) && /shop\.html\?cat=/.test(t); }],
      ["Custom 404 page", "../404.html", function (t) { return /404/.test(t); }],
      ["Google verification meta", null, function () { return S.seo.verification ? "set in Admin — applied to storefront pages at runtime" : false; }, "not set yet — add the code from Search Console above"]
    ];
    var acopy = document.getElementById("adstxt-copy");
    if (acopy) acopy.addEventListener("click", function () { var b = document.getElementById("adstxt-box"); b.select(); if (navigator.clipboard) navigator.clipboard.writeText(b.value); toast("ads.txt line copied"); });
    /* --- AdSense readiness --- */
    var aul = document.getElementById("adsense-list");
    function ali(ok, label, note) { var li = document.createElement("li"); li.innerHTML = '<span class="badge ' + (ok ? "badge--ok" : "badge--err") + '">' + (ok ? "PASS" : "CHECK") + "</span> " + esc(label) + (note ? ' <small>— ' + esc(note) + "</small>" : ""); aul.appendChild(li); }
    aul.innerHTML = "";
    fetch("../js/legal-data.js").then(function (r) { return r.text(); }).then(function (tx) { ali(/DART cookie/.test(tx) && /adssettings\.google\.com/.test(tx), "Privacy Policy includes AdSense disclosure (DART cookie, personalised ads, opt-out)"); }).catch(function () { ali(false, "Privacy AdSense disclosure", "could not fetch"); });
    var publishedLegal = (S.legalPages || []).filter(function (x) { return x.status === "published"; }).length;
    ali(publishedLegal >= 8, "All legal pages published (privacy, terms, refund, shipping, payment, cookies, disclaimer, accessibility)", publishedLegal + " published");
    var pubPosts = (S.posts || []).filter(function (x) { return x.published !== false; }).length;
    ali(pubPosts >= 8, "Journal content volume — at least 8 published original articles", pubPosts + " published");
    fetch("../ads.txt").then(function (r) { return r.text(); }).then(function (tx) { ali(/google\.com, pub-/.test(tx), "ads.txt present at site root"); }).catch(function () { ali(false, "ads.txt present"); });
    fetch("../about.html").then(function (r) { return r.text(); }).then(function (tx) { var words = tx.replace(/<[^>]+>/g, " ").split(/\s+/).length; ali(words > 250, "About page has substantial original text", words + " words"); }).catch(function () { ali(false, "About page text"); });
    fetch("../contact.html").then(function (r) { return r.text(); }).then(function (tx) { ali(/<form/.test(tx), "Contact page has a working form + contact details"); }).catch(function () { ali(false, "Contact form"); });
    fetch("../index.html").then(function (r) { return r.text(); }).then(function (tx) {
      var hrefs = (tx.match(/href="[^"#]+\.html"/g) || []).map(function (h) { return h.slice(6, -1); });
      var uniq = hrefs.filter(function (v, i) { return hrefs.indexOf(v) === i && v.indexOf("http") !== 0; });
      return Promise.all(uniq.map(function (h) { return fetch("../" + h).then(function (r) { return r.ok ? null : h; }).catch(function () { return h; }); }));
    }).then(function (bad) { var broken = bad.filter(Boolean); ali(broken.length === 0, "No broken internal links from home page", broken.length ? "broken: " + broken.join(", ") : "all resolve"); }).catch(function () { ali(false, "Internal link audit", "could not run"); });
    var ul = document.getElementById("health-list"); ul.innerHTML = "";
    checks.forEach(function (c) {
      var li = document.createElement("li"); li.innerHTML = '<span class="badge">…</span> ' + esc(c[0]); ul.appendChild(li);
      var done = function (ok, note) { li.innerHTML = '<span class="badge ' + (ok ? "badge--ok" : "badge--err") + '">' + (ok ? "PASS" : "CHECK") + "</span> " + esc(c[0]) + (note ? ' <small>— ' + esc(note) + "</small>" : ""); };
      if (!c[1]) { var r = c[2](); done(!!r, typeof r === "string" ? r : c[3]); return; }
      fetch(c[1]).then(function (r) { return r.text(); }).then(function (t) { done(c[2](t)); }).catch(function () { done(false, "could not fetch — open via a local server"); });
    });
  };

  /* ================= System views ================= */
  RENDER.subscribers = function () {
    var list = S.subscribers || [];
    view.innerHTML = '<div class="card"><h3>Newsletter Subscribers (' + list.length + ')</h3><p class="hint">Emails captured from the storefront newsletter forms on this device land here automatically.</p>' +
      '<div class="form-actions" style="margin:0 0 1rem"><button type="button" class="btn btn--ghost btn--sm" id="sub-csv">Export CSV</button></div>' +
      '<table class="tbl"><thead><tr><th>Email</th><th>Source page</th><th>Date</th><th>Actions</th></tr></thead><tbody>' +
      (list.map(function (x, i) { return "<tr><td>" + esc(x.email) + "</td><td>" + esc(x.source || "") + "</td><td>" + dateStr(x.at) + '</td><td><button type="button" class="mini-btn danger" data-subdel="' + i + '">Delete</button></td></tr>'; }).join("") || '<tr><td colspan="4">No subscribers yet.</td></tr>') + "</tbody></table></div>";
    document.getElementById("sub-csv").addEventListener("click", function () {
      download("subscribers.csv", csv([["email", "source", "date"]].concat(list.map(function (x) { return [x.email, x.source || "", new Date(x.at).toISOString()]; }))), "text/csv");
    });
    view.querySelectorAll("[data-subdel]").forEach(function (b) {
      b.addEventListener("click", function () { list.splice(Number(b.getAttribute("data-subdel")), 1); save("Subscriber deleted"); RENDER.subscribers(); });
    });
  };
  RENDER.users = function () {
    var p = S.profile;
    view.innerHTML = '<div class="card"><h3>Admin Profile & Role (Demo)</h3><div class="form-grid">' +
      field("Admin name", inp("u-name", p.name)) + field("Admin email", inp("u-email", p.email)) +
      field("Role", inp("u-role", p.role, "text", " readonly")) +
      "</div>" + saveBtn("Save profile") + '<p class="hint">Demo user system: a single admin profile stored locally. A live build would add multi-user roles and server authentication.</p></div>' +
      '<div class="card"><h3>Change Demo Password</h3><div class="form-grid">' +
      field("Current password", inp("pw-cur", "", "password")) +
      field("New password", inp("pw-new", "", "password")) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="pw-save">Change password</button></div>' +
      '<p class="hint">Stored locally (demo only — never store real passwords in localStorage in production).</p></div>';
    document.getElementById("save-btn").addEventListener("click", function () {
      S.profile = { name: val("u-name"), email: val("u-email"), role: val("u-role") }; save("Admin profile updated");
    });
    document.getElementById("pw-save").addEventListener("click", function () {
      if (val("pw-cur") !== S.password) { alert("Current password is incorrect."); return; }
      if (val("pw-new").length < 6) { alert("New password must be at least 6 characters."); return; }
      S.password = val("pw-new"); save("Admin password changed"); alert("Password changed. Use it at the next login.");
    });
  };
  RENDER.activity = function () {
    view.innerHTML = '<div class="card"><h3>Activity Log</h3><p class="hint">Admin actions on this device, newest first.</p>' +
      '<div class="form-actions" style="margin:0 0 1rem"><button type="button" class="btn btn--ghost btn--sm" id="act-clear">Clear log</button></div>' +
      '<ul class="log-list">' + ((S.activity || []).map(function (a) { return "<li><strong>" + dateStr(a.at) + "</strong> — " + esc(a.action) + "</li>"; }).join("") || "<li>No activity recorded yet.</li>") + "</ul></div>";
    document.getElementById("act-clear").addEventListener("click", function () { S.activity = []; window.GBStore.save(S); toast("Activity log cleared"); RENDER.activity(); });
  };
  RENDER.backup = function () {
    view.innerHTML = '<div class="card"><h3>Backup & Data</h3><p class="hint">All settings, products, legal pages and content live in one localStorage record (<code>gb_admin_v1</code>); orders live in <code>gb_orders_v1</code>.</p>' +
      '<div class="form-actions" style="margin-top:0">' +
      '<button type="button" class="btn" id="bk-export">Export full backup (JSON)</button>' +
      '<button type="button" class="btn btn--ghost" id="bk-orders">Export Orders CSV</button>' +
      '<button type="button" class="btn btn--ghost" id="bk-customers">Export Customers CSV</button>' +
      '<label class="btn btn--ghost" style="cursor:pointer">Import JSON<input type="file" id="bk-import" accept=".json,application/json" hidden></label>' +
      '<button type="button" class="btn btn--danger" id="bk-reset">Reset to defaults</button></div>' +
      '<p class="hint">Reset removes all admin data from this browser and restores the store exactly as originally built.</p></div>';
    document.getElementById("bk-export").addEventListener("click", function () {
      download("gilded-basket-backup.json", JSON.stringify({ settings: S, orders: orders }, null, 2), "application/json");
    });
    document.getElementById("bk-orders").addEventListener("click", function () {
      download("orders.csv", csv([["id", "date", "customer", "email", "phone", "city", "items", "subtotal", "discount", "delivery", "total", "payment", "status", "demo"]].concat(orders.map(function (o) { return [o.id, new Date(o.at).toISOString(), o.customer || o.name || "", o.email || "", o.phone || "", o.city || "", (o.items || []).map(function (i) { return i.name + " x" + (i.qty || 1); }).join("; "), o.subtotal || "", o.discount || 0, o.delivery || 0, o.total || "", o.payment || "", o.status || "", o.demo ? "demo-seed" : "real"]; }))), "text/csv");
    });
    document.getElementById("bk-customers").addEventListener("click", function () {
      download("customers.csv", csv([["name", "email", "phone", "orders", "total_spent", "last_order"]].concat(customers().map(function (c) { return [c.name, c.email, c.phone, c.orders, c.spent, new Date(c.last).toISOString()]; }))), "text/csv");
    });
    document.getElementById("bk-import").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var data = JSON.parse(r.result);
          var newS = data.settings || data;
          if (!newS || typeof newS !== "object") throw new Error("bad");
          S = window.GBStore.defaults(); Object.keys(newS).forEach(function (k) { S[k] = newS[k]; });
          if (Array.isArray(data.orders)) { orders = data.orders; window.GBStore.saveOrders(orders); }
          save("Backup imported"); alert("Backup imported successfully."); go("dashboard");
        } catch (err) { alert("That file could not be imported. Please choose a backup exported from this panel."); }
      };
      r.readAsText(f);
    });
    document.getElementById("bk-reset").addEventListener("click", function () {
      if (!confirm("Reset ALL admin data on this device to defaults? Products, orders, legal edits and settings will be removed.")) return;
      try { localStorage.removeItem(window.GBStore.KEY); localStorage.removeItem(window.GBStore.ORDERS_KEY); sessionStorage.removeItem("gb_coupon"); } catch (e) {}
      alert("Reset complete. Reloading the panel…"); window.location.reload();
    });
  };
  RENDER.settings = function () {
    var g = S.general, c = S.company;
    view.innerHTML = '<div class="card"><h3>General Store Settings</h3><div class="form-grid">' +
      field("Store name", inp("g-name", g.storeName)) + field("Tagline", inp("g-tag", g.tagline)) +
      field("Store email", inp("g-email", g.email)) + field("Phone", inp("g-phone", g.phone)) +
      field("WhatsApp number (country code, no +)", inp("g-wa", g.whatsapp)) +
      field("Currency", sel("g-cur", g.currency, [["PKR", "PKR — Pakistani Rupee"]])) +
      field("Store address", inp("g-addr", g.address), true) +
      chk("g-closed", g.closed, "Store CLOSED (maintenance mode — visitors see the message below; logged-in admin bypasses)") +
      field("Maintenance / closed message", ta("g-closedmsg", g.closedMessage), true) +
      "</div>" + saveBtn("Save general settings") + "</div>" +
      '<div class="card"><h3>Company & Legal Fields</h3><p class="hint">These feed the placeholders ({{legalName}}, {{email}}, …) inside every legal page.</p><div class="form-grid">' +
      field("Legal / company name", inp("c-legal", c.legalName), true) +
      field("Legal contact email", inp("c-email", c.email)) + field("Legal contact phone", inp("c-phone", c.phone)) +
      field("Registered address", inp("c-addr", c.address), true) +
      field("Grievance / contact person", inp("c-person", c.contactPerson), true) +
      '</div><div class="form-actions"><button type="button" class="btn btn--terra" id="save-company">Save company & legal fields</button></div></div>';
    document.getElementById("save-btn").addEventListener("click", function () {
      S.general = { storeName: val("g-name"), tagline: val("g-tag"), email: val("g-email"), phone: val("g-phone"), whatsapp: val("g-wa").replace(/\D/g, ""), address: val("g-addr"), currency: val("g-cur"), closed: chkVal("g-closed"), closedMessage: val("g-closedmsg") };
      S.checkout.whatsappNumber = S.general.whatsapp || S.checkout.whatsappNumber;
      save("General settings updated");
    });
    document.getElementById("save-company").addEventListener("click", function () {
      S.company = { legalName: val("c-legal"), email: val("c-email"), phone: val("c-phone"), address: val("c-addr"), contactPerson: val("c-person") };
      save("Company & legal fields updated");
    });
  };

  /* ================= Auth & boot ================= */
  var loginScreen = document.getElementById("login-screen");
  var app = document.getElementById("admin-app");
  function showApp() { loginScreen.hidden = true; app.hidden = false; renderNav(); go("dashboard"); }
  var authed = false; try { authed = sessionStorage.getItem("gb_admin_auth") === "1"; } catch (e) {}
  if (authed) showApp();
  document.getElementById("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var pw = document.getElementById("login-pass").value;
    if (pw === S.password) {
      try { sessionStorage.setItem("gb_admin_auth", "1"); } catch (err) {}
      document.getElementById("login-err").hidden = true; showApp();
    } else document.getElementById("login-err").hidden = false;
  });
  document.getElementById("logout-btn").addEventListener("click", function () {
    try { sessionStorage.removeItem("gb_admin_auth"); } catch (e) {}
    window.location.reload();
  });
  document.getElementById("nav-toggle").addEventListener("click", function () { document.querySelector(".sidebar").classList.toggle("open"); });
})();

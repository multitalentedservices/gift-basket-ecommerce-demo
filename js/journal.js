/* ============================================================
   THE GILDED BASKET — Journal listing + article renderer
   journal.html: cards from the shared store posts (Admin CRUD).
   post.html?slug=…: full article — body from Admin post body if
   set, else the original article in js/journal-data.js.
   Injects Article JSON-LD, dynamic meta + canonical per post.
   ============================================================ */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.GBStore) return;
    var s = window.GBStore.load();
    var posts = (s.posts || []).filter(function (p) { return p.published !== false; });
    var base = (s.seo && s.seo.canonicalBase) || (window.location.origin + window.location.pathname.replace(/[^/]*$/, ""));

    var grid = document.getElementById("journal-grid");
    if (grid) {
      grid.innerHTML = posts.map(function (p) {
        return '<article class="gb-post"><a href="post.html?slug=' + esc(p.slug || p.id) + '"><img src="' + esc(p.img || "images/atelier.jpg") + '" alt="' + esc(p.title) + '" loading="lazy"></a><div><time>' + esc(p.date || "") + '</time><h3><a href="post.html?slug=' + esc(p.slug || p.id) + '">' + esc(p.title) + "</a></h3><p>" + esc(p.excerpt) + "</p></div></article>";
      }).join("") || "<p>No articles published yet.</p>";
      return;
    }

    var root = document.getElementById("post-root");
    if (!root) return;
    var slug = new URLSearchParams(window.location.search).get("slug") || "";
    var post = posts.find(function (p) { return (p.slug || p.id) === slug; }) || posts[0];
    if (!post) { root.innerHTML = "<p>Article not found. <a href='journal.html'>Back to the Journal</a></p>"; return; }
    var art = (window.GB_ARTICLES || []).find(function (a) { return a.slug === (post.slug || post.id); });
    var body = post.body && post.body.trim() ? post.body : (art ? art.body : "<p>" + esc(post.excerpt) + "</p>");
    var url = base + "post.html?slug=" + (post.slug || post.id);
    document.title = (post.title + " — The Gilded Basket Journal").slice(0, 70);
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", String(post.excerpt || "").slice(0, 160));
    var can = document.querySelector('link[rel="canonical"]'); if (can) can.setAttribute("href", url);
    var h1 = document.getElementById("post-title"); if (h1) h1.textContent = post.title;
    var meta = document.getElementById("post-meta"); if (meta) meta.textContent = (post.date || "") + " · The Gilded Basket Atelier · Lahore";
    root.innerHTML = (post.img ? '<img class="post-hero" src="' + esc(post.img) + '" alt="' + esc(post.title) + '">' : "") + '<div class="legal-body post-body">' + body + "</div>";
    var schema = { "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt || "", image: [base + (post.img || "images/atelier.jpg")], datePublished: post.date || "", author: { "@type": "Organization", name: "The Gilded Basket", url: base }, publisher: { "@type": "Organization", name: "The Gilded Basket", url: base }, mainEntityOfPage: url };
    var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(schema); document.head.appendChild(sc);
    /* Related reading */
    var rel = document.getElementById("post-related");
    if (rel) {
      rel.innerHTML = posts.filter(function (p) { return p !== post; }).slice(0, 3).map(function (p) {
        return '<article class="gb-post"><a href="post.html?slug=' + esc(p.slug || p.id) + '"><img src="' + esc(p.img || "images/atelier.jpg") + '" alt="' + esc(p.title) + '" loading="lazy"></a><div><time>' + esc(p.date || "") + '</time><h3><a href="post.html?slug=' + esc(p.slug || p.id) + '">' + esc(p.title) + "</a></h3></div></article>";
      }).join("");
    }
  });
})();

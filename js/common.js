// Shared helpers: theme toggle (day / night) and small utilities.
window.CHANNEL_URL = "https://www.youtube.com/@DivinedevotionalChants";
// Social pages. Put a handle (like "yourname") or a full link here. Empty = not shown.
window.SOCIAL = { instagram: "https://www.instagram.com/divinedevotionalchants/", facebook: "https://www.facebook.com/DivineDevotionalChants" };

window.esc = function (text) {
  return String(text == null ? "" : text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
};

(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = saved || (prefersDark ? "night" : "day");
  root.setAttribute("data-theme", theme);

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-btn");
    if (!btn) return;
    function label() {
      var night = root.getAttribute("data-theme") === "night";
      btn.textContent = window.t ? window.t(night ? "theme.day" : "theme.night") : (night ? "☀️ Day" : "🌙 Night");
    }
    label();
    document.addEventListener("langchange", label);
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "night" ? "day" : "night";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      label();
    });
  });
})();


// Growth helpers: Subscribe button in the header, WhatsApp share, and a
// subscribe call-to-action at the end of every mantra page.
(function () {
  var SUB = (window.CHANNEL_URL || "") + "?sub_confirmation=1";
  function tr(k, fb) { return window.t ? window.t(k) : fb; }

  // Phone share sheet: where the browser supports it, the share buttons open the device's own
  // share sheet (WhatsApp, Instagram, Telegram, Messages, copy link and so on). Other browsers
  // keep the WhatsApp link, so the button always works.
  var CAN_SHARE = typeof navigator.share === "function";
  function shareKey() { return CAN_SHARE ? "share.any" : "share.wa"; }
  window.DDC = window.DDC || {};
  window.DDC.canShare = CAN_SHARE;
  window.DDC.bindShare = function (el) {
    if (!CAN_SHARE || el._shareBound) return;
    el._shareBound = true;
    el.classList.remove("btn-wa");
    el.classList.add("btn-gold");
    el.addEventListener("click", function (e) {
      var q = el.href.split("?text=")[1];
      if (!q) return;
      e.preventDefault();
      navigator.share({ text: decodeURIComponent(q) }).catch(function (err) {
        // The visitor closing the sheet is not an error. Anything else falls back to WhatsApp.
        if (!err || err.name !== "AbortError") window.open(el.href, "_blank", "noopener");
      });
    });
  };

  function shareUrl() {
    var h1 = document.querySelector("h1") || document.querySelector("main h2");
    var title;
    var en = h1 && h1.querySelector(".l-en"), hi = h1 && h1.querySelector(".l-hi");
    if (en && hi) {
      // Mantra pages hold both languages in the heading. Join them with a bar so they do not run together.
      title = en.textContent.trim() + " | " + hi.textContent.trim();
    } else {
      title = (h1 ? h1.textContent.trim() : document.title);
    }
    title = title.replace(/\s+/g, " ");
    var link = location.origin + location.pathname;
    return "https://wa.me/?text=" + encodeURIComponent("🙏 " + title + "\n" + link);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var items = []; // [element, key, fallback]

    // 1. Header Subscribe button
    var nav = document.querySelector(".site-header nav");
    if (nav && !nav.querySelector(".nav-sub")) {
      var a = document.createElement("a");
      a.className = "nav-sub"; a.href = SUB; a.target = "_blank"; a.rel = "noopener";
      nav.insertBefore(a, nav.querySelector("#lang-btn") || null);
      items.push([a, "sub.btn", "▶ Subscribe"]);
    }

    // 2. Mantra pages: share + subscribe call-to-action
    var others = document.querySelector("main .chips.others");
    if (document.querySelector("main .card.mantra") && others) {
      var sec = document.createElement("section");
      sec.innerHTML = '<div class="panel"><h2 id="cta-h"></h2><p id="cta-p"></p>' +
        '<a class="btn btn-red" id="cta-sub" target="_blank" rel="noopener"></a>' +
        '<a class="btn btn-wa" id="cta-wa" target="_blank" rel="noopener"></a></div>';
      var anchor = others.closest("section");
      anchor.parentNode.insertBefore(sec, anchor);
      sec.querySelector("#cta-sub").href = SUB;
      sec.querySelector("#cta-wa").href = shareUrl();
      items.push([sec.querySelector("#cta-h"), "cta.h", "Enjoyed this chant? 🙏"]);
      items.push([sec.querySelector("#cta-p"), "cta.p", ""]);
      items.push([sec.querySelector("#cta-sub"), "join.btn", "▶ Subscribe on YouTube"]);
      items.push([sec.querySelector("#cta-wa"), shareKey(), "Share on WhatsApp"]);
      window.DDC.bindShare(sec.querySelector("#cta-wa"));
    }

    // 2b. Mantra list and Vrat & Festivals hub: the same share + subscribe box at the end of the page
    var listWrap = document.getElementById("mantra-list") || document.getElementById("vrat-hub-list");
    if (listWrap && !document.getElementById("cta-wa")) {
      var wrap = document.querySelector("main .wrap");
      var sec2 = document.createElement("section");
      sec2.innerHTML = '<div class="panel"><h2 id="cta-h"></h2><p id="cta-p"></p>' +
        '<a class="btn btn-red" id="cta-sub" target="_blank" rel="noopener"></a>' +
        '<a class="btn btn-wa" id="cta-wa" target="_blank" rel="noopener"></a></div>';
      wrap.appendChild(sec2);
      sec2.querySelector("#cta-sub").href = SUB;
      sec2.querySelector("#cta-wa").href = shareUrl();
      items.push([sec2.querySelector("#cta-h"), "cta2.h", "Found this useful? 🙏"]);
      items.push([sec2.querySelector("#cta-p"), "cta2.p", ""]);
      items.push([sec2.querySelector("#cta-sub"), "join.btn", "▶ Subscribe on YouTube"]);
      items.push([sec2.querySelector("#cta-wa"), shareKey(), "Share on WhatsApp"]);
      window.DDC.bindShare(sec2.querySelector("#cta-wa"));
    }

    // 3. Home page: share next to the Subscribe button
    var joinBtn = document.querySelector(".panel a.btn-red");
    if (joinBtn && !document.getElementById("cta-wa")) {
      joinBtn.href = SUB;
      var w = document.createElement("a");
      w.className = "btn btn-wa"; w.target = "_blank"; w.rel = "noopener"; w.href = shareUrl();
      joinBtn.parentNode.appendChild(w);
      items.push([w, shareKey(), "Share on WhatsApp"]);
      window.DDC.bindShare(w);
    }

    function draw() { items.forEach(function (i) { i[0].textContent = tr(i[1], i[2]); }); }
    draw();
    document.addEventListener("langchange", draw);
  });
})();


// Social icons in the header and on the home page "Follow" panel (shown only for the handles set above).
(function () {
  var IG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  var FB = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.8v8z"/></svg>';
  var YT = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';

  function link(kind, v) {
    v = (v || "").trim();
    if (!v) return "";
    if (/^https?:\/\//i.test(v)) return v;
    v = v.replace(/^@/, "");
    return (kind === "instagram" ? "https://www.instagram.com/" : "https://www.facebook.com/") + encodeURIComponent(v);
  }
  var ig = link("instagram", (window.SOCIAL || {}).instagram), fb = link("facebook", (window.SOCIAL || {}).facebook);

  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector(".site-header nav");
    if (nav) {
      var before = nav.querySelector("#lang-btn");
      [[ig, IG, "Instagram"], [fb, FB, "Facebook"]].forEach(function (x) {
        if (!x[0]) return;
        var a = document.createElement("a");
        a.className = "nav-soc"; a.href = x[0]; a.target = "_blank"; a.rel = "noopener"; a.title = x[2];
        a.setAttribute("aria-label", x[2]); a.innerHTML = x[1];
        nav.insertBefore(a, before || null);
      });
    }
    var box = document.getElementById("follow-links");
    if (box) {
      var html = '<a class="s-yt" href="' + window.CHANNEL_URL + '?sub_confirmation=1" target="_blank" rel="noopener">' + YT + "<span>YouTube</span></a>";
      if (ig) html += '<a class="s-ig" href="' + ig + '" target="_blank" rel="noopener">' + IG + "<span>Instagram</span></a>";
      if (fb) html += '<a class="s-fb" href="' + fb + '" target="_blank" rel="noopener">' + FB + "<span>Facebook</span></a>";
      box.innerHTML = html;
    }
  });
})();

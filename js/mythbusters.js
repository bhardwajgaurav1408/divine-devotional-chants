// Full list of approved myth entries for mythbusters.html (data/myths.json, reviewed === true only).
(function () {
  var box = document.getElementById("myth-list");
  if (!box) return;
  var cache = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function draw() {
    if (!cache) return;
    var hi = window.LANG === "hi";
    box.innerHTML = "";
    var approved = cache.filter(function (m) { return m.reviewed === true; });
    if (!approved.length) {
      box.appendChild(el("p", "sub", window.t("myth.none")));
      return;
    }
    approved.forEach(function (m) {
      var item = el("article", "myth-item");
      var label = m.type === "scripture" ? window.t("myth.scr") : window.t("myth.folk");
      item.appendChild(el("h3", null, label));
      item.appendChild(el("p", "myth-claim", window.t("myth.m") + " " + (hi ? m.myth.hi : m.myth.en)));
      item.appendChild(el("p", "myth-truth", window.t("myth.t") + " " + (hi ? m.truth.hi : m.truth.en)));
      item.appendChild(el("p", "myth-src", hi ? m.source.hi : m.source.en));
      box.appendChild(item);
    });
  }

  fetch("data/myths.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) { cache = list; draw(); })
    .catch(function () { box.textContent = ""; box.appendChild(el("p", "sub", window.t("myth.none"))); });

  document.addEventListener("langchange", draw);
})();

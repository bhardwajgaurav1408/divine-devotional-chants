// Renders the mantra list from js/mantras-data.js
(function () {
  var list = document.getElementById("mantra-list");
  var PAGES = {
    "hare-krishna": "hare-krishna-mahamantra", "om-namo-bhagavate": "om-namo-bhagavate-vasudevaya",
    "sita-ram": "sita-ram-naam-jaap", "karpuragauram": "karpuragauram-mantra",
    "gayatri": "gayatri-mantra", "ganesh": "ganesh-beej-mantra"
  };
  function draw() {
  var hi = window.LANG === "hi";
  list.innerHTML = (window.MANTRAS || []).map(function (m) {
    var listen = m.video
      ? '<a href="https://www.youtube.com/watch?v=' + encodeURIComponent(m.video) + '" target="_blank" rel="noopener noreferrer">' + esc(window.t("mantras.listen")) + "</a>"
      : "";
    return (
      '<article class="card mantra" id="' + esc(m.id) + '">' +
        "<h3>" + (PAGES[m.id] ? '<a class="mantra-link" href="' + PAGES[m.id] + '.html">' : "") + esc(hi ? m.hindi : m.name) + (PAGES[m.id] ? "</a>" : "") + "</h3>" +
        '<p class="deva" lang="hi">' + esc(m.deva) + "</p>" +
        '<p class="roman">' + esc(m.roman) + "</p>" +
        '<p class="meaning"><strong>' + esc(window.t("mantras.meaning")) + "</strong> " + esc(hi && m.meaning_hi ? m.meaning_hi : m.meaning) + "</p>" +
        '<p class="actions"><a href="jaap.html?m=' + encodeURIComponent(m.id) + '">' + esc(window.t("mantras.chant")) + "</a> " + listen + (PAGES[m.id] ? ' <a href="' + PAGES[m.id] + '.html">' + esc(window.t("mantras.page")) + "</a>" : "") + "</p>" +
      "</article>"
    );
  }).join("");
  }
  draw();
  document.addEventListener("langchange", draw);
})();

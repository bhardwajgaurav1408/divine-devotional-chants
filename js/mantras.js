// Renders the mantra list from js/mantras-data.js
(function () {
  var list = document.getElementById("mantra-list");
  function draw() {
  var hi = window.LANG === "hi";
  list.innerHTML = (window.MANTRAS || []).map(function (m) {
    var listen = m.video
      ? '<a href="https://www.youtube.com/watch?v=' + encodeURIComponent(m.video) + '" target="_blank" rel="noopener noreferrer">' + esc(window.t("mantras.listen")) + "</a>"
      : "";
    return (
      '<article class="card mantra" id="' + esc(m.id) + '">' +
        "<h3>" + (m.page ? '<a class="mantra-link" href="' + m.page + '.html">' : "") + esc(hi ? m.hindi : m.name) + (m.page ? "</a>" : "") + "</h3>" +
        '<p class="deva" lang="hi">' + esc(m.deva) + "</p>" +
        '<p class="roman">' + esc(m.roman) + "</p>" +
        '<p class="meaning"><strong>' + esc(window.t("mantras.meaning")) + "</strong> " + esc(hi && m.meaning_hi ? m.meaning_hi : m.meaning) + "</p>" +
        '<p class="actions"><a href="jaap.html?m=' + encodeURIComponent(m.id) + '">' + esc(window.t("mantras.chant")) + "</a> " + listen + (m.page ? ' <a href="' + m.page + '.html">' + esc(window.t("mantras.page")) + "</a>" : "") + "</p>" +
      "</article>"
    );
  }).join("");
  }
  draw();
  document.addEventListener("langchange", draw);
})();

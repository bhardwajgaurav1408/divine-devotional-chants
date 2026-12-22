// Renders the mantra list from js/mantras-data.js
(function () {
  var list = document.getElementById("mantra-list");
  list.innerHTML = (window.MANTRAS || []).map(function (m) {
    var listen = m.video
      ? '<a href="https://www.youtube.com/watch?v=' + encodeURIComponent(m.video) + '" target="_blank" rel="noopener noreferrer">▶ Listen on YouTube</a>'
      : "";
    return (
      '<article class="card mantra" id="' + esc(m.id) + '">' +
        "<h3>" + esc(m.name) + "</h3>" +
        '<p class="deva" lang="hi">' + esc(m.deva) + "</p>" +
        '<p class="roman">' + esc(m.roman) + "</p>" +
        '<p class="meaning"><strong>Meaning:</strong> ' + esc(m.meaning) + "</p>" +
        '<p class="actions"><a href="jaap.html?m=' + encodeURIComponent(m.id) + '">📿 Chant with counter</a> ' + listen + "</p>" +
      "</article>"
    );
  }).join("");
})();

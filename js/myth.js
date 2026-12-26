// "Myth or truth" card: one entry a day from data/myths.json.
// Only entries with "reviewed": true are shown; with none approved the card stays hidden.
(function () {
  var LBL = {
    en: { head: "Myth or truth · Today", folk: "Folk belief", scripture: "What scripture says", myth: "Myth:", truth: "Truth:" },
    hi: { head: "मिथक या सच · आज", folk: "लोक-मान्यता", scripture: "शास्त्र क्या कहते हैं", myth: "मान्यता:", truth: "सच:" }
  };

  function dayIndex(n) {
    var d = new Date();
    var day = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 0)) / 86400000);
    return (day + 14) % n; // offset so this card does not move in step with the Gita card
  }

  function draw(list) {
    var box = document.getElementById("myth");
    if (!box) return;
    var approved = list.filter(function (m) { return m.reviewed === true; });
    if (!approved.length) { box.hidden = true; return; }
    var m = approved[dayIndex(approved.length)];
    var hi = window.LANG === "hi", L = hi ? LBL.hi : LBL.en;
    document.getElementById("myth-head").textContent = L.head + " · " + (m.type === "scripture" ? L.scripture : L.folk);
    document.getElementById("myth-claim").textContent = L.myth + " " + (hi ? m.myth.hi : m.myth.en);
    document.getElementById("myth-truth").textContent = L.truth + " " + (hi ? m.truth.hi : m.truth.en);
    document.getElementById("myth-src").textContent = hi ? m.source.hi : m.source.en;
    box.hidden = false;
  }

  var cache = null;
  function load() {
    if (cache) return draw(cache);
    fetch("data/myths.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) { cache = list; draw(list); })
      .catch(function () { var b = document.getElementById("myth"); if (b) b.hidden = true; });
  }

  document.addEventListener("DOMContentLoaded", load);
  document.addEventListener("langchange", function () { if (cache) draw(cache); });
})();

// Jaap counter: counts to 108, tracks malas for today, saves in localStorage on this device only.
(function () {
  var GOAL = 108;
  var KEY = "jaap_v1";

  var elCount = document.getElementById("count");
  var elRounds = document.getElementById("rounds");
  var elTotal = document.getElementById("total");
  var elBar = document.getElementById("bar");
  var elTap = document.getElementById("tap");
  var elSelect = document.getElementById("mantra-select");
  var elLine = document.getElementById("mantra-line");
  var elVibe = document.getElementById("vibe");
  // Only Android phones can really vibrate (iPhones and computers cannot), so hide the switch elsewhere.
  if (!navigator.vibrate || !/Android/i.test(navigator.userAgent)) elVibe.style.display = "none";
  var elShare = document.getElementById("share-jaap");
  var elDone = document.getElementById("mala-done");
  // Use the phone's share sheet where available (WhatsApp, Instagram, Telegram and more).
  if (window.DDC && window.DDC.canShare) {
    elShare.setAttribute("data-i18n", "jaap.shareAny");
    elShare.textContent = window.t("jaap.shareAny");
    window.DDC.bindShare(elShare);
  }
  var justFinished = false; // true right after a mala is completed, cleared on the next tap

  var mantras = window.MANTRAS || [];

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.date === today()) return s;
        // New day: keep the chosen mantra and vibration setting, reset the counts.
        return { date: today(), count: 0, rounds: 0, mantra: s.mantra, vibrate: s.vibrate !== false };
      }
    } catch (e) {}
    return { date: today(), count: 0, rounds: 0, mantra: mantras[0] ? mantras[0].id : "", vibrate: true };
  }

  var state = load();
  var last = null; // snapshot for undo

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function buzz(pattern) {
    if (state.vibrate && navigator.vibrate) navigator.vibrate(pattern);
  }

  function currentMantra() {
    for (var i = 0; i < mantras.length; i++) if (mantras[i].id === state.mantra) return mantras[i];
    return mantras[0];
  }

  function draw() {
    elCount.textContent = state.count;
    elRounds.textContent = state.rounds;
    elTotal.textContent = state.rounds * GOAL + state.count;
    elBar.style.width = (state.count / GOAL * 100) + "%";
    elVibe.textContent = window.t(state.vibrate ? "jaap.vibe.on" : "jaap.vibe.off");
    var m = currentMantra();
    elLine.textContent = m ? m.hindi : "";
    drawShare(m);
  }

  // WhatsApp share: appears once there is something to share. The visitor chooses to send it.
  function drawShare(m) {
    var total = state.rounds * GOAL + state.count;
    elShare.hidden = total === 0;
    elDone.hidden = !justFinished;
    if (total === 0) return;
    var url = location.origin + "/jaap.html" + (m ? "?m=" + encodeURIComponent(m.id) : "");
    var text = window.t("jaap.shareMsg", {
      mantra: m ? mantraName(m) : "",
      malas: state.rounds,
      total: total,
      url: url
    });
    elShare.href = "https://wa.me/?text=" + encodeURIComponent(text);
  }

  function mantraName(m) { return window.LANG === "hi" ? m.hindi : m.name; }

  mantras.forEach(function (m) {
    var opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = mantraName(m);
    elSelect.appendChild(opt);
  });

  // Allow a link like jaap.html?m=gayatri
  var wanted = new URLSearchParams(location.search).get("m");
  if (wanted && mantras.some(function (m) { return m.id === wanted; })) state.mantra = wanted;
  elSelect.value = state.mantra;

  elSelect.addEventListener("change", function () {
    state.mantra = elSelect.value;
    save(); draw();
  });

  elTap.addEventListener("click", function () {
    last = { count: state.count, rounds: state.rounds };
    state.count += 1;
    justFinished = false;
    if (state.count >= GOAL) {
      state.count = 0;
      state.rounds += 1;
      justFinished = true;
      buzz([120, 80, 120]);
    } else {
      buzz(15);
    }
    save(); draw();
  });

  document.getElementById("undo").addEventListener("click", function () {
    if (!last) return;
    state.count = last.count;
    state.rounds = last.rounds;
    last = null;
    justFinished = false;
    save(); draw();
  });

  document.getElementById("reset").addEventListener("click", function () {
    if (!window.confirm(window.t("jaap.confirm"))) return;
    state.count = 0;
    state.rounds = 0;
    last = null;
    justFinished = false;
    save(); draw();
  });

  elVibe.addEventListener("click", function () {
    state.vibrate = !state.vibrate;
    save(); draw();
  });

  document.addEventListener("langchange", function () {
    for (var i = 0; i < elSelect.options.length; i++) {
      elSelect.options[i].textContent = mantraName(mantras[i]);
    }
    draw();
  });

  save();
  draw();
})();

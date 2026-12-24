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


  // ---- History: one total per day, kept only in this browser ----
  var HKEY = "jaap_hist_v1";
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function stateIso(sd) { var p = String(sd).split("-"); return p.length === 3 ? p[0] + "-" + pad(+p[1]) + "-" + pad(+p[2]) : ""; }
  function loadHist() {
    try { var h = JSON.parse(localStorage.getItem(HKEY) || "{}"); return h && typeof h === "object" ? h : {}; } catch (e) { return {}; }
  }
  var hist = loadHist();
  function saveHist() { try { localStorage.setItem(HKEY, JSON.stringify(hist)); } catch (e) {} }
  function stateTotal(st) { return st.rounds * GOAL + st.count; }
  // Keep the last day's count when a new day starts (also covers counts made before history existed).
  function archive(old) {
    var k = stateIso(old.date), t = stateTotal(old);
    if (!k || t <= 0 || hist[k]) return;
    var by = {}; by[old.mantra] = t;
    hist[k] = { t: t, by: by }; saveHist();
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.date === today()) return s;
        // New day: keep the chosen mantra and vibration setting, reset the counts.
        archive(s);
        return { date: today(), count: 0, rounds: 0, mantra: s.mantra, vibrate: s.vibrate !== false };
      }
    } catch (e) {}
    return { date: today(), count: 0, rounds: 0, mantra: mantras[0] ? mantras[0].id : "", vibrate: true };
  }

  var state = load();
  var last = null; // snapshot for undo

  // Today's entry must match today's counter (also for counts made before history existed).
  (function () {
    var k = iso(new Date()), t = stateTotal(state);
    if (!hist[k] && t > 0) { var by = {}; by[state.mantra] = t; hist[k] = { t: t, by: by }; saveHist(); }
  })();

  function bumpHist(delta) {
    var k = iso(new Date()), e = hist[k] || (hist[k] = { t: 0, by: {} });
    e.t = Math.max(0, e.t + delta);
    e.by[state.mantra] = Math.max(0, (e.by[state.mantra] || 0) + delta);
    if (!e.by[state.mantra]) delete e.by[state.mantra];
    if (!e.t) delete hist[k];
    saveHist();
  }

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
    drawHist();
  }


  // ---- History view ----
  var elDays = document.getElementById("hist-days");
  var elChart = document.getElementById("hist-chart");
  var elSums = document.getElementById("hist-sums");
  var elCode = document.getElementById("hist-code");
  var elPaste = document.getElementById("hist-paste");
  var elMsg = document.getElementById("hist-msg");
  var nf = function (n) { return Number(n).toLocaleString(window.LANG === "hi" ? "hi-IN" : "en-IN"); };

  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function dayTotal(d) { var e = hist[iso(d)]; return e ? e.t : 0; }
  function malasOf(t) { return Math.floor(t / GOAL); }
  function sumPrefix(prefix) {
    var t = 0;
    for (var k in hist) if (hist.hasOwnProperty(k) && k.indexOf(prefix) === 0) t += hist[k].t;
    return t;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function amount(t) { return nf(t) + " " + window.t("hist.jaap") + " · " + nf(malasOf(t)) + " " + window.t(malasOf(t) === 1 ? "hist.mala" : "hist.malas"); }

  function drawHist() {
    if (!elDays) return;
    var now = new Date();
    elDays.textContent = "";
    [["hist.today", 0], ["hist.yest", -1], ["hist.day2", -2]].forEach(function (x) {
      var row = el("div", "hist-row");
      row.appendChild(el("span", "hist-k", window.t(x[0])));
      row.appendChild(el("b", "hist-v", amount(dayTotal(addDays(now, x[1])))));
      elDays.appendChild(row);
    });

    // Last 7 days as bars
    elChart.textContent = "";
    var vals = [], max = 0, i;
    for (i = 6; i >= 0; i--) { var d = addDays(now, -i), v = dayTotal(d); vals.push([d, v]); if (v > max) max = v; }
    var loc = window.LANG === "hi" ? "hi-IN" : "en-IN";
    vals.forEach(function (x) {
      var col = el("div", "hist-col");
      col.appendChild(el("span", "hist-n", x[1] ? nf(x[1]) : ""));
      var bar = el("i", "hist-bar");
      bar.style.height = x[1] ? Math.max(6, Math.round(x[1] / max * 80)) + "px" : "3px";
      if (!x[1]) bar.className += " zero";
      col.appendChild(bar);
      col.appendChild(el("span", "hist-d", x[0].toLocaleDateString(loc, { weekday: "short" })));
      elChart.appendChild(col);
    });

    // Totals
    elSums.textContent = "";
    var thisM = now.getFullYear() + "-" + pad(now.getMonth() + 1);
    var lm = addDays(new Date(now.getFullYear(), now.getMonth(), 1), -1);
    var lastM = lm.getFullYear() + "-" + pad(lm.getMonth() + 1);
    var all = 0, by = {}, k, id;
    for (k in hist) if (hist.hasOwnProperty(k)) {
      all += hist[k].t;
      for (id in (hist[k].by || {})) if (hist[k].by.hasOwnProperty(id)) by[id] = (by[id] || 0) + hist[k].by[id];
    }
    var streak = 0, c = dayTotal(now) > 0 ? 0 : 1;
    while (dayTotal(addDays(now, -c)) > 0) { streak++; c++; }
    var top = "", topN = 0;
    for (id in by) if (by.hasOwnProperty(id) && by[id] > topN) { topN = by[id]; top = id; }
    var topName = "";
    mantras.forEach(function (m) { if (m.id === top) topName = mantraName(m); });
    var items = [
      ["hist.month", amount(sumPrefix(thisM))],
      ["hist.lmonth", amount(sumPrefix(lastM))],
      ["hist.all", amount(all)],
      ["hist.streak", nf(streak) + " " + window.t(streak === 1 ? "hist.day" : "hist.days")]
    ];
    if (topName) items.push(["hist.top", topName]);
    items.forEach(function (x) {
      var row = el("div", "hist-row");
      row.appendChild(el("span", "hist-k", window.t(x[0])));
      row.appendChild(el("b", "hist-v", x[1]));
      elSums.appendChild(row);
    });
    if (!all) elSums.appendChild(el("p", "sub", window.t("hist.none")));
    elPaste.placeholder = window.t("hist.paste");
  }

  // ---- Backup code: copy it, or paste one to restore on a new phone ----
  function makeCode() {
    var out = {};
    for (var k in hist) if (hist.hasOwnProperty(k) && hist[k].t > 0) out[k] = [hist[k].t, hist[k].by || {}];
    return "DDC1." + btoa(JSON.stringify(out));
  }
  function intIn(v, max) { return typeof v === "number" && isFinite(v) && v >= 0 && v <= max && Math.floor(v) === v; }
  function restore(code) {
    code = String(code || "").replace(/\s+/g, "");
    if (code.indexOf("DDC1.") !== 0) return -1;
    var data;
    try { data = JSON.parse(atob(code.slice(5))); } catch (e) { return -1; }
    if (!data || typeof data !== "object" || Array.isArray(data)) return -1;
    var ids = {}, today = iso(new Date()), added = 0, k;
    mantras.forEach(function (m) { ids[m.id] = true; });
    for (k in data) {
      if (!data.hasOwnProperty(k) || !/^\d{4}-\d{2}-\d{2}$/.test(k) || k === today) continue;
      var rec = data[k];
      if (!Array.isArray(rec) || !intIn(rec[0], 2000000) || rec[0] === 0) return -1;
      var by = {}, sum = 0, id;
      if (rec[1] && typeof rec[1] === "object") for (id in rec[1]) {
        if (rec[1].hasOwnProperty(id) && ids[id] && intIn(rec[1][id], 2000000)) { by[id] = rec[1][id]; sum += by[id]; }
      }
      if (hist[k] && hist[k].t >= rec[0]) continue;
      hist[k] = { t: rec[0], by: by };
      added++;
    }
    saveHist();
    return added;
  }
  var elCopy = document.getElementById("hist-copy"), elRestore = document.getElementById("hist-restore");
  if (elCopy) {
    elCopy.addEventListener("click", function () {
      var code = makeCode();
      elCode.hidden = false; elCode.value = code; elCode.focus(); elCode.select();
      try { if (navigator.clipboard) navigator.clipboard.writeText(code); } catch (e) {}
      elMsg.textContent = window.t("hist.copied");
    });
    elRestore.addEventListener("click", function () {
      var n = restore(elPaste.value);
      elMsg.textContent = n < 0 ? window.t("hist.bad") : window.t("hist.ok");
      if (n >= 0) { elPaste.value = ""; drawHist(); }
    });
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
    bumpHist(1);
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
    bumpHist(-1);
    last = null;
    justFinished = false;
    save(); draw();
  });

  document.getElementById("reset").addEventListener("click", function () {
    if (!window.confirm(window.t("jaap.confirm"))) return;
    state.count = 0;
    state.rounds = 0;
    delete hist[iso(new Date())]; saveHist();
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

// Home page: today's mantra and latest videos, loaded from data/videos.json.
(function () {
  var t = window.t;
  var todayBox = document.getElementById("today-box");
  var grid = document.getElementById("video-grid");
  var updated = document.getElementById("videos-updated");
  var chips = document.getElementById("filter-chips");

  var FILTER_KEYS = ["all", "morning", "sleep"];
  var lastData = null;

  // Group videos by keywords in the title. Morning is checked first, so a
  // "Morning Meditation" video appears under Morning, not Sleep & Calm.
  var MORNING = /morning|prabhat|प्रभात|सुबह|जागो/i;
  var SLEEP = /sleep|night|lullaby|calm|meditation|रात्रि|सो जा|नींद|ध्यान/i;

  function category(v) {
    if (MORNING.test(v.title)) return "morning";
    if (SLEEP.test(v.title)) return "sleep";
    return "other";
  }

  function thumb(id) { return "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg"; }
  function watchUrl(id) { return "https://www.youtube.com/watch?v=" + encodeURIComponent(id); }

  // Click-to-play: nothing from YouTube loads until the visitor presses play.
  function player(id, title) {
    return (
      '<button class="thumb" type="button" data-id="' + esc(id) + '" aria-label="' + esc(t("video.play", { title: title })) + '">' +
        '<img src="' + thumb(id) + '" alt="" loading="lazy">' +
        '<span class="play" aria-hidden="true">▶</span>' +
      "</button>"
    );
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".thumb");
    if (!btn) return;
    var id = btn.getAttribute("data-id");
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.title = "YouTube video player";
    btn.replaceWith(iframe);
  });

  function dayNumber() {
    var now = new Date();
    return Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  }

  var items = [];
  var current = "all";

  function drawChips() {
    chips.innerHTML = FILTER_KEYS.map(function (key) {
      var on = key === current;
      return '<button type="button" class="chip' + (on ? " on" : "") + '" data-filter="' + key + '" aria-pressed="' + on + '">' +
        esc(t("chip." + key)) + "</button>";
    }).join("");
  }

  function drawGrid() {
    var list = current === "all"
      ? items
      : items.filter(function (v) { return category(v) === current; });

    if (!list.length) {
      grid.innerHTML = '<p class="empty">' + esc(t("video.empty")) + "</p>";
      return;
    }

    grid.innerHTML = list.slice(0, 9).map(function (v) {
      return (
        '<div class="video">' + player(v.id, v.title) +
          '<div class="info"><h3>' + esc(v.title) + "</h3>" +
          '<a class="tag" href="' + watchUrl(v.id) + '" target="_blank" rel="noopener">' + esc(t("video.watch")) + "</a></div>" +
        "</div>"
      );
    }).join("");
  }

  function setFilter(key, scroll) {
    if (FILTER_KEYS.indexOf(key) < 0) key = "all";
    current = key;
    drawChips();
    drawGrid();
    if (scroll) {
      var section = document.getElementById("latest");
      if (section && section.scrollIntoView) section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (b) setFilter(b.getAttribute("data-filter"), false);
  });

  // The Sleep & Calm and Morning Kirtan tiles link here with #morning or #sleep.
  function fromHash() {
    var h = (location.hash || "").replace("#", "");
    if (h === "morning" || h === "sleep") setFilter(h, true);
  }
  window.addEventListener("hashchange", fromHash);

  function render(data, first) {
    lastData = data;
    var all = (data && data.items) || [];
    // Show full videos here; Shorts live on the YouTube channel.
    items = all.filter(function (v) { return !/#shorts/i.test(v.title); });
    if (!items.length) items = all;
    if (!items.length) {
      todayBox.innerHTML = '<p class="empty">' + esc(t("today.none")) + "</p>";
      return;
    }

    var pick = items[dayNumber() % items.length];
    todayBox.innerHTML =
      '<div class="video">' + player(pick.id, pick.title) + "</div>" +
      "<div>" +
        '<span class="label">' + esc(t("today.label")) + "</span>" +
        "<h3>" + esc(pick.title) + "</h3>" +
        "<p>" + esc(t("today.text")) + "</p>" +
        '<a class="btn btn-gold" href="jaap.html">' + esc(t("today.count")) + "</a> " +
        '<a href="' + watchUrl(pick.id) + '" target="_blank" rel="noopener">' + esc(t("today.yt")) + "</a>" +
      "</div>";

    updated.textContent = data.updated && data.updated !== "seed"
      ? t("latest.updated") + data.updated
      : "";

    drawChips();
    drawGrid();
    if (first) fromHash();
  }

  fetch("data/videos.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (data) { render(data, true); })
    .catch(function () {
      todayBox.innerHTML = '<p class="empty">' + t("today.fail", { url: esc(window.CHANNEL_URL) }) + "</p>";
    });

  // Redraw the text we create ourselves when the language changes.
  document.addEventListener("langchange", function () { if (lastData) render(lastData, false); });
})();


// Sunrise, sunset and temperature strip for New Delhi.
(function () {
  var rise = document.getElementById("wx-rise"), set = document.getElementById("wx-set"), tempEl = document.getElementById("wx-temp");
  if (!rise || !window.sunTimes) return;
  function hm(ms) {
    var d = new Date(ms + 5.5 * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes();
    return (h % 12 || 12) + ":" + (m < 10 ? "0" : "") + m + " " + (h < 12 ? "AM" : "PM");
  }
  var st = window.sunTimes(Date.now());
  rise.textContent = hm(st.rise);
  set.textContent = hm(st.set);

  function icon(code, night) {
    if (code === 0) return night ? "🌙" : "☀️";
    if (code <= 2) return night ? "☁️" : "⛅";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67 || code >= 80 && code <= 82) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 95) return "⛈️";
    return "🌡️";
  }
  function show(c) {
    var n = Date.now() < st.rise || Date.now() >= st.set;
    tempEl.innerHTML = '<span class="wx-ic">' + icon(c.code, n) + "</span> <b>" + Math.round(c.temp) + "°C</b>";
    tempEl.hidden = false;
  }
  var KEY = "wx1", cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
  if (cached && Date.now() - cached.at < 30 * 60000) { show(cached); return; }
  fetch("https://api.open-meteo.com/v1/forecast?latitude=28.6139&longitude=77.209&current=temperature_2m,weather_code&timezone=Asia%2FKolkata")
    .then(function (r) { return r.json(); })
    .then(function (j) {
      var c = { temp: j.current.temperature_2m, code: j.current.weather_code, at: Date.now() };
      try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
      show(c);
    })
    .catch(function () { /* temperature stays hidden; sunrise and sunset still show */ });
})();

// Home page: today's mantra and latest videos, loaded from data/videos.json.
(function () {
  var todayBox = document.getElementById("today-box");
  var grid = document.getElementById("video-grid");
  var updated = document.getElementById("videos-updated");
  var chips = document.getElementById("filter-chips");

  var FILTERS = {
    all: "All",
    morning: "🌅 Morning Kirtan",
    sleep: "🌙 Sleep & Calm"
  };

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
      '<button class="thumb" type="button" data-id="' + esc(id) + '" aria-label="Play: ' + esc(title) + '">' +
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
    chips.innerHTML = Object.keys(FILTERS).map(function (key) {
      var on = key === current;
      return '<button type="button" class="chip' + (on ? " on" : "") + '" data-filter="' + key + '" aria-pressed="' + on + '">' +
        FILTERS[key] + "</button>";
    }).join("");
  }

  function drawGrid() {
    var list = current === "all"
      ? items
      : items.filter(function (v) { return category(v) === current; });

    if (!list.length) {
      grid.innerHTML = '<p class="empty">No videos in this group yet. New ones appear here automatically.</p>';
      return;
    }

    grid.innerHTML = list.slice(0, 9).map(function (v) {
      return (
        '<div class="video">' + player(v.id, v.title) +
          '<div class="info"><h3>' + esc(v.title) + "</h3>" +
          '<a class="tag" href="' + watchUrl(v.id) + '" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div>' +
        "</div>"
      );
    }).join("");
  }

  function setFilter(key, scroll) {
    if (!FILTERS[key]) key = "all";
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

  function render(data) {
    var all = (data && data.items) || [];
    // Show full videos here; Shorts live on the YouTube channel.
    items = all.filter(function (v) { return !/#shorts/i.test(v.title); });
    if (!items.length) items = all;
    if (!items.length) {
      todayBox.innerHTML = '<p class="empty">No videos yet. Check back soon.</p>';
      return;
    }

    var pick = items[dayNumber() % items.length];
    todayBox.innerHTML =
      '<div class="video">' + player(pick.id, pick.title) + "</div>" +
      "<div>" +
        '<span class="label">आज का मंत्र</span>' +
        "<h3>" + esc(pick.title) + "</h3>" +
        '<p>Take a quiet minute. Sit comfortably, breathe slowly, and listen or chant along.</p>' +
        '<a class="btn btn-gold" href="jaap.html">📿 Count your jaap</a> ' +
        '<a href="' + watchUrl(pick.id) + '" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>' +
      "</div>";

    updated.textContent = data.updated && data.updated !== "seed"
      ? "Updated automatically from the channel · " + data.updated
      : "";

    drawChips();
    drawGrid();
    fromHash();
  }

  fetch("data/videos.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function () {
      todayBox.innerHTML = '<p class="empty">Videos could not load. Please visit our <a href="' + esc(window.CHANNEL_URL) + '">YouTube channel</a>.</p>';
    });
})();

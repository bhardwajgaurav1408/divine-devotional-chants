// Shared helpers: theme toggle (day / night) and small utilities.
window.CHANNEL_URL = "https://www.youtube.com/@DivinedevotionalChants";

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

// Email signup: sends the address to a Google Form (see js/config.js). No server needed.
(function () {
  var form = document.getElementById("signup-form");
  if (!form) return;

  var email = document.getElementById("signup-email");
  var consent = document.getElementById("signup-consent");
  var honey = document.getElementById("signup-hp");
  var msg = document.getElementById("signup-msg");
  var btn = form.querySelector("button[type=submit]");
  var cfg = window.SIGNUP || {};

  var shown = null; // key of the message on screen, so it can be re-translated
  function say(key, ok) {
    shown = { key: key, ok: ok };
    msg.textContent = window.t(key);
    msg.className = "signup-msg " + (ok ? "ok" : "bad");
  }
  document.addEventListener("langchange", function () {
    if (shown) say(shown.key, shown.ok);
  });

  try {
    if (localStorage.getItem("signed_up") === "1") say("signup.ok", true);
  } catch (e) {}

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      say("signup.bad", false);
      email.focus();
      return;
    }
    if (!consent.checked) {
      say("signup.noconsent", false);
      return;
    }
    // Bots tend to fill hidden fields. Pretend it worked, send nothing.
    if (honey.value) { say("signup.ok", true); return; }

    if (!cfg.action || !cfg.field) {
      say("signup.soon", false);
      return;
    }

    btn.disabled = true;
    var body = new URLSearchParams();
    body.append(cfg.field, value);

    // Google Forms accepts this cross-site post but does not let us read the reply,
    // so we treat a finished request as success.
    fetch(cfg.action, { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        say("signup.ok", true);
        email.value = "";
        consent.checked = false;
        try { localStorage.setItem("signed_up", "1"); } catch (err) {}
      })
      .catch(function () {
        say("signup.err", false);
      })
      .then(function () { btn.disabled = false; });
  });
})();

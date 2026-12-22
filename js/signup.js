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

  function say(text, ok) {
    msg.textContent = text;
    msg.className = "signup-msg " + (ok ? "ok" : "bad");
  }

  try {
    if (localStorage.getItem("signed_up") === "1") say("Thank you! You are on the list. 🙏", true);
  } catch (e) {}

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      say("Please enter a valid email address.", false);
      email.focus();
      return;
    }
    if (!consent.checked) {
      say("Please tick the box to agree to receive emails.", false);
      return;
    }
    // Bots tend to fill hidden fields. Pretend it worked, send nothing.
    if (honey.value) { say("Thank you! You are on the list. 🙏", true); return; }

    if (!cfg.action || !cfg.field) {
      say("Signup is opening soon. Please check back shortly.", false);
      return;
    }

    btn.disabled = true;
    var body = new URLSearchParams();
    body.append(cfg.field, value);

    // Google Forms accepts this cross-site post but does not let us read the reply,
    // so we treat a finished request as success.
    fetch(cfg.action, { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        say("Thank you! You are on the list. 🙏", true);
        email.value = "";
        consent.checked = false;
        try { localStorage.setItem("signed_up", "1"); } catch (err) {}
      })
      .catch(function () {
        say("Sorry, something went wrong. Please try again in a moment.", false);
      })
      .then(function () { btn.disabled = false; });
  });
})();

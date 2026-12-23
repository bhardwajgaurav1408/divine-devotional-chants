(function () {
  // Click-to-play: nothing from YouTube loads until the visitor presses play.
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".thumb");
    if (!btn) return;
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(btn.getAttribute("data-id")) + "?autoplay=1&rel=0";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.title = "YouTube video player";
    btn.replaceWith(iframe);
  });
})();

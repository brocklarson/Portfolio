/* ==========================================================================
   logo-random.js   (TEMPORARY: delete once you've picked a logo)
   Shows one of the logo options at random on each page load, and sets the
   matching browser tab icon. Each option is an inline <svg data-logo="...">
   in index.html (colors follow light/dark via --lg-* in css/tokens.css).

   To finish: keep the winner's <svg> in index.html, delete the other one,
   delete this file, its <script> tag, and the call in main.js. Set the
   <link rel="icon"> href to assets/logos/<winner>.svg.
   ========================================================================== */
window.Site = window.Site || {};

Site.logoRandom = (function () {
  function init() {
    var logos = Array.prototype.slice.call(document.querySelectorAll("svg.brand-logo[data-logo]"));
    if (!logos.length) return;
    var pick = Math.floor(Math.random() * logos.length);
    logos.forEach(function (el, i) {
      if (i === pick) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    });
    var favicon = document.querySelector('link[rel="icon"]');
    if (favicon) favicon.setAttribute("href", "assets/logos/" + logos[pick].getAttribute("data-logo") + ".svg");
  }
  return { init: init };
})();

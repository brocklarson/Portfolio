/* ==========================================================================
   theme-init.js
   Loaded in <head> WITHOUT defer, on purpose. It runs before the page paints
   so there is no flash of the wrong theme.

   - Adds the "js" class (CSS uses it to enable scroll-reveal animations).
   - Picks the theme: the visitor's saved choice if they toggled it before,
     otherwise their operating-system preference.
   The toggle button itself lives in theme.js.
   ========================================================================== */
(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }

  var systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = saved ? saved : (systemDark ? "dark" : "light");

  root.setAttribute("data-theme", theme);
})();

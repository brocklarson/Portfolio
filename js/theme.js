/* ==========================================================================
   theme.js
   Light/dark toggle. The initial theme is set by theme-init.js; this file
   handles the button and keeps following the system setting until the visitor
   makes their own choice.
   ========================================================================== */
window.Site = window.Site || {};

Site.theme = (function () {
  var STORAGE_KEY = "theme";
  var root = document.documentElement;
  var button;

  function current() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    // Keep the button's accessible label accurate for screen readers.
    if (button) {
      button.setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " appearance");
    }
  }

  function savedChoice() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function toggle() {
    var next = current() === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* storage blocked */ }
  }

  function init() {
    button = document.getElementById("theme-toggle");
    if (button) button.addEventListener("click", toggle);
    apply(current());

    // If the OS theme changes and the visitor never chose, follow it.
    var mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
    if (mq && mq.addEventListener) {
      mq.addEventListener("change", function (e) {
        if (!savedChoice()) apply(e.matches ? "dark" : "light");
      });
    }
  }

  return { init: init };
})();

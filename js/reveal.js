/* ==========================================================================
   reveal.js
   Fades elements in as they scroll into view. Add the attribute
   data-reveal to any element you want to animate this way.
   (The hidden starting state is in base.css and only applies when JS runs.)
   ========================================================================== */
window.Site = window.Site || {};

Site.reveal = (function () {
  function init() {
    var items = document.querySelectorAll("[data-reveal]");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Without IntersectionObserver (or with reduced motion), just show everything.
    if (!("IntersectionObserver" in window) || reduced) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);   // animate once
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (el) { observer.observe(el); });
  }

  return { init: init };
})();

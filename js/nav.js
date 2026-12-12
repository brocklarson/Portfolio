/* ==========================================================================
   nav.js
   1. Highlights the nav link for the section currently in view.
   2. Opens and closes the dropdown menu on small screens.

   Nav links are any <a data-nav href="#section-id"> inside the top bar.
   To add a section: give it an id, add a matching link in index.html. Done.
   ========================================================================== */
window.Site = window.Site || {};

Site.nav = (function () {
  var links = [];      // nav <a> elements
  var sections = [];   // the section element each link points to
  var menu, menuBtn;

  /* ---------- Active section ---------- */
  function setActive() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 4;
    var current = null;

    if (atBottom) {
      // The last section (contact) can be shorter than the trigger line,
      // so the bottom of the page always claims it.
      current = sections[sections.length - 1];
    } else {
      // The last section whose top has passed 35% down the viewport wins.
      var line = window.innerHeight * 0.35;
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top <= line) current = s;
      });
    }

    links.forEach(function (a) {
      var on = !!current && a.getAttribute("href") === "#" + current.id;
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function init() {
    links = Array.prototype.slice.call(document.querySelectorAll("a[data-nav]"));
    sections = links
      .map(function (a) { return document.querySelector(a.getAttribute("href")); })
      .filter(Boolean);

    menu = document.getElementById("site-nav");
    menuBtn = document.getElementById("menu-toggle");

    // Throttle scroll work to one update per animation frame.
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { setActive(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", setActive, { passive: true });
    setActive();

    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        setMenu(!menu.classList.contains("is-open"));
      });
    }
    // Close the menu after picking a link, with Escape, or when widening the window.
    links.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 820) setMenu(false); }, { passive: true });
  }

  return { init: init };
})();

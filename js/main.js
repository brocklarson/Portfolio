/* ==========================================================================
   main.js
   The starting point. Each piece of the site lives in its own file; this one
   just switches them on, in the right order, once the page has loaded.

   Order matters in one place: render.js must run first, because it creates the
   links, cards and rows that nav.js and reveal.js then look for.
   ========================================================================== */
(function () {
  Site.render.init();     // fill the page from content.js
  Site.theme.init();      // light/dark toggle
  Site.nav.init();        // highlight the current section, mobile menu
  Site.reveal.init();     // fade things in as you scroll
  Site.heroArt.init();    // the animated graphic

  if (Site.logoRandom) Site.logoRandom.init();   // TEMPORARY: random logo until you pick one

  // Keep the footer year current so it never needs editing.
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

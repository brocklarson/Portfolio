/* ==========================================================================
   render.js
   Builds the repeating parts of the page (links, research, projects, ...) from
   the data in content.js. You shouldn't need to edit this file to update your
   content; edit content.js instead.

   How it connects to index.html: an element like
       <div data-render="research"></div>
   is an empty slot, and the function with the matching name below fills it in.
   To add a brand new kind of list, add a function to RENDERERS and a slot in
   the HTML.

   Everything is inserted as plain text (never as HTML), so characters like <
   or & in your content are safe.
   ========================================================================== */
window.Site = window.Site || {};

Site.render = (function () {

  /* ---------- Tiny DOM helpers ---------- */

  // Make an element with a class and (optionally) some text.
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Append children to a parent, skipping any that are empty.
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }

  // An <a> if there's a url, otherwise a <div>, so entries without a link still show up.
  // Web links open in a new tab; mailto: links don't need to.
  function linkOrBox(url, className) {
    if (!url) return make("div", className);
    var a = make("a", className);
    a.href = url;
    if (/^https?:/i.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }

  // Two-digit numbers for the research list: 1 -> "01".
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- One function per slot ---------- */

  var RENDERERS = {

    // Buttons under the intro at the top.
    "hero-links": function (slot, content) {
      content.links.filter(function (l) { return l.hero; }).forEach(function (l) {
        var a = linkOrBox(l.url, "btn" + (l.primary ? " btn--primary" : ""));
        a.textContent = l.label + " ↗";
        slot.appendChild(a);
      });
    },

    // Small chips under the intro sentence.
    "keywords": function (slot, content) {
      content.keywords.forEach(function (word) { slot.appendChild(make("span", "tag", word)); });
    },

    // The paragraphs in the About card.
    "about-text": function (slot, content) {
      content.about.paragraphs.forEach(function (text) { slot.appendChild(make("p", "", text)); });
    },

    // The small fact cards beside the About text.
    "about-facts": function (slot, content) {
      content.about.facts.forEach(function (fact) {
        var card = make("div", "card fact");
        add(card, make("p", "eyebrow", fact.label), make("p", "", fact.value));
        slot.appendChild(card);
      });
    },

    // Work and school columns share the same entry layout.
    "experience-work":   function (slot, content) { renderExperience(slot, content.experience.work); },
    "experience-school": function (slot, content) { renderExperience(slot, content.experience.school); },

    // Numbered list of papers.
    "research": function (slot, content) {
      content.research.forEach(function (paper, i) {
        var row = linkOrBox(paper.url, "row");
        var main = make("div", "row-main");
        add(main, make("h3", "row-title", paper.title), paper.note ? make("p", "row-note", paper.note) : null);
        add(row,
          make("span", "row-num", pad(i + 1)),
          main,
          make("span", "row-meta meta", paper.meta || ""),
          paper.url ? make("span", "row-arrow", "↗") : null);
        slot.appendChild(row);
      });
    },

    // Projects with a screenshot: text on one side, phone mockup on the other.
    "project-showcase": function (slot, content) {
      content.projects.filter(function (p) { return p.image; }).forEach(function (project) {
        var row = make("article", "card showcase-item");
        row.setAttribute("data-reveal", "");

        var copy = make("div", "showcase-copy");
        var link = null;
        if (project.url) {
          link = linkOrBox(project.url, "btn");
          link.textContent = (project.linkLabel || "View project") + " ↗";
        }
        add(copy,
          make("h3", "project-title", project.title),
          project.description ? make("p", "project-desc", project.description) : null,
          project.stack ? make("span", "project-stack", project.stack) : null,
          link);

        var img = make("img");
        img.src = project.image;
        img.alt = project.imageAlt || project.title + " screenshot";
        img.width = project.mockup ? 1100 : 600;
        img.height = project.mockup ? 1326 : 1298;
        img.loading = "lazy";

        // A mockup already has its phone(s); a plain screenshot gets the CSS phone frame.
        add(row, copy, add(make("div", project.mockup ? "mockup" : "phone"), img));
        slot.appendChild(row);
      });
    },

    // Grid of project cards (everything without a screenshot).
    "projects": function (slot, content) {
      content.projects.filter(function (p) { return !p.image; }).forEach(function (project) {
        var classes = "card" + (project.url ? " card--link" : "") +
                      (project.wide ? " bento-wide" : "") + (project.featured ? " bento-feature" : "");
        var card = linkOrBox(project.url, classes);
        add(card,
          make("h3", "project-title", project.title),
          project.description ? make("p", "project-desc", project.description) : null,
          project.stack ? make("span", "project-stack", project.stack) : null);
        slot.appendChild(card);
      });
    },

    // The big email address in the footer.
    "email": function (slot, content) {
      slot.href = "mailto:" + content.email;
      slot.textContent = content.email;
    },

    // Links along the bottom of the footer.
    "footer-links": function (slot, content) {
      content.links.filter(function (l) { return l.footer; }).forEach(function (l) {
        var a = linkOrBox(l.url);
        a.textContent = l.label + " ↗";
        slot.appendChild(a);
      });
    }
  };

  // One job / degree / lab entry.
  function renderExperience(slot, entries) {
    entries.forEach(function (entry) {
      var item = make("div", "xp-entry");
      add(item,
        make("p", "meta", entry.dates),
        make("h3", "xp-role", entry.role),
        make("p", "xp-org", entry.org),
        entry.description ? make("p", "xp-desc", entry.description) : null);
      slot.appendChild(item);
    });
  }

  /* ---------- Go ---------- */
  function init() {
    var content = Site.content;
    if (!content) return;
    var slots = document.querySelectorAll("[data-render]");
    Array.prototype.forEach.call(slots, function (slot) {
      var draw = RENDERERS[slot.getAttribute("data-render")];
      if (draw) draw(slot, content);
    });
  }

  return { init: init };
})();

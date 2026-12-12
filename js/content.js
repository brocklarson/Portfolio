/* ==========================================================================
   content.js
   ALL the text you'll want to update lives in this one file.
   The page is built from it by js/render.js, so you don't edit index.html
   to add a paper or a project. Just add an entry below and save.

   Quick guide
     - Add a paper:    add an object to `research`   (the 01, 02, 03 numbers are automatic)
     - Add a project:  add an object to `projects`
     - Add a job:      add an object to `experience.work`
     - Add a degree or lab:  add an object to `experience.school`
     - Newest first in every list.
     - Wrap text in "double quotes". Every entry except the last needs a comma after its }.
     - A `url` is optional. Leave it out and the entry shows as plain text (no link, no arrow).
     - Prefer a quick edit in GitHub? Same file, same rules.

   Anything still in [square brackets] is a placeholder waiting for your real info.
   ========================================================================== */
window.Site = window.Site || {};

Site.content = {

  /* ------------------------------------------------------------------------
     Contact email. Shown big in the footer.
     ------------------------------------------------------------------------ */
  email: "you@example.com",   // TODO: your real email

  /* ------------------------------------------------------------------------
     Links
     hero:    true  -> shows as a button under the intro at the top
     footer:  true  -> shows in the footer
     primary: true  -> the dark, filled button (use it on one link)
     ------------------------------------------------------------------------ */
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/brock-larson/", hero: true, footer: true, primary: true },
    { label: "GitHub",   url: "https://github.com/brocklarson",            hero: true, footer: true }

    // Add these when you have them (remove the // and don't forget the comma after the entry above):
    // { label: "Google Scholar", url: "https://scholar.google.com/citations?user=YOUR_ID", hero: true, footer: true },
    // { label: "Email",          url: "mailto:you@example.com",                           hero: true }
  ],

  /* ------------------------------------------------------------------------
     Keyword chips under the intro sentence at the top.
     ------------------------------------------------------------------------ */
  keywords: ["[keyword]", "[keyword]", "[keyword]", "[keyword]"],

  /* ------------------------------------------------------------------------
     About: a few short paragraphs, plus the small "fact" cards beside them.
     ------------------------------------------------------------------------ */
  about: {
    paragraphs: [
      "Hi, I'm Brock. I'm a software engineer at [Company] building [what you build], and a part-time M.S. student at [University].",
      "My research is on [topic]. I like working where the two meet: software that has to be reliable, and questions that don't have answers yet."
    ],
    facts: [
      { label: "Now",      value: "Engineer at [Company]" },
      { label: "Studying", value: "M.S. [Field], [University]" },
      { label: "Based in", value: "[City, State]" }
    ]
  },

  /* ------------------------------------------------------------------------
     Experience. Two columns: your job(s), and school / research.
     For a current role, put "Present" as the end date.
     ------------------------------------------------------------------------ */
  experience: {
    work: [
      {
        dates: "[Start] – Present",
        role: "Software Engineer",
        org: "[Company]",
        description: "[What you own and the impact it had.]"
      },
      {
        dates: "[Start] – [End]",
        role: "[Earlier role]",
        org: "[Company]",
        description: "[A line about what you did.]"
      }
    ],

    school: [
      {
        dates: "[Start] – Present",
        role: "Research Assistant",
        org: "[Lab] · [University]",
        description: "[Thesis topic and what you're trying to find out.]"
      },
      {
        dates: "[Start] – Present",
        role: "M.S. in [Field]",
        org: "[University] · part-time",
        description: "[Focus area or coursework worth mentioning.]"
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Research: papers, preprints, thesis work.
     Link `url` to the paper, an arXiv page, or a page of your own about it.
     `meta` is the small text on the right (year, venue, "In progress", ...).
     ------------------------------------------------------------------------ */
  research: [
    {
      title: "[Title of your paper or thesis project]",
      note: "[One line on the problem and your approach.]",
      meta: "[Year] · [Venue]",
      url: ""   // TODO
    },
    {
      title: "[Title of a second paper]",
      note: "[One line on the problem and your approach.]",
      meta: "[Year] · [Venue]",
      url: ""   // TODO
    },
    {
      title: "[Current thesis direction]",
      note: "[What you're working on now.]",
      meta: "In progress",
      url: ""   // TODO
    }
  ],

  /* ------------------------------------------------------------------------
     Projects: shown as a grid of cards.
     featured: true  -> bigger card (use it on one, ideally the first)
     wide:     true  -> card spans two columns
     ------------------------------------------------------------------------ */
  projects: [
    {
      title: "[Featured project]",
      description: "[One or two lines on what it does and why you built it.]",
      stack: "[Stack] · [Stack] · [Stack]",
      url: "https://github.com/brocklarson",   // TODO
      featured: true, wide: true
    },
    {
      title: "[Project]",
      description: "[One line.]",
      stack: "[Stack]",
      url: "https://github.com/brocklarson"    // TODO
    },
    {
      title: "[Project]",
      description: "[One line.]",
      stack: "[Stack]",
      url: "https://github.com/brocklarson"    // TODO
    },
    {
      title: "[Project]",
      description: "[One line on what it does.]",
      stack: "[Stack] · [Stack]",
      url: "https://github.com/brocklarson",   // TODO
      wide: true
    }
  ]
};

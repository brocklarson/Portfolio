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
     Contact email. Shown in the footer.
     ------------------------------------------------------------------------ */
  email: "brock.larson0725@gmail.com",  

  /* ------------------------------------------------------------------------
     Links
     hero:    true  -> shows as a button under the intro at the top
     footer:  true  -> shows in the footer
     primary: true  -> the dark, filled button (use it on one link)
     ------------------------------------------------------------------------ */
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/brock-larson/", hero: true, footer: true, primary: true },
    { label: "GitHub",   url: "https://github.com/brocklarson",            hero: true, footer: true }

    // Add more when ready:
    // { label: "Google Scholar", url: "https://scholar.google.com/citations?user=YOUR_ID", hero: true, footer: true },
    // { label: "Email",          url: "mailto:you@example.com",                           hero: true }
  ],

  /* ------------------------------------------------------------------------
     Keyword chips under the intro sentence at the top.
     ------------------------------------------------------------------------ */
  keywords: ["Machine Learning", "Multivariate Time Series", "Environmental Sensing", "Data Analysis"],

  /* ------------------------------------------------------------------------
     About: a few short paragraphs, plus the small "fact" cards beside them.
     ------------------------------------------------------------------------ */
  about: {
    paragraphs: [
      "I'm a software engineer at Apogee Instruments, where I write calibration software for environmental sensors and the apps researchers use to collect and analyze their data. I'm also a part-time M.S. student in computer science at Utah State University.",
      "My research is on predicting solar energetic particle events, bursts of high-energy protons that can damage spacecraft and endanger astronauts. They make up less than 1% of my dataset, so I'm using contrastive learning techniques to help improve current prediction capabilities.",
    ],
    facts: [
      { label: "Now",      value: "Engineer at Apogee Instruments" },
      { label: "Studying", value: "M.S. Computer Science, USU" },
      { label: "Based in", value: "Logan, UT" }
    ]
  },

  /* ------------------------------------------------------------------------
     Experience. Two columns: your job(s), and school / research.
     For a current role, put "Present" as the end date.
     ------------------------------------------------------------------------ */
  experience: {
    work: [
      {
        dates: "2023 – Present",
        role: "Software Engineer",
        org: "Apogee Instruments",
      description: "I develop calibration software for sensors such as spectroradiometers, pyranometers, and greenhouse sensors, as well as scientific applications that enable researchers to get the most from their data."
      },
      {
        dates: "2018 – 2023",
        role: "Japanese IP Translator",
        org: "Questel · Remote",
        description: "Before diving into the world of software engineering, I worked as a Japanese IP translator, translating patent applications and other intellectual property documents from Japanese to English."
      }
    ],

    school: [
      {
        dates: "2026 – Present",
        role: "Research Assistant",
        org: "HiDAM Lab · Utah State University",
        description: "Predicting solar energetic particle events from multivariate time series using triplet loss and metric learning."
      },
      {
        dates: "2026 – Present",
        role: "M.S. in Computer Science",
        org: "Utah State University",
        description: "Focusing on machine learning and data analysis for environmental sensing and space weather prediction. Anticipated graduation in 2028."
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
      title: "Triplet Loss for Solar Energetic Particle Prediction",
      note: "Solar energetic particle events release high-energy protons that can damage spacecraft, endanger astronauts, and disrupt communications, making early prediction important in space weather research. SEP prediction from multivariate time series is hampered by extreme class imbalance, with SEP windows making up less than one percent of a dataset spanning 1998 to 2013. Imbalance of this kind is usually addressed by resampling, augmenting, or cleaning the data, while metric learning has received limited attention for SEP prediction.",
      meta: "2026 · Under Review",
      url: "https://github.com/brocklarson/SEP_Triplet_Loss"   // TODO: Update with a static site once built
    },
  ],

  /* ------------------------------------------------------------------------
     Projects.
     image:    path to a phone screenshot -> large row with a phone mockup
               (add imageAlt to describe it). Without it, the entry is a grid card.
     mockup:   true if the image already includes the phone(s), on a transparent background
     linkLabel: text of the link on a screenshot row.
     featured: true  -> bigger card (use it on one, ideally the first)
     wide:     true  -> card spans two columns
     ------------------------------------------------------------------------ */
  projects: [
    {
      title: "Apogee Connect",
      description: "Solo developer on a mobile app for Apogee Instruments' Bluetooth devices. It enables real-time data visualization with interactive graphs for getting the most out of your data. Seamlessly record and export your data to a CSV, configure your device settings, setup field data collection, and monitor key metrics at a glance.",
      stack: "iOS · Android · Bluetooth",
      url: "",
      linkLabel: "View on the App Store",
      image: "assets/img/apogee-connect.webp",
      mockup: true,
      imageAlt: "Two phones running Apogee Connect: greenhouse temperature and humidity charts, and live sensor readings"
    },
    {
      title: "Spectroradiometer Calibrator",
      description: "High-frequency spectroradiometer calibration system utilizing multivariate regression to model signal drift across temperature and integration time, followed by wavelength-specific radiometric scaling against a reference source to output absolute irradiance.",
      stack: "PySide6 · NumPy · SciPy",
      url: "https://www.apogeeinstruments.com/field-spectroradiometers/",
      featured: true, wide: true
    },
    {
      title: "Home Library",
      description: "A simple, searchable catalog of my personal book collection built for the web.",
      stack: "HTML · CSS · JavaScript · SQL",
      url: "https://library.brocklarson.dev"
    },
  ]
};

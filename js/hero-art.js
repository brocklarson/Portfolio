/* ==========================================================================
   hero-art.js
   The animated graphic under the hero: "channels -> neural network -> forecast".

   The story it tells, left to right:
     1. Labeled input channels (solar wind, an X-ray flare channel, a proton
        channel) stream past a sliding window.
     2. The wires from the channels grow into a small neural network, then the
        network's layers grow one at a time. This is all driven by the window's
        position, so the picture builds as the window moves.
     3. Once the window sees the flare, the flare and proton channels (and the
        network paths they feed) light up, and the predicted probability of a
        solar energetic particle event climbs in the panel on the right.

   None of this is real data. Every line is generated from a fixed random seed,
   so the picture is identical on every visit.

   HOW TO TWEAK IT
     - Channels (labels, order, wire brightness): the CHANNELS list below.
     - Network size: HIDDEN_LAYERS.        - Where the flare happens: FLARE_AT.
     - How long it runs: DURATION.         - Replay: click the graphic.
     - Colors and line weights: the .ha-* rules in css/hero.css.

   HOW IT'S BUILT
     build...()  functions create the SVG pieces once.
     render(p)   is called every frame with p = 0..1 (progress through the
                 animation) and only changes attributes: opacities, line
                 lengths, clip widths. Nothing is created while it plays.
   ========================================================================== */
window.Site = window.Site || {};

Site.heroArt = (function () {

  /* ------------------------------------------------------------------------
     Settings you might want to change
     ------------------------------------------------------------------------ */

  // One entry per input channel, top to bottom.
  //   kind:  "wind"   noisy background signal
  //          "flare"  quiet, then a sharp spike and slow decay (X-ray flux)
  //          "proton" quiet, then a step up that plateaus (particle flux)
  //   wire:  how brightly this channel's wire into the network lights up once
  //          the flare is seen (0..1). Think of it as a made-up feature importance.
  var CHANNELS = [
    { label: "V",  kind: "wind",   wire: 0.50 },
    { label: "Np", kind: "wind",   wire: 0.36 },
    { label: "Tp", kind: "wind",   wire: 0.60 },
    { label: "F",  kind: "wind",   wire: 0.44 },
    { label: "Xl", kind: "flare",  wire: 1.00 },
    { label: "P4", kind: "proton", wire: 0.90 }
  ];

  var HIDDEN_LAYERS = [5, 4];   // nodes in each hidden layer (input and output layers are added for you)
  var SAMPLES = 160;            // points per line
  var FLARE_AT = 112;           // which sample the flare starts on (out of SAMPLES)
  var DURATION = 3.7;           // seconds for the whole animation
  var SEED = 14;                // change this for a different set of squiggles

  /* ------------------------------------------------------------------------
     Layout. Everything is drawn on a 1000 x 340 canvas that the browser scales.
     Left to right: channel labels | lines + window | network | probability panel
     ------------------------------------------------------------------------ */
  var CHART_LEFT = 112, CHART_RIGHT = 480;          // where the lines start and end
  var WINDOW_W = 118;                               // width of the sliding window
  var FIRST_ROW_Y = 42, ROW_GAP = 47;               // vertical position of the first channel and spacing
  var LINE_AMP = 16;                                // how tall a wiggle can be, in pixels
  var NODE_X = [552, 614, 676, 732];                // x position of each network layer
  var NODE_R = 7, OUT_NODE_R = 11;                  // node radii
  var PANEL = { x: 766, y: 52, w: 204, h: 236 };    // the probability panel

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* ========================================================================
     Small helpers
     ======================================================================== */

  // Seeded random numbers, so the "random" lines never change between visits.
  // (This is the small public-domain "mulberry32" generator.)
  function seededRandom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Roughly bell-curve distributed noise (sum of four uniform randoms).
  function gauss(rand) { return (rand() + rand() + rand() + rand() - 2) * 1.7; }

  function clamp(x, lo, hi) { return Math.max(lo === undefined ? 0 : lo, Math.min(hi === undefined ? 1 : hi, x)); }
  function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // How far through the stretch [start, end] is p? Returns 0 before it, 1 after it.
  // This is how each part of the animation gets its own slice of the timeline.
  function between(p, start, end) { return clamp((p - start) / (end - start)); }

  // Tiny SVG helpers: make an element, or change attributes on one.
  function svgEl(tag, attrs, parent) {
    var node = document.createElementNS(SVG_NS, tag);
    setAttrs(node, attrs);
    if (parent) parent.appendChild(node);
    return node;
  }
  function setAttrs(node, attrs) {
    for (var key in attrs) node.setAttribute(key, attrs[key]);
  }
  function addText(parent, text, x, y, className, anchor) {
    var node = svgEl("text", { "class": className || "ha-label", x: x, y: y, "text-anchor": anchor || "middle" }, parent);
    node.textContent = text;
    return node;
  }

  // Turn two arrays of coordinates into an SVG path string ("M x y L x y ...").
  function polyline(xs, ys) {
    var d = "";
    for (var i = 0; i < xs.length; i++) d += (i ? "L" : "M") + xs[i].toFixed(1) + " " + ys[i].toFixed(1);
    return d;
  }

  // A clip rectangle whose width we animate to "reveal" things left to right.
  function addClip(defs, id) {
    var clipPath = svgEl("clipPath", { id: id }, defs);
    return svgEl("rect", { x: 0, y: 0, width: 0, height: 340 }, clipPath);
  }

  /* ========================================================================
     Fake data. Each function returns SAMPLES values, roughly between -1 and 1.
     ======================================================================== */

  // Squash a list of numbers into the range -1..1.
  function normalize(values) {
    var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values);
    return values.map(function (v) { return ((v - lo) / (hi - lo)) * 2 - 1; });
  }

  // Jagged, wandering signal (think solar wind speed or density).
  function makeWind(rand) {
    var drift = 0, out = [];
    for (var i = 0; i < SAMPLES; i++) {
      drift = 0.94 * drift + 0.3 * gauss(rand);
      out.push(drift + 0.4 * gauss(rand) + 0.15 * Math.sin(i / 3.2 + rand()));
    }
    return normalize(out);
  }

  // X-ray flux: a couple of small bumps, then a sharp flare that decays.
  function makeFlare(rand) {
    var out = [], drift = 0;
    for (var i = 0; i < SAMPLES; i++) {
      var t = i - FLARE_AT;                                   // time since the flare started
      drift = 0.85 * drift + 0.15 * gauss(rand);
      var bumps = 0.35 * Math.exp(-Math.pow((i - FLARE_AT * 0.38) / 7, 2)) +
                  0.28 * Math.exp(-Math.pow((i - FLARE_AT * 0.66) / 4, 2));
      var spike = t > 0 ? Math.exp(-t / 13) * (1 - Math.exp(-t / 1.3)) * 1.7 : 0;
      out.push(clamp(-0.6 + bumps + 0.25 * drift + 0.05 * gauss(rand) + spike, -1, 1));
    }
    return out;
  }

  // Proton flux: flat and quiet, then a fast step up shortly after the flare.
  function makeProton(rand, delay) {
    var out = [];
    for (var i = 0; i < SAMPLES; i++) {
      var t = i - (FLARE_AT + delay);                         // time since the protons arrived
      var rise = t > 0
        ? (1 - Math.exp(-t / 4)) * 1.62 * (0.9 + 0.1 * Math.exp(-t / 40)) * Math.exp(-Math.max(0, t - 36) / 120)
        : 0;
      out.push(clamp(-0.78 + 0.06 * gauss(rand) + 0.035 * Math.sin(i * 1.9) + rise, -1, 1));
    }
    return out;
  }

  /* ========================================================================
     The drawing. build() creates everything and returns its render(p) function.
     ======================================================================== */

  function build(svg) {
    var rand = seededRandom(SEED);
    var defs = svgEl("defs", {}, svg);

    // Clip rectangles that get wider as the window moves. Anything clipped by one of
    // them is "revealed" left to right.
    var revealClip = addClip(defs, "ha-clip-reveal");   // every line, up to the window's right edge
    var windowClip = addClip(defs, "ha-clip-window");   // just the stretch inside the window
    var panelClip  = addClip(defs, "ha-clip-panel");    // the probability curve

    // Order matters here: it is both the drawing order (later = on top) and the
    // order the random numbers are drawn in (so the squiggles stay the same).
    var channels = buildChannels(svg, rand);
    var slidingWindow = svgEl("rect", {
      "class": "ha-win", y: 8, rx: 10, width: WINDOW_W,
      height: FIRST_ROW_Y + (CHANNELS.length - 1) * ROW_GAP + 20
    }, svg);
    var network = buildNetwork(svg, rand, channels);
    var panel = buildPanel(svg, rand, panelClip);

    // Where along the chart the flare sits. Once the window's right edge passes
    // this, the model "sees" the flare and things light up.
    var flareX = CHART_LEFT + (CHART_RIGHT - CHART_LEFT) * FLARE_AT / (SAMPLES - 1);

    // Called every frame with p = 0..1.
    function render(p) {
      // u = how far the window has travelled (0 at the start, 1 at the right end).
      var u = easeInOut(between(p, 0.06, 0.86));
      var edge = CHART_LEFT + WINDOW_W + (CHART_RIGHT - CHART_LEFT - WINDOW_W) * u;   // window's right edge

      // The window slides, and the lines are revealed up to its right edge.
      setAttrs(slidingWindow, { x: edge - WINDOW_W, opacity: between(p, 0.03, 0.1) });
      revealClip.setAttribute("width", edge);
      windowClip.setAttribute("x", edge - WINDOW_W);
      windowClip.setAttribute("width", WINDOW_W);

      // "seen" goes from 0 to 1 as the window's right edge passes the flare.
      var seen = sigmoid((edge - flareX - 6) / 14);

      // The model's probability for wherever the window currently is.
      var sample = Math.round(clamp((edge - CHART_LEFT) / (CHART_RIGHT - CHART_LEFT)) * (SAMPLES - 1));
      var probability = panel.probabilities[sample];

      // The network grows in stages as the window travels. Each stage is a slice [from, to] of u.
      function stage(from, to) { return easeInOut(between(u, from, to)); }
      var growth = {
        wires: stage(0.08, 0.30),                                            // channel wires into the input nodes
        layers: [stage(0.26, 0.48), stage(0.44, 0.66), stage(0.62, 0.84)],   // edges between each pair of layers
        link: stage(0.80, 0.95)                                              // output node to the panel
      };
      // A layer's nodes appear once the lines leading into it have nearly finished growing.
      var nodeVisible = [growth.wires].concat(growth.layers).map(function (g) {
        return easeInOut(between(g, 0.8, 1));
      });

      channels.update(seen);
      network.update(growth, nodeVisible, probability);
      panel.update(sample, probability);
    }

    return { duration: DURATION, render: render };
  }

  /* ---------- The input channels: labels, lines, and the window highlight ---------- */
  function buildChannels(svg, rand) {
    var inputActivation = [];   // how lit-up each channel's wire is; the network reads this
    var rows = CHANNELS.map(function (channel, k) {
      var y = FIRST_ROW_Y + k * ROW_GAP;
      var values = channel.kind === "wind" ? makeWind(rand)
                 : channel.kind === "flare" ? makeFlare(rand)
                 : makeProton(rand, 8);
      var tall = channel.kind === "wind" ? 1 : 1.35;           // flare/proton lines are drawn a bit taller
      var xs = [], ys = [];
      for (var i = 0; i < SAMPLES; i++) {
        xs.push(CHART_LEFT + (CHART_RIGHT - CHART_LEFT) * i / (SAMPLES - 1));
        ys.push(y - values[i] * LINE_AMP * tall);
      }
      return {
        channel: channel, y: y, path: polyline(xs, ys),
        // How bright the accent-colored line gets inside the window: wind stays subtle,
        // flare and proton glow strongly once the flare is seen.
        quiet: channel.kind === "wind" ? 0.18 : 0.3,
        glow:  channel.kind === "wind" ? 0.3 : channel.kind === "flare" ? 1 : 0.85
      };
    });

    // Label chips on the left and a faint baseline under each line.
    rows.forEach(function (row) {
      svgEl("rect", { "class": "ha-pill", x: 22, y: row.y - 11, width: 54, height: 22, rx: 11 }, svg);
      addText(svg, row.channel.label, 49, row.y + 4);
      svgEl("line", { "class": "ha-rule", x1: CHART_LEFT, x2: CHART_RIGHT, y1: row.y + 21, y2: row.y + 21 }, svg);
    });

    // Two copies of every line: a neutral one everywhere the window has been, and an
    // accent-colored one that only shows inside the window (that's what makes it glow).
    var neutralGroup = svgEl("g", { "clip-path": "url(#ha-clip-reveal)" }, svg);
    var glowGroup = svgEl("g", { "clip-path": "url(#ha-clip-window)" }, svg);
    rows.forEach(function (row) {
      svgEl("path", { "class": "ha-xray ha-chan", d: row.path }, neutralGroup);
      row.glowLine = svgEl("path", { "class": "ha-pline ha-chan", d: row.path, opacity: 0 }, glowGroup);
    });

    return {
      rows: rows,
      inputActivation: inputActivation,
      // seen: 0..1, how much of the flare the window has taken in.
      update: function (seen) {
        rows.forEach(function (row, k) {
          row.glowLine.setAttribute("opacity", (row.quiet + (row.glow - row.quiet) * seen).toFixed(2));
          inputActivation[k] = 0.14 + (row.channel.wire - 0.14) * seen;
        });
      }
    };
  }

  /* ---------- The neural network ---------- */
  function buildNetwork(svg, rand, channels) {
    var layerSizes = [CHANNELS.length].concat(HIDDEN_LAYERS, [1]);
    var middleY = FIRST_ROW_Y + ((CHANNELS.length - 1) / 2) * ROW_GAP;

    // Work out where every node goes. The input nodes line up with the channels;
    // the other layers are spread evenly around the middle.
    var nodes = layerSizes.map(function (size, layer) {
      var layerNodes = [];
      for (var q = 0; q < size; q++) {
        var y = layer === 0 ? channels.rows[q].y
              : size === 1 ? middleY
              : middleY + (q - (size - 1) / 2) * (layer === 1 ? 46 : 44);
        layerNodes.push({ x: NODE_X[layer], y: y, activation: 0 });
      }
      return layerNodes;
    });

    // Edges: every node connects to every node in the next layer. Each has a fixed
    // random weight, used only to make some connections look stronger than others.
    var edges = [];
    for (var layer = 0; layer < nodes.length - 1; layer++) {
      nodes[layer].forEach(function (from, fromIndex) {
        nodes[layer + 1].forEach(function (to, toIndex) {
          var x = from.x, y = from.y;
          edges.push({
            layer: layer, from: from, to: to, fromIndex: fromIndex, toIndex: toIndex,
            weight: 0.25 + 0.75 * rand(),
            base: svgEl("line", { "class": "ha-edge-base", x1: x, y1: y, x2: x, y2: y }, svg),            // grey line that grows
            glow: svgEl("line", { "class": "ha-edge", x1: x, y1: y, x2: x, y2: y, opacity: 0 }, svg)      // accent line on top
          });
        });
      });
    }

    // Wires from each channel's chart into its input node.
    var wires = channels.rows.map(function (row) {
      var d = "M" + (CHART_RIGHT + 6) + " " + row.y + "L" + (NODE_X[0] - NODE_R) + " " + row.y;
      // pathLength=1 lets us "grow" a line by animating one dash offset from 1 down to 0.
      return {
        base: svgEl("path", { "class": "ha-wire", d: d, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1 }, svg),
        glow: svgEl("path", { "class": "ha-wire ha-wire--on", d: d, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, opacity: 0 }, svg)
      };
    });

    // Nodes (drawn after the lines so they sit on top). Each gets a plain circle
    // and an accent-filled circle whose opacity is its activation.
    nodes.forEach(function (layerNodes, layer) {
      var r = layer === nodes.length - 1 ? OUT_NODE_R : NODE_R;
      layerNodes.forEach(function (node) {
        node.base = svgEl("circle", { "class": "ha-node", cx: node.x, cy: node.y, r: r, opacity: 0 }, svg);
        node.glow = svgEl("circle", { "class": "ha-node ha-node--on", cx: node.x, cy: node.y, r: r, opacity: 0 }, svg);
      });
    });

    var caption = addText(svg, "model", (NODE_X[0] + NODE_X[3]) / 2, FIRST_ROW_Y + (CHANNELS.length - 1) * ROW_GAP + 38);
    caption.setAttribute("opacity", 0);

    // The short line from the output node to the probability panel.
    var outputX = NODE_X[3] + OUT_NODE_R;
    var link = svgEl("line", { "class": "ha-link", x1: outputX, x2: outputX, y1: middleY, y2: middleY }, svg);

    return {
      // growth: how far along each set of lines is (0..1). nodeVisible: per layer, 0..1.
      update: function (growth, nodeVisible, probability) {
        // Wires from the channels.
        wires.forEach(function (wire, k) {
          var a = channels.inputActivation[k];
          wire.base.setAttribute("stroke-dashoffset", (1 - growth.wires).toFixed(3));
          wire.glow.setAttribute("stroke-dashoffset", (1 - growth.wires).toFixed(3));
          wire.glow.setAttribute("opacity", a.toFixed(2));
          nodes[0][k].activation = a;
        });

        // Push activation forward one layer at a time. A node's activation is a weighted
        // average of the nodes feeding it (the output node just shows the probability).
        var sums = nodes.map(function (layerNodes) { return layerNodes.map(function () { return [0, 0]; }); });
        edges.forEach(function (e) {
          var total = sums[e.layer + 1][e.toIndex];
          total[0] += e.weight * e.from.activation;
          total[1] += e.weight;
        });
        for (var layer = 1; layer < nodes.length; layer++) {
          nodes[layer].forEach(function (node, j) {
            node.activation = layer === nodes.length - 1 ? probability
                                                         : clamp(1.25 * sums[layer][j][0] / sums[layer][j][1]);
          });
        }

        // Edges grow from their source node toward their target as their layer's stage progresses.
        edges.forEach(function (e) {
          var g = growth.layers[e.layer];
          var x2 = e.from.x + (e.to.x - e.from.x) * g, y2 = e.from.y + (e.to.y - e.from.y) * g;
          setAttrs(e.base, { x2: x2, y2: y2 });
          var strength = 0.05 + 0.75 * e.weight * e.from.activation * Math.max(0.25, e.to.activation);
          setAttrs(e.glow, { x2: x2, y2: y2, opacity: strength.toFixed(3) });
        });

        // Nodes fade in as their lines arrive, and fill with accent color as they activate.
        nodes.forEach(function (layerNodes, layer) {
          layerNodes.forEach(function (node) {
            node.base.setAttribute("opacity", nodeVisible[layer].toFixed(2));
            node.glow.setAttribute("opacity", (node.activation * 0.95 * nodeVisible[layer]).toFixed(2));
          });
        });

        caption.setAttribute("opacity", nodeVisible[3].toFixed(2));
        link.setAttribute("x2", outputX + (PANEL.x - outputX) * growth.link);
      }
    };
  }

  /* ---------- The probability panel on the right ---------- */
  function buildPanel(svg, rand, clipRect) {
    svgEl("rect", { "class": "ha-box", x: PANEL.x, y: PANEL.y, width: PANEL.w, height: PANEL.h, rx: 14 }, svg);
    addText(svg, "P(SEP)", PANEL.x + 16, PANEL.y + 28, "ha-label", "start");
    var readout = addText(svg, "6%", PANEL.x + PANEL.w - 16, PANEL.y + 32, "ha-readout", "end");

    // The model's made-up probability over time: low, then a smooth jump after the flare.
    var left = PANEL.x + 16, right = PANEL.x + PANEL.w - 16;
    var bottom = PANEL.y + PANEL.h - 22, height = 132;
    var probabilities = [], xs = [], ys = [];
    for (var i = 0; i < SAMPLES; i++) {
      var value = clamp(0.06 + 0.012 * gauss(rand) + 0.86 * sigmoid((i - FLARE_AT - 12) / 6), 0.02, 0.97);
      probabilities.push(value);
      xs.push(left + (right - left) * i / (SAMPLES - 1));
      ys.push(bottom - value * height);
    }
    svgEl("line", { "class": "ha-rule", x1: left, x2: right, y1: bottom - 0.5 * height, y2: bottom - 0.5 * height }, svg);   // 50% line
    svgEl("line", { "class": "ha-rule", x1: left, x2: right, y1: bottom + 6, y2: bottom + 6 }, svg);                           // baseline
    var curveGroup = svgEl("g", { "clip-path": "url(#ha-clip-panel)" }, svg);
    svgEl("path", { "class": "ha-prob", d: polyline(xs, ys) }, curveGroup);

    return {
      probabilities: probabilities,
      // Reveal the curve up to the current sample and update the percentage text.
      update: function (sample, probability) {
        clipRect.setAttribute("width", left + (right - left) * sample / (SAMPLES - 1));
        readout.textContent = Math.round(probability * 100) + "%";
      }
    };
  }

  /* ========================================================================
     Playing the animation
     ======================================================================== */

  var svg, scene, frameRequest = 0, startTime = 0;
  var reducedMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onFrame(now) {
    var elapsed = (now - startTime) / 1000;
    var p = Math.min(1, elapsed / scene.duration);
    scene.render(p);
    frameRequest = p < 1 ? requestAnimationFrame(onFrame) : 0;
  }

  function play() {
    cancelAnimationFrame(frameRequest);
    if (reducedMotion) { scene.render(1); return; }          // no animation: show the finished picture
    scene.render(0);
    startTime = performance.now();
    frameRequest = requestAnimationFrame(onFrame);
  }

  function init() {
    svg = document.getElementById("hero-art");
    if (!svg) return;
    scene = build(svg);
    scene.render(0);                                         // draw the empty first frame right away
    svg.addEventListener("click", play);                     // click the graphic to replay it

    // Start when the graphic scrolls into view, so it isn't wasted below the fold.
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { observer.disconnect(); play(); }
      }, { threshold: 0.35 });
      observer.observe(svg);
    } else {
      play();
    }
  }

  // Jump to a moment in the animation (0..1). Handy for taking screenshots.
  function seek(p) { cancelAnimationFrame(frameRequest); scene.render(p); }

  return { init: init, seek: seek };
})();

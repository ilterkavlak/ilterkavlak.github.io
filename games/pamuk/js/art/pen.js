// The drawing helpers every picture uses. A picture is a function (options) → SVG markup, registered with its
// size; gradients are shared by the whole page and made the first time a colour pair is asked for.
(function (P) {
  'use strict';

  var gradients = {};
  var defs = null;

  function gradient(kind, colours, attributes) {
    var id = 'g-' + kind + '-' + colours.join('-').replace(/[^\w-]/g, '');
    if (!gradients[id]) {
      var stops = colours.map(function (colour, i) {
        var part = colour.split('/');
        return '<stop offset="' + i / (colours.length - 1) + '" stop-color="' + part[0] + '"' +
          (part[1] ? ' stop-opacity="' + part[1] + '"' : '') + '/>';
      }).join('');
      gradients[id] = '<' + kind + 'Gradient id="' + id + '" ' + attributes + '>' + stops + '</' + kind + 'Gradient>';
      if (defs) defs.insertAdjacentHTML('beforeend', gradients[id]);
    }
    return 'url(#' + id + ')';
  }

  var pen = {
    /** Top to bottom; a colour may carry an opacity: '#ffffff/0.4'. */
    down: function () { return gradient('linear', [].slice.call(arguments), 'x1="0" y1="0" x2="0" y2="1"'); },
    /** A ball lit from the upper left. */
    ball: function () { return gradient('radial', [].slice.call(arguments), 'cx="0.38" cy="0.3" r="0.8"'); },
    /** From the centre out, for light. */
    glow: function () { return gradient('radial', ['glow'].concat([].slice.call(arguments)).slice(1), 'cx="0.5" cy="0.5" r="0.5"'); },
    ellipse: function (x, y, rx, ry, fill, more) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + (more || '') + '/>';
    },
    circle: function (x, y, r, fill, more) { return pen.ellipse(x, y, r, r, fill, more); },
    rect: function (x, y, w, h, r, fill, more) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '" ' + (more || '') + '/>';
    },
    path: function (d, fill, more) { return '<path d="' + d + '" fill="' + fill + '" ' + (more || '') + '/>'; },
    line: function (d, colour, width, more) {
      return '<path d="' + d + '" fill="none" stroke="' + colour + '" stroke-width="' + width +
        '" stroke-linecap="round" stroke-linejoin="round" ' + (more || '') + '/>';
    },
    group: function (transform, markup, name) {
      return '<g' + (transform ? ' transform="' + transform + '"' : '') + (name ? ' class="' + name + '"' : '') + '>' + markup + '</g>';
    },
    shadow: function (x, y, rx, ry) { return pen.ellipse(x, y, rx, ry || rx * 0.16, '#2b3a55', 'opacity="0.16"'); },
    shine: function (x, y, rx, ry, turn) {
      return pen.ellipse(x, y, rx, ry, '#ffffff', 'opacity="0.35"' + (turn ? ' transform="rotate(' + turn + ' ' + x + ' ' + y + ')"' : ''));
    },
    /** `n` copies round a centre: petals, rays. */
    ring: function (n, x, y, markup, offset) {
      var out = '';
      for (var i = 0; i < n; i++) out += '<g transform="rotate(' + ((offset || 0) + i * 360 / n) + ' ' + x + ' ' + y + ')">' + markup + '</g>';
      return out;
    },

    /** Two eyes, cheeks and a mouth. mood: happy, asleep, sad, wow, eat. `gap` is half the distance between the eyes. */
    face: function (x, y, gap, r, mood, o) {
      o = o || {};
      var ink = o.ink || '#33263b', out = '';
      [-1, 1].forEach(function (side) {
        var ex = x + side * gap;
        if (mood === 'asleep') {
          out += pen.line('M' + (ex - r) + ' ' + y + ' q' + r + ' ' + r * 0.9 + ' ' + 2 * r + ' 0', ink, r * 0.42);
        } else {
          out += '<g class="eye">' + pen.ellipse(ex, y, r * 0.86, r * (mood === 'wow' ? 1.2 : 1.05), ink) +
            pen.circle(ex + r * 0.28, y - r * 0.38, r * 0.34, '#fff') + pen.circle(ex - r * 0.3, y + r * 0.38, r * 0.16, '#fff') + '</g>';
          if (mood === 'sad') out += pen.line('M' + (ex - side * r * 1.1) + ' ' + (y - r * 2) + ' l' + side * r * 1.9 + ' ' + r * 0.7, ink, r * 0.3);
        }
        if (o.cheeks !== null) out += pen.ellipse(x + side * (gap + r * 1.15), y + r * 1.75, r * 0.95, r * 0.62, o.cheeks || '#ff8fa3', 'opacity="0.55"');
      });
      var my = y + r * (o.drop || 2.1), w = r * 0.95;
      if (mood === 'sad') out += pen.line('M' + (x - w) + ' ' + (my + r * 0.5) + ' q' + w + ' ' + -r * 0.9 + ' ' + 2 * w + ' 0', ink, r * 0.3) +
        pen.path('M' + (x + gap + r * 0.3) + ' ' + (y + r * 1.4) + ' q' + r * 0.9 + ' ' + r * 1.3 + ' 0 ' + r * 1.7 + ' q' + -r * 0.9 + ' ' + -r * 0.4 + ' 0 ' + -r * 1.7, '#6cc5f5');
      else if (mood === 'wow' || mood === 'eat') out += pen.ellipse(x, my + r * 0.4, r * 0.62, r * 0.75, '#8c2f45') + pen.ellipse(x, my + r * 0.75, r * 0.4, r * 0.32, '#ff8fa3');
      else if (mood === 'asleep') out += pen.ellipse(x, my + r * 0.3, r * 0.3, r * 0.26, '#8c2f45');
      else out += pen.line('M' + (x - w) + ' ' + my + ' q' + w * 0.5 + ' ' + r * 0.75 + ' ' + w + ' 0 q' + w * 0.5 + ' ' + r * 0.75 + ' ' + w + ' 0', ink, r * 0.3);
      return out;
    }
  };

  P.pen = pen;
  P.pictures = {};

  /** Registers a picture: its name, its own width and height, and what draws it. */
  P.picture = function (name, width, height, draw) {
    P.pictures[name] = { width: width, height: height, draw: draw };
  };

  P.svg = function (name, options) {
    var picture = P.pictures[name];
    if (!picture) throw new Error('No picture named ' + name);
    return '<svg viewBox="0 0 ' + picture.width + ' ' + picture.height + '" aria-hidden="true" focusable="false">' +
      picture.draw(options || {}) + '</svg>';
  };

  /** Puts the shared gradients in the page; pictures drawn before or after find them. */
  P.useGradients = function (doc) {
    var svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    defs = doc.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = Object.keys(gradients).map(function (id) { return gradients[id]; }).join('');
    svg.appendChild(defs);
    doc.body.insertBefore(svg, doc.body.firstChild);
  };
})(globalThis.P = globalThis.P || {});

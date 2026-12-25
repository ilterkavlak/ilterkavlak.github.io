// Draws a Scene with WebGL: every visible sprite by global z (SpriteKit's ignoresSiblingOrder), batched by
// texture. One shader does SpriteKit's colorize and the night shade: shaded sprites are multiplied by the
// scene's `nightTint` × 2, lights (a node or ancestor with userData.light) are not.
(function (M) {
  'use strict';

  var VERT = [
    'attribute vec2 a_pos; attribute vec2 a_uv; attribute vec4 a_color; attribute vec2 a_mode;',
    'varying vec2 v_uv; varying vec4 v_color; varying vec2 v_mode;',
    'void main() { v_uv = a_uv; v_color = a_color; v_mode = a_mode; gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');
  // v_color: rgb = colorize colour, a = colorBlendFactor. v_mode: x = alpha, y = 1 when shaded at night.
  var FRAG = [
    'precision mediump float;',
    'uniform sampler2D u_tex; uniform vec3 u_tint;',
    'varying vec2 v_uv; varying vec4 v_color; varying vec2 v_mode;',
    'void main() {',
    '  vec4 t = texture2D(u_tex, v_uv);',
    '  vec3 rgb = mix(t.rgb, v_color.rgb * t.a, v_color.a);',
    '  rgb = mix(rgb, min(rgb * u_tint * 2.0, vec3(t.a)), v_mode.y);',
    '  gl_FragColor = vec4(rgb, t.a) * v_mode.x;',
    '}'
  ].join('\n');

  var FLOATS = 10, MAX_QUADS = 4096;

  function Renderer(canvas) {
    this.canvas = canvas;
    // No MSAA: every sprite is a textured quad whose drawing already has soft edges, so it only costs battery.
    var attrs = {
      alpha: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power'
    };
    var gl = canvas.getContext('webgl2', attrs);
    this.isWebGL2 = !!gl;
    gl = gl || canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    if (!gl) throw new Error('WebGL is not available');
    this.gl = gl;
    this.pixelRatio = 1;
    this.visibleCount = 0;
    /** Counts the lost contexts: a texture uploaded before the last one is gone. */
    this.generation = 0;
    this.list = [];
    this.setUp();
  }

  function link(gl, vs, fs) {
    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function setFilter(gl, mipmaps) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  Renderer.prototype = {
    /** The shader, buffers and state; run again when the browser gives back a lost context. */
    setUp: function () {
      var gl = this.gl;
      this.program = link(gl, VERT, FRAG);
      gl.useProgram(this.program);
      this.loc = {
        pos: gl.getAttribLocation(this.program, 'a_pos'), uv: gl.getAttribLocation(this.program, 'a_uv'),
        color: gl.getAttribLocation(this.program, 'a_color'), mode: gl.getAttribLocation(this.program, 'a_mode'),
        tex: gl.getUniformLocation(this.program, 'u_tex'), tint: gl.getUniformLocation(this.program, 'u_tint')
      };
      this.data = new Float32Array(MAX_QUADS * 4 * FLOATS);
      this.vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
      var indices = new Uint16Array(MAX_QUADS * 6);
      for (var i = 0; i < MAX_QUADS; i++) {
        indices.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
      }
      this.ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      var stride = FLOATS * 4;
      gl.enableVertexAttribArray(this.loc.pos); gl.vertexAttribPointer(this.loc.pos, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this.loc.uv); gl.vertexAttribPointer(this.loc.uv, 2, gl.FLOAT, false, stride, 8);
      gl.enableVertexAttribArray(this.loc.color); gl.vertexAttribPointer(this.loc.color, 4, gl.FLOAT, false, stride, 16);
      gl.enableVertexAttribArray(this.loc.mode); gl.vertexAttribPointer(this.loc.mode, 2, gl.FLOAT, false, stride, 32);
      gl.uniform1i(this.loc.tex, 0);
      gl.enable(gl.BLEND);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      this.white = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.white);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      setFilter(gl, false);
    },

    /** After `webglcontextrestored`: everything on the GPU is gone, the drawings are kept. */
    restore: function () {
      this.generation += 1;
      this.setUp();
    },

    /**
     * Sizes the drawing buffer to the canvas's CSS size × device pixel ratio, capped at 1.5: on a 2× iPad that
     * fills 44% fewer pixels a frame, and the 2× textures still scale down cleanly.
     */
    resize: function (cssWidth, cssHeight, ratio) {
      this.pixelRatio = Math.min(1.5, ratio || 1);
      var w = Math.max(1, Math.round(cssWidth * this.pixelRatio)), h = Math.max(1, Math.round(cssHeight * this.pixelRatio));
      if (this.canvas.width !== w) this.canvas.width = w;
      if (this.canvas.height !== h) this.canvas.height = h;
    },

    upload: function (texture) {
      var gl = this.gl;
      var t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture.canvas);
      var pow2 = isPow2(texture.canvas.width) && isPow2(texture.canvas.height);
      var mip = this.isWebGL2 || pow2;
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      setFilter(gl, mip);
      texture.glTexture = t;
      texture.generation = this.generation;
      texture.uMax = texture.size.width * texture.scale / texture.canvas.width;
      texture.vMax = texture.size.height * texture.scale / texture.canvas.height;
    },

    /** Draws `scene` as seen by its camera, in a view of the scene's size (points). */
    render: function (scene) {
      var gl = this.gl, vw = scene.size.width, vh = scene.size.height;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      var bg = scene.backgroundColor;
      gl.clearColor(bg[0], bg[1], bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      var cam = scene.camera, cx = cam ? cam.position.x : vw / 2, cy = cam ? cam.position.y : vh / 2;
      var cs = cam ? cam.xScale : 1;
      // World → clip space.
      var sx = 2 / (vw * cs), sy = 2 / (vh * cs), ox = -cx * sx, oy = -cy * sy;
      var view = M.rect(cx - vw * cs / 2, cy - vh * cs / 2, vw * cs, vh * cs);
      var list = this.list;
      list.length = 0;
      collect(scene, 1, 0, 0, 1, 0, 0, 0, 1, false, null, list, view);
      for (var i = 0; i < list.length; i++) list[i].order = i;
      list.sort(function (a, b) { return a.z - b.z || a.order - b.order; });
      this.visibleCount = list.length;

      var tint = scene.nightTint || [0.5, 0.5, 0.5];
      gl.uniform3f(this.loc.tint, tint[0], tint[1], tint[2]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
      gl.activeTexture(gl.TEXTURE0);

      var data = this.data, quads = 0, batchTex = null, batchBlend = null, batchClip = undefined;
      var self = this, px = this.canvas.width / vw, py = this.canvas.height / vh;
      function flush() {
        if (!quads) return;
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, quads * 4 * FLOATS));
        gl.drawElements(gl.TRIANGLES, quads * 6, gl.UNSIGNED_SHORT, 0);
        quads = 0;
      }
      for (var k = 0; k < list.length; k++) {
        var d = list[k], s = d.sprite, tex = s.texture;
        if (tex && (!tex.glTexture || tex.generation !== this.generation)) {
          if (!tex.canvas) continue;
          flush();
          self.upload(tex);
          batchTex = null;
        }
        var glTex = tex ? tex.glTexture : self.white;
        if (glTex !== batchTex || s.blendMode !== batchBlend || d.clip !== batchClip) {
          flush();
          if (glTex !== batchTex) { gl.bindTexture(gl.TEXTURE_2D, glTex); batchTex = glTex; }
          if (s.blendMode !== batchBlend) {
            if (s.blendMode === 'add') gl.blendFunc(gl.ONE, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            batchBlend = s.blendMode;
          }
          if (d.clip !== batchClip) {
            if (d.clip) {
              gl.enable(gl.SCISSOR_TEST);
              var c = d.clip;
              var x0 = Math.floor(((c.minX - view.minX) / cs) * px), y0 = Math.floor(((c.minY - view.minY) / cs) * py);
              var x1 = Math.ceil(((c.maxX - view.minX) / cs) * px), y1 = Math.ceil(((c.maxY - view.minY) / cs) * py);
              gl.scissor(Math.max(0, x0), Math.max(0, y0), Math.max(0, x1 - Math.max(0, x0)), Math.max(0, y1 - Math.max(0, y0)));
            } else {
              gl.disable(gl.SCISSOR_TEST);
            }
            batchClip = d.clip;
          }
        }
        if (quads === MAX_QUADS) flush();
        var w = s.size.width, h = s.size.height, ax = -s.anchorPoint.x * w, ay = -s.anchorPoint.y * h;
        var u1 = tex ? tex.uMax : 1, v1 = tex ? tex.vMax : 1;
        var col = s.color, f = s.colorBlendFactor, alpha = d.alpha;
        if (!tex) alpha *= col[3] === undefined ? 1 : col[3];
        var shade = d.light ? 0 : 1, o = quads * 4 * FLOATS;
        // Corners: bottom-left, bottom-right, top-right, top-left. The texture's first row is its top.
        o = put(data, o, d, ax, ay, sx, sy, ox, oy, 0, v1, col, f, alpha, shade);
        o = put(data, o, d, ax + w, ay, sx, sy, ox, oy, u1, v1, col, f, alpha, shade);
        o = put(data, o, d, ax + w, ay + h, sx, sy, ox, oy, u1, 0, col, f, alpha, shade);
        put(data, o, d, ax, ay + h, sx, sy, ox, oy, 0, 0, col, f, alpha, shade);
        quads += 1;
      }
      flush();
      gl.disable(gl.SCISSOR_TEST);
    }
  };

  function put(data, o, d, x, y, sx, sy, ox, oy, u, v, col, f, alpha, shade) {
    var wx = d.a * x + d.c * y + d.tx, wy = d.b * x + d.d * y + d.ty;
    data[o] = wx * sx + ox; data[o + 1] = wy * sy + oy;
    data[o + 2] = u; data[o + 3] = v;
    data[o + 4] = col[0]; data[o + 5] = col[1]; data[o + 6] = col[2]; data[o + 7] = f;
    data[o + 8] = alpha; data[o + 9] = shade;
    return o + FLOATS;
  }

  function isPow2(n) { return (n & (n - 1)) === 0; }

  /** Walks the tree, composing transforms, and lists the sprites that are shown and in view. */
  function collect(node, a, b, c, d, tx, ty, z, alpha, light, clip, list, view) {
    if (node.isHidden) return;
    alpha *= node.alpha;
    if (alpha <= 0.001 && !(node instanceof M.Scene)) return;
    var isScene = node instanceof M.Scene;
    if (!isScene) {
      var cos = Math.cos(node.zRotation), sin = Math.sin(node.zRotation);
      var la = cos * node.xScale, lb = sin * node.xScale, lc = -sin * node.yScale, ld = cos * node.yScale;
      var px = node.position.x, py = node.position.y;
      var na = a * la + c * lb, nb = b * la + d * lb, nc = a * lc + c * ld, nd = b * lc + d * ld;
      tx = a * px + c * py + tx; ty = b * px + d * py + ty;
      a = na; b = nb; c = nc; d = nd;
      z += node.zPosition;
    }
    if (node.userData && node.userData.light) light = true;
    if (node instanceof M.CropNode && node.maskRect) {
      var m = node.maskRect, xs = [], ys = [];
      [[m.minX, m.minY], [m.maxX, m.minY], [m.minX, m.maxY], [m.maxX, m.maxY]].forEach(function (p) {
        xs.push(a * p[0] + c * p[1] + tx); ys.push(b * p[0] + d * p[1] + ty);
      });
      var r = M.rect(Math.min.apply(null, xs), Math.min.apply(null, ys), 0, 0);
      r = M.rect(r.x, r.y, Math.max.apply(null, xs) - r.x, Math.max.apply(null, ys) - r.y);
      clip = clip ? clip.intersection(r) : r;
    }
    if (node instanceof M.Sprite && node.size.width > 0 && node.size.height > 0) {
      var w = node.size.width, h = node.size.height, x0 = -node.anchorPoint.x * w, y0 = -node.anchorPoint.y * h;
      var ex = Math.abs(a * w) + Math.abs(c * h), ey = Math.abs(b * w) + Math.abs(d * h);
      var cxw = a * (x0 + w / 2) + c * (y0 + h / 2) + tx, cyw = b * (x0 + w / 2) + d * (y0 + h / 2) + ty;
      if (cxw + ex / 2 >= view.minX && cxw - ex / 2 <= view.maxX && cyw + ey / 2 >= view.minY && cyw - ey / 2 <= view.maxY) {
        list.push({ sprite: node, a: a, b: b, c: c, d: d, tx: tx, ty: ty, z: z, alpha: alpha, light: light, clip: clip, order: 0 });
      }
    }
    var kids = node.children;
    for (var i = 0; i < kids.length; i++) collect(kids[i], a, b, c, d, tx, ty, z, alpha, light, clip, list, view);
  }

  M.Renderer = Renderer;
})(globalThis.M);

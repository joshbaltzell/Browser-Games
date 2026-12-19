// A Patch of Sky: a deep-zoom scale toy on NASA's Roman Space Telescope image of Abell 3128.
// Classic script, no dependencies. The image is never stored here: tiles stream from
// STScI's public Deep Zoom pyramid. That server only grants CORS to STScI's own viewer, so tiles
// load as plain <img> and are drawn to canvases we never read back (a tainted canvas is fine).
//
// Look: the whole sky is an ordinary, procedurally generated star field you can zoom anywhere.
// Roman's slice is the one place with real high-res data. It fades in as you zoom closer, and its
// edges are feathered by a soft mask so the mosaic's stepped outline and black border never show.
(function () {
  'use strict';

  // ===== The image =====================================================================
  // Manifest: https://stsci-opo.org/STScI-01M8G3A09A2C9YBP30DJNDAQNK/manifest.dzi
  // Inlined because fetching it would need CORS. Format jpg, TileSize 256, Overlap 1.
  var TILE_BASE = 'https://stsci-opo.org/STScI-01M8G3A09A2C9YBP30DJNDAQNK/manifest_files/';
  var IMG_W = 31000, IMG_H = 21000, TILE = 256, MAX_L = 15; // levels 0..15, 15 = full size
  var BASE_L = 10; // 969 x 657 px, 12 tiles: always kept, drawn under everything

  // Outline of the part of the frame that holds data (the rest is black border), measured from
  // NASA's 2000 px preview at 400 px wide: these are 400-px units, x 77.5 = full-size pixels.
  var OUTLINE = [
    [1, 48], [60, 48], [60, 19], [117, 19], [117, 7], [276, 7], [276, 18], [333, 18], [333, 46],
    [391, 46], [391, 266], [292, 266], [292, 238], [233.6, 238], [233.6, 226], [161.6, 226],
    [161.6, 238], [104, 238], [104, 267], [1, 267],
  ];
  var OUTLINE_SCALE = IMG_W / 400;

  // ===== Scale facts =====
  // From the sky coordinates (AVM) embedded in NASA's image, copied from Roman's own data file:
  // 3.021e-5 degrees per pixel, Roman's native ~0.11 arcsec. (NASA's caption says 64x46 arcminutes,
  // but the coordinates, checked against Gaia stars, give about 56x38.)
  var ARCSEC_PX = 3.0211405771072354e-05 * 3600; // ~0.109 arcsec of sky per image pixel
  var LY_PX = 800e6 * ARCSEC_PX / 206265;        // ~420 light-years per pixel at the cluster's 800 million ly
  var MW_LY = 100000;                   // Milky Way disk, roughly
  var MOON_PX = 31 * 60 / ARCSEC_PX;    // full Moon, about 31 arcminutes across
  var INTRO_SKY_PX = 5 * 3600 / ARCSEC_PX; // the opening view shows about 5 degrees of sky
  var SKY_PATCHES = 70000;              // 41,253 square degrees of sky / Roman's ~0.59 square degrees
  var GALAXIES = 300000;                // NASA: "hundreds of thousands" of galaxies in the frame
  var DEG = 3600 / ARCSEC_PX;           // world pixels per degree of sky
  var HORIZON_Y = IMG_H / 2 + 1.7 * DEG; // a dark treeline sits this far below the patch

  var SKY = 'rgb(12,8,13)'; // the image's own background sky (median, measured), so the slice has no seam

  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Modes =====
  // One page, five toys. 'full' is the whole thing; the others each explain one idea, for a blog post
  // that embeds them one at a time. tools/pack.js bakes the mode into each toy's copy as
  // <html data-mode="...">; locally, ?mode=tour or #tour picks one.
  //   patch: how small is Roman's patch of sky?   zoom: what's in it?   tour: light's long trip
  //   life:  how rare is life?
  var MODES = ['full', 'patch', 'zoom', 'tour', 'life'];
  var MODE = (function () {
    var q = /[?&]mode=(\w+)/.exec(location.search), h = location.hash.slice(1);
    var m = q ? q[1] : MODES.indexOf(h) >= 0 ? h : document.documentElement.getAttribute('data-mode');
    return MODES.indexOf(m) >= 0 ? m : 'full';
  })();
  var EMBED = (function () { try { return window.self !== window.top; } catch (e) { return true; } })() || /[?&]embed\b/.test(location.search);
  document.documentElement.setAttribute('data-mode', MODE);
  if (EMBED) document.documentElement.classList.add('embed');

  // ===== Canvases ======================================================================
  var canvas = document.getElementById('sky');
  var ctx = canvas.getContext('2d');
  var layer = document.createElement('canvas'); // tiles are drawn here, then masked, then faded in
  var lctx = layer.getContext('2d');
  var vw = 0, vh = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    canvas.width = layer.width = Math.round(vw * dpr);
    canvas.height = layer.height = Math.round(vh * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  // ===== Soft-edged mask of the data region ==============================================
  // Built once on our own canvas: fill the outline, pull it in, blur it. Scaled up with bilinear
  // filtering it stays smooth at any zoom.
  var MASK_W = 1024, MASK_H = Math.round(MASK_W * IMG_H / IMG_W), MASK_K = MASK_W / IMG_W;
  var mask = document.createElement('canvas');
  var maskAlpha; // Uint8 alpha per mask pixel, for "are we inside the slice?"
  (function buildMask() {
    mask.width = MASK_W; mask.height = MASK_H;
    var m = mask.getContext('2d');
    m.fillStyle = '#fff';
    m.beginPath();
    OUTLINE.forEach(function (p, i) { var x = p[0] * OUTLINE_SCALE * MASK_K, y = p[1] * OUTLINE_SCALE * MASK_K; if (i) m.lineTo(x, y); else m.moveTo(x, y); });
    m.closePath(); m.fill();
    // Erode: a thick black stroke along the outline eats into the data edge, round corners.
    var ERODE = 62, BLUR = 30; // mask px; ~1880 and ~900 full-size px
    m.globalCompositeOperation = 'destination-out';
    m.lineWidth = ERODE * 2; m.lineJoin = 'round'; m.strokeStyle = '#000'; m.stroke();
    m.globalCompositeOperation = 'source-over';
    var img = m.getImageData(0, 0, MASK_W, MASK_H), a = new Float32Array(MASK_W * MASK_H);
    for (var i = 0; i < a.length; i++) a[i] = img.data[i * 4 + 3];
    // Three box-blur passes each way approximate a Gaussian; no ctx.filter needed (Safari).
    for (var pass = 0; pass < 3; pass++) { boxBlur(a, MASK_W, MASK_H, BLUR, true); boxBlur(a, MASK_W, MASK_H, BLUR, false); }
    maskAlpha = new Uint8ClampedArray(a.length);
    for (var j = 0; j < a.length; j++) {
      var v = a[j] / 255; v = v * v * (3 - 2 * v); // smoothstep: softer start and end of the fade
      maskAlpha[j] = v * 255;
      img.data[j * 4] = img.data[j * 4 + 1] = img.data[j * 4 + 2] = 255; img.data[j * 4 + 3] = maskAlpha[j];
    }
    m.putImageData(img, 0, 0);
  })();
  function boxBlur(a, w, h, r, horiz) {
    var n = horiz ? w : h, lines = horiz ? h : w, buf = new Float32Array(n), d = 2 * r + 1;
    for (var l = 0; l < lines; l++) {
      var idx = function (k) { k = k < 0 ? 0 : k >= n ? n - 1 : k; return horiz ? l * w + k : k * w + l; };
      var sum = 0;
      for (var k = -r; k <= r; k++) sum += a[idx(k)];
      for (var k2 = 0; k2 < n; k2++) { buf[k2] = sum / d; sum += a[idx(k2 + r + 1)] - a[idx(k2 - r)]; }
      for (var k3 = 0; k3 < n; k3++) a[horiz ? l * w + k3 : k3 * w + l] = buf[k3];
    }
  }
  function maskAt(wx, wy) { // 0..1, how much of the real image shows at this world point
    var x = Math.floor(wx * MASK_K), y = Math.floor(wy * MASK_K);
    if (x < 0 || y < 0 || x >= MASK_W || y >= MASK_H) return 0;
    return maskAlpha[y * MASK_W + x] / 255;
  }

  // Summed-area table of the mask, so "how much of the slice is in this rectangle" is four lookups.
  var maskSum = new Float64Array((MASK_W + 1) * (MASK_H + 1));
  for (var my = 0; my < MASK_H; my++) {
    var rowSum = 0;
    for (var mx = 0; mx < MASK_W; mx++) {
      rowSum += maskAlpha[my * MASK_W + mx];
      maskSum[(my + 1) * (MASK_W + 1) + mx + 1] = maskSum[my * (MASK_W + 1) + mx + 1] + rowSum;
    }
  }
  function sliceShare(x0, y0, x1, y1) { // 0..1, the share of the slice inside this world rectangle
    var a = clamp(Math.round(x0 * MASK_K), 0, MASK_W), b = clamp(Math.round(y0 * MASK_K), 0, MASK_H);
    var c = clamp(Math.round(x1 * MASK_K), 0, MASK_W), d = clamp(Math.round(y1 * MASK_K), 0, MASK_H), W = MASK_W + 1;
    return (maskSum[d * W + c] - maskSum[b * W + c] - maskSum[d * W + a] + maskSum[b * W + a]) / maskSum[MASK_H * W + MASK_W];
  }

  // ===== Camera: x, y = world (full-size image) pixel at screen centre; z = CSS px per pixel =====
  var cam = { x: IMG_W / 2, y: IMG_H / 2, z: 1 };
  function fitZ() { // the zoom toy fits the picture's data region to the frame; the others leave a margin
    if (MODE === 'zoom') return Math.min(vw / (DATA_BOX.x1 - DATA_BOX.x0), vh / (DATA_BOX.y1 - DATA_BOX.y0));
    return Math.min(vw / IMG_W, vh / IMG_H) * 0.95;
  }
  function introZ() { return Math.min(vw, vh) / INTRO_SKY_PX; }
  function wideStep() { return step === 'moons' || step === 'allsky'; } // zoomed far out, ground hidden
  function minZ() { if (MODE === 'zoom') return fitZ(); return wideStep() ? Math.min(Math.max(vw, vh) / (60 * DEG), moonsView().z * 0.8) : introZ() * 0.6; }
  var MAX_Z = 1.6; // a bit past native resolution; beyond this it only blurs
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  function toWorld(sx, sy) { return { x: cam.x + (sx - vw / 2) / cam.z, y: cam.y + (sy - vh / 2) / cam.z }; }
  function zoomAt(sx, sy, nz) {
    nz = clamp(nz, minZ(), MAX_Z);
    var w = toWorld(sx, sy);
    cam.z = nz;
    cam.x = w.x - (sx - vw / 2) / nz;
    cam.y = w.y - (sy - vh / 2) / nz;
    clampCenter();
  }
  function clampCenter() {
    if (MODE === 'zoom') { keepInPicture(); return; } // this toy is about the picture: the view never leaves the high-res data
    var groundLimit = wideStep() ? Infinity : HORIZON_Y - 0.25 * vh / cam.z; // keep at least a quarter of the view above the ground
    if (mode === 'story' && step === 'moons') { cam.x = IMG_W / 2; cam.y = HORIZON_Y - (horizonScreenY() - vh / 2) / cam.z; } // horizon held near the bottom
    else if (mode === 'story' && wideStep()) { cam.x = IMG_W / 2; cam.y = IMG_H / 2; } // centred on the patch
    else if (mode === 'story') { // look around a little, but keep the patch nearby
      cam.x = clamp(cam.x, IMG_W / 2 - 1.3 * DEG, IMG_W / 2 + 1.3 * DEG);
      cam.y = clamp(cam.y, IMG_H / 2 - 1.3 * DEG, Math.min(IMG_H / 2 + 0.7 * DEG, groundLimit));
    } else { // free to roam well beyond the slice: the sky goes on
      cam.x = clamp(cam.x, -IMG_W * 1.5, IMG_W * 2.5);
      cam.y = clamp(cam.y, -IMG_H * 2, Math.min(IMG_H * 3, groundLimit));
    }
  }
  // The picture's data region isn't a rectangle (stepped corners, feathered edges), so the zoom toy checks
  // the view's edges against the soft mask itself. If any edge point falls outside the picture, the view
  // slides back toward the picture's middle until it fits; zoomed out too far to fit, it stays centred.
  var INSIDE = 0.6, reach = null; // reach: half the picture's inside width and height, through its middle
  function viewInside(x, y) {
    if (!reach) {
      var c0 = home(), rx = 0, ry = 0;
      while (maskAt(c0.x + rx + 50, c0.y) >= INSIDE && maskAt(c0.x - rx - 50, c0.y) >= INSIDE) rx += 50;
      while (maskAt(c0.x, c0.y + ry + 50) >= INSIDE && maskAt(c0.x, c0.y - ry - 50) >= INSIDE) ry += 50;
      reach = { x: rx, y: ry };
    }
    // Along an axis where the frame is bigger than the picture (a tall phone frame, say), the view stays centred
    // on that axis and only the part of the view the picture can fill is checked, so the other axis still pans.
    var hw = Math.min(vw / 2 / cam.z, reach.x), hh = Math.min(vh / 2 / cam.z, reach.y);
    for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) {
      if (i > 0 && i < 4 && j > 0 && j < 4) continue; // the edges are enough
      if (maskAt(x - hw + i / 2 * hw, y - hh + j / 2 * hh) < INSIDE) return false;
    }
    return true;
  }
  function keepInPicture() {
    var c = home();
    if (viewInside(c.x, c.y)) { // check once so reach is measured
      if (vw / 2 / cam.z >= reach.x) cam.x = c.x;
      if (vh / 2 / cam.z >= reach.y) cam.y = c.y;
    }
    if (viewInside(cam.x, cam.y)) return;
    if (!viewInside(c.x, c.y)) { cam.x = c.x; cam.y = c.y; return; }
    var lo = 0, hi = 1; // fraction of the way back toward the middle
    for (var k = 0; k < 14; k++) { var t = (lo + hi) / 2; if (viewInside(cam.x + (c.x - cam.x) * t, cam.y + (c.y - cam.y) * t)) hi = t; else lo = t; }
    cam.x += (c.x - cam.x) * hi; cam.y += (c.y - cam.y) * hi;
  }
  // How much the real image shows: none when the view is 4+ slices wide, all by 1.6 slices wide.
  function imageAlpha() { return smooth(4, 1.6, vw / cam.z / IMG_W); }

  var zoomGoal = null; // smooth zoom toward {z, sx, sy}
  var flight = null;   // scripted camera move
  function fly(to, dur, done) {
    zoomGoal = null; vel.x = vel.y = 0;
    // A new flight that cuts into one still under way sets off at speed (ease out only): starting again from
    // a standstill each time would keep the camera creeping if the player clicks on quickly.
    flight = { from: { x: cam.x, y: cam.y, z: cam.z }, to: to, t0: performance.now(), dur: reduceMotion ? dur * 0.3 : dur, done: done, ease: flight ? easeOut : ease };
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function home() { return MODE === 'zoom' ? { x: (DATA_BOX.x0 + DATA_BOX.x1) / 2, y: (DATA_BOX.y0 + DATA_BOX.y1) / 2, z: fitZ() } : { x: IMG_W / 2, y: IMG_H / 2, z: fitZ() }; }
  function skyView() { return { x: IMG_W / 2, y: IMG_H / 2, z: introZ() }; }
  // Pulled right back: what you'd see standing outside, looking at the horizon with about 120 degrees
  // of vision from side to side. The horizon sits just above the story card and every bit of sky above it
  // is filled with Moons. A tall frame (a phone held upright) would then reach past the zenith, so there
  // the view stops at about 80 degrees up and is narrower from side to side instead.
  // The sky is drawn flat, one degree the same size everywhere, as a photo of a stretch of horizon would
  // look; that's close near the horizon and a little generous higher up (see moonsCovered).
  var MOONS_FOV_DEG = 120, MOONS_UP_DEG = 80;
  function horizonScreenY() {
    var top = storyEl.getBoundingClientRect().top;
    return clamp(Math.min(vh * 0.82, top - 18), vh * 0.5, vh * 0.9);
  }
  function moonsView() {
    var hs = horizonScreenY(), z = Math.max(vw / (MOONS_FOV_DEG * DEG), hs / (MOONS_UP_DEG * DEG));
    return { x: IMG_W / 2, y: HORIZON_Y - (hs - vh / 2) / z, z: z };
  }

  // ===== Tiles =========================================================================
  var cache = new Map(); // key -> {img, ok, err, used, L}
  var inflight = 0, MAX_INFLIGHT = 10, loadedCount = 0, failCount = 0, frameNo = 0;
  function levelDims(L) { var f = Math.pow(2, MAX_L - L); return { f: f, w: Math.ceil(IMG_W / f), h: Math.ceil(IMG_H / f) }; }
  function tileKey(L, c, r) { return L + '/' + c + '_' + r; }
  function request(L, c, r) {
    var k = tileKey(L, c, r);
    if (cache.has(k)) return true;
    if (inflight >= MAX_INFLIGHT) return false;
    var t = { img: new Image(), ok: false, err: false, used: frameNo, L: L };
    t.img.decoding = 'async';
    t.img.onload = function () { t.ok = true; inflight--; loadedCount++; };
    t.img.onerror = function () { t.err = true; inflight--; failCount++; };
    inflight++;
    t.img.src = TILE_BASE + L + '/' + c + '_' + r + '.jpg';
    cache.set(k, t);
    return true;
  }
  function visibleRange(L) {
    var d = levelDims(L), span = TILE * d.f;
    var x0 = cam.x - vw / 2 / cam.z, x1 = cam.x + vw / 2 / cam.z;
    var y0 = cam.y - vh / 2 / cam.z, y1 = cam.y + vh / 2 / cam.z;
    return {
      d: d,
      c0: Math.max(0, Math.floor(x0 / span)), c1: Math.min(Math.ceil(d.w / TILE) - 1, Math.floor(x1 / span)),
      r0: Math.max(0, Math.floor(y0 / span)), r1: Math.min(Math.ceil(d.h / TILE) - 1, Math.floor(y1 / span)),
    };
  }
  function targetLevel() {
    var need = cam.z * dpr; // device px per full-res image px
    return clamp(MAX_L + Math.ceil(Math.log2(need) - 0.15), 0, MAX_L);
  }
  function loadTiles(Lt) {
    var b = levelDims(BASE_L);
    for (var r = 0; r < Math.ceil(b.h / TILE); r++) for (var c = 0; c < Math.ceil(b.w / TILE); c++) request(BASE_L, c, r);
    var v = visibleRange(Lt), want = [], span = TILE * v.d.f;
    for (var rr = v.r0; rr <= v.r1; rr++) for (var cc = v.c0; cc <= v.c1; cc++) {
      if (cache.has(tileKey(Lt, cc, rr))) continue;
      var tx = (cc + 0.5) * span, ty = (rr + 0.5) * span;
      if (maskAt(clamp(tx, 0, IMG_W - 1), clamp(ty, 0, IMG_H - 1)) === 0 && maskAt(cc * span, rr * span) === 0) continue; // hidden by the mask anyway
      var dx = tx - cam.x, dy = ty - cam.y;
      want.push({ c: cc, r: rr, d: dx * dx + dy * dy });
    }
    want.sort(function (a, b2) { return a.d - b2.d; });
    for (var i = 0; i < want.length; i++) if (!request(Lt, want[i].c, want[i].r)) break;
  }
  function evict() {
    if (cache.size < 800) return;
    var old = [];
    cache.forEach(function (t, k) { if (t.L > BASE_L && (t.ok || t.err)) old.push([t.used, k]); });
    old.sort(function (a, b) { return a[0] - b[0]; });
    for (var i = 0; i < old.length && cache.size > 600; i++) cache.delete(old[i][1]);
  }
  function drawLevel(c2, L) {
    var v = visibleRange(L), f = v.d.f;
    for (var r = v.r0; r <= v.r1; r++) for (var c = v.c0; c <= v.c1; c++) {
      var t = cache.get(tileKey(L, c, r));
      if (!t || !t.ok) continue;
      t.used = frameNo;
      var lx = c * TILE - (c > 0 ? 1 : 0), ly = r * TILE - (r > 0 ? 1 : 0); // include the 1px overlap
      var sx = (lx * f - cam.x) * cam.z + vw / 2, sy = (ly * f - cam.y) * cam.z + vh / 2;
      c2.drawImage(t.img, sx, sy, t.img.naturalWidth * f * cam.z, t.img.naturalHeight * f * cam.z);
    }
  }
  function drawImageLayer(a) {
    if (a <= 0.003) return;
    // Is any of the slice on screen?
    var x0 = cam.x - vw / 2 / cam.z, x1 = cam.x + vw / 2 / cam.z, y0 = cam.y - vh / 2 / cam.z, y1 = cam.y + vh / 2 / cam.z;
    if (x1 < 0 || y1 < 0 || x0 > IMG_W || y0 > IMG_H) return;
    var Lt = targetLevel();
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, vw, vh);
    lctx.imageSmoothingEnabled = true; lctx.imageSmoothingQuality = 'high';
    for (var L = Math.min(BASE_L, Lt); L <= Lt; L++) drawLevel(lctx, L);
    lctx.globalCompositeOperation = 'destination-in';
    lctx.drawImage(mask, (0 - cam.x) * cam.z + vw / 2, (0 - cam.y) * cam.z + vh / 2, IMG_W * cam.z, IMG_H * cam.z);
    lctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.drawImage(layer, 0, 0);
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ===== The rest of the sky: stars at every scale ========================================
  // Square cells at sizes 4x apart; each cell holds a few stars from a hash of its position, so
  // the same stars come back every time. Finer levels fade in as their cells grow on screen,
  // so zooming in anywhere keeps turning up fainter stars, as it would in a real sky.
  var STAR_TOP = 64000, STAR_LEVELS = 7, STARS_PER_CELL = 20;
  function hash3(a, b, c) {
    var h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b ^ 0xC2B2AE35, 0x27D4EB2F) ^ Math.imul(c + 0x165667B1, 0x9E3779B1);
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
    return h >>> 0;
  }
  function rngFrom(seed) {
    return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function drawStars(imgA) {
    var x0 = cam.x - vw / 2 / cam.z, x1 = cam.x + vw / 2 / cam.z, y0 = cam.y - vh / 2 / cam.z, y1 = cam.y + vh / 2 / cam.z;
    for (var lv = 0; lv < STAR_LEVELS; lv++) {
      var S = STAR_TOP / Math.pow(4, lv), cs = S * cam.z;
      var fade = smooth(110, 360, cs);
      if (fade <= 0) continue;
      var c0 = Math.floor(x0 / S), c1 = Math.floor(x1 / S), r0 = Math.floor(y0 / S), r1 = Math.floor(y1 / S);
      for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
        var rnd = rngFrom(hash3(lv, c, r));
        for (var i = 0; i < STARS_PER_CELL; i++) {
          var wx = (c + rnd()) * S, wy = (r + rnd()) * S, b = Math.pow(rnd(), 3), warm = rnd() < 0.3;
          // Inside Roman's slice the made-up stars step aside: the image's real stars are drawn there.
          if (maskAt(wx, wy) >= FOOT) continue;
          var a = (0.2 + b * 0.8) * fade * (1 - lv * 0.06);
          if (a < 0.03) continue;
          var x = (wx - cam.x) * cam.z + vw / 2, y = (wy - cam.y) * cam.z + vh / 2;
          if (x < -10 || y < -10 || x > vw + 10 || y > vh + 10) continue;
          dot(x, y, 0.6 + b * 1.7, a, warm ? '255,225,184' : '223,232,255', b > 0.7);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  function dot(x, y, s, a, rgb, glow) {
    if (glow) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, s * 3);
      g.addColorStop(0, 'rgba(' + rgb + ',' + (0.22 * a) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
    }
    ctx.globalAlpha = a; ctx.fillStyle = 'rgb(' + rgb + ')';
    ctx.beginPath(); ctx.arc(x, y, s / 2 + 0.2, 0, Math.PI * 2); ctx.fill();
  }
  // How many made-up stars per square CSS px the sky shows at this zoom (same rule as drawStars),
  // so Roman's slice can show the same number of its own real stars before the image appears.
  function starDensity() {
    var d = 0;
    for (var lv = 0; lv < STAR_LEVELS; lv++) { var cs = STAR_TOP / Math.pow(4, lv) * cam.z; d += smooth(110, 360, cs) * STARS_PER_CELL * 0.82 / (cs * cs); }
    return d;
  }

  // ===== The image's own stars ============================================================
  // stars.js lists the brightest sources in Roman's image (dev/extract-stars.py). Zoomed out they are
  // plain star dots at their true positions; as the image fades in, each dot hands over to the real
  // star or galaxy underneath it, so the zoom lines up.
  var FOOT = 0.02; // mask value that counts as "inside the slice"
  var realStars = [];
  for (var si = 0; si + 5 < IMAGE_STARS.length; si += 6) {
    var sx0 = IMAGE_STARS[si], sy0 = IMAGE_STARS[si + 1];
    if (maskAt(sx0, sy0) < FOOT) continue;
    var r0 = IMAGE_STARS[si + 3], g0 = IMAGE_STARS[si + 4], b0 = IMAGE_STARS[si + 5];
    realStars.push({ x: sx0, y: sy0, b: IMAGE_STARS[si + 2], rgb: Math.round(150 + r0 * 0.41) + ',' + Math.round(150 + g0 * 0.41) + ',' + Math.round(150 + b0 * 0.41) });
  }
  var footArea = (function () { var n = 0; for (var i = 0; i < maskAlpha.length; i++) if (maskAlpha[i] >= FOOT * 255) n++; return n / maskAlpha.length * IMG_W * IMG_H; })();
  function drawRealStars(imgA) {
    var n = Math.min(realStars.length, starDensity() * footArea * cam.z * cam.z * 1.3);
    for (var i = 0; i < n; i++) {
      var st = realStars[i];
      var a = (0.35 + 0.65 * st.b) * Math.min(1, n - i) * (1 - imgA * maskAt(st.x, st.y));
      if (a < 0.03) continue;
      var x = (st.x - cam.x) * cam.z + vw / 2, y = (st.y - cam.y) * cam.z + vh / 2;
      if (x < -10 || y < -10 || x > vw + 10 || y > vh + 10) continue;
      dot(x, y, 0.8 + st.b * 1.9, a, st.rgb, st.b > 0.8);
    }
    ctx.globalAlpha = 1;
  }

  // ===== Ground and horizon glow ==========================================================
  // A dark treeline far below the patch says "night sky". It is drawn in sky angles, so it slides
  // away as you zoom in, the way the ground leaves a telescope's view.
  function groundAt(wx) { // world y of the silhouette top at world x
    var y = HORIZON_Y - DEG * (0.09 + 0.05 * Math.sin(wx / (0.9 * DEG)) + 0.03 * Math.sin(wx / (0.33 * DEG) + 1.3) + 0.012 * Math.sin(wx / (0.11 * DEG) + 0.4));
    // Hills, well away from the patch: they only matter when the view is pulled right back.
    var far = smooth(4 * DEG, 14 * DEG, Math.abs(wx - IMG_W / 2));
    if (far > 0) y -= far * DEG * (1.3 + 0.9 * Math.sin(wx / (9 * DEG) + 0.7) + 0.5 * Math.sin(wx / (3.7 * DEG) + 2.1) + 0.25 * Math.sin(wx / (1.3 * DEG)));
    // Trees at their true size on the sky, the same scale as the Moons and Roman's patch: conifers 12 to 25 m
    // tall. Straight ahead, under the patch, they stand on a treeline about 1.5 km away, so they are 0.46 to
    // 0.95 degrees tall (atan(height / 1500 m)), about one to two full Moons (31 arcminutes), and stay below
    // the patch, 1.7 degrees up. Out to the sides, on the hills, the trees are nearer, about 400 m away:
    // 1.7 to 3.6 degrees tall (atan(height / 400 m)), and spaced wider on the sky by the same ratio. The
    // distances are our assumption; the angles follow from them. At the pulled-back view (about 120 degrees
    // across) a degree is only a few pixels, so the far trees are a ragged edge and the near ones read as trees.
    var tree = Math.max(trees(wx, 1500, 1, 0), far > 0 ? far * trees(wx, 400, 0.85, 1) : 0);
    return y - tree;
  }
  function trees(wx, dist, keep, seed) { // the tallest tree top at wx, in world px, for a treeline dist metres away
    var scale = 1500 / dist, cell = 0.2 * DEG * scale, k = Math.floor(wx / cell), tree = 0;
    for (var j = k - 3; j <= k + 3; j++) {
      var h = hash3(77 + seed, j, 3);
      if ((h & 255) > 150 * keep) continue; // gaps between the trees
      var hm = 12 + ((h >>> 8) & 255) / 255 * 13; // 12 to 25 m tall
      var tx = (j + 0.2 + 0.6 * ((h >>> 16) & 255) / 255) * cell, th = DEG * Math.atan(hm / dist) * 180 / Math.PI, tw = th * 0.4;
      tree = Math.max(tree, th * (1 - Math.abs(wx - tx) / (tw / 2)));
    }
    return tree;
  }
  var groundA = 1; // fades out when we zoom far out, except while the Moons fill the sky above it
  function drawGlow() {
    if (groundA < 0.01) return;
    ctx.globalAlpha = groundA;
    var hy = (HORIZON_Y - cam.y) * cam.z + vh / 2;
    var top = hy - Math.max(1.1 * DEG * cam.z, vh * 0.3);
    if (top > vh) return;
    var g = ctx.createLinearGradient(0, hy, 0, top);
    g.addColorStop(0, 'rgba(46,64,96,0.55)'); g.addColorStop(0.35, 'rgba(30,40,70,0.22)'); g.addColorStop(1, 'rgba(20,24,48,0)');
    ctx.fillStyle = g; ctx.fillRect(0, Math.max(0, top), vw, Math.min(vh, hy) - Math.max(0, top));
    ctx.globalAlpha = 1;
  }
  function drawGround() {
    if (groundA < 0.01) return;
    if ((HORIZON_Y - 8 * DEG - cam.y) * cam.z + vh / 2 > vh + 4) return; // hills and their trees reach about 7 degrees
    ctx.beginPath(); ctx.moveTo(-2, vh + 2);
    for (var x = -2; x <= vw + 4; x += 2) ctx.lineTo(x, (groundAt(cam.x + (x - vw / 2) / cam.z) - cam.y) * cam.z + vh / 2);
    ctx.lineTo(vw + 4, vh + 2); ctx.closePath();
    ctx.globalAlpha = groundA; ctx.fillStyle = '#030205'; ctx.fill(); ctx.globalAlpha = 1;
  }

  // ===== Story overlays: the marked patch and the Moon ====================================
  var moonImg = new Image();
  moonImg.src = 'assets/moon.jpg'; // NASA Scientific Visualization Studio, Moon Phase and Libration 2019
  var marker = { a: 0, goal: 0 };
  var DATA_BOX = { x0: 1 * OUTLINE_SCALE, y0: 7 * OUTLINE_SCALE, x1: 391 * OUTLINE_SCALE, y1: 267 * OUTLINE_SCALE };
  function drawMarker() {
    if (marker.a <= 0.01) return;
    var x0 = (DATA_BOX.x0 - cam.x) * cam.z + vw / 2 - 6, y0 = (DATA_BOX.y0 - cam.y) * cam.z + vh / 2 - 6;
    var x1 = (DATA_BOX.x1 - cam.x) * cam.z + vw / 2 + 6, y1 = (DATA_BOX.y1 - cam.y) * cam.z + vh / 2 + 6;
    var arm = Math.min(14, (x1 - x0) / 3);
    ctx.globalAlpha = marker.a;
    ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0 + arm); ctx.lineTo(x0, y0); ctx.lineTo(x0 + arm, y0);
    ctx.moveTo(x1 - arm, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + arm);
    ctx.moveTo(x1, y1 - arm); ctx.lineTo(x1, y1); ctx.lineTo(x1 - arm, y1);
    ctx.moveTo(x0 + arm, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - arm);
    ctx.stroke();
    if (x1 - x0 < 40) { // pulled far back: a breathing ring, so the patch can still be found
      var pulse = reduceMotion ? 0.5 : (Math.sin(performance.now() / 500) + 1) / 2, rr = Math.max(12, (x1 - x0) * 0.8) + 4 * pulse;
      ctx.globalAlpha = marker.a * (0.65 + 0.35 * pulse); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc((x0 + x1) / 2, (y0 + y1) / 2, rr, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = marker.a * (1 - moonFill.a);
    // Moon to the right, same scale
    var mx = (IMG_W + 7000 + MOON_PX / 2 - cam.x) * cam.z + vw / 2, my = (IMG_H / 2 - cam.y) * cam.z + vh / 2, mr = MOON_PX / 2 * cam.z;
    var halo = ctx.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 4);
    halo.addColorStop(0, 'rgba(225,230,255,0.28)'); halo.addColorStop(0.3, 'rgba(200,210,240,0.08)'); halo.addColorStop(1, 'rgba(200,210,240,0)');
    ctx.fillStyle = halo; ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    if (moonImg.complete && moonImg.naturalWidth) {
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(moonImg, mx - mr, my - mr, mr * 2, mr * 2);
      ctx.restore();
    } else { ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fillStyle = '#d8d8d2'; ctx.fill(); }
    ctx.fillStyle = '#cfd8ee'; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Full Moon, to scale', mx, my + mr + 18);
    ctx.globalAlpha = 1;
  }


  // ===== How much sky? Moons, then the whole sky ===========================================
  // Full Moons laid edge to edge spread out from the patch as the camera pulls back; then the whole
  // sky appears as a flat map (equal-area, like a world map) cut into patches the size of Roman's.
  var SKY_SQDEG = 41253;
  var MOON_SQDEG = Math.PI * Math.pow(31 / 60 / 2, 2);               // ~0.21 square degrees
  var SKY_MOONS = SKY_SQDEG / MOON_SQDEG;                             // ~200,000 Moons' worth of sky
  var PATCH_MOONS = SKY_SQDEG / SKY_PATCHES / MOON_SQDEG;             // ~2.8 Moons' worth in Roman's patch
  var moonFill = { r: 0, s: 0, on: false, a: 0 }; // s: 0 to 1, how far the fill has spread toward the view's corners
  var HEX_H = MOON_PX * Math.sqrt(3) / 2;
  var moonSprite = document.createElement('canvas'); moonSprite.width = moonSprite.height = 64;
  var spriteReady = false;
  function makeSprite() {
    var m = moonSprite.getContext('2d');
    m.clearRect(0, 0, 64, 64);
    m.save(); m.beginPath(); m.arc(32, 32, 31, 0, Math.PI * 2); m.clip();
    if (moonImg.complete && moonImg.naturalWidth) { m.drawImage(moonImg, 1, 1, 62, 62); spriteReady = true; }
    else { m.fillStyle = '#cfcfc8'; m.fillRect(0, 0, 64, 64); }
    m.restore();
  }
  // Moons' worth of the sky the fill covers in this view, above the horizon, not counting the patch's own
  // share. Counted the same way as the whole-sky figure (sky area / one Moon's area) and over the sky's true
  // area: a band of sky from the horizon up to altitude h, a degrees wide, is a * sin(h) square radians.
  // The flat picture is a little generous higher up, so this is a bit less than the Moons drawn.
  function moonsCovered() {
    var x0 = cam.x - vw / 2 / cam.z, x1 = cam.x + vw / 2 / cam.z, y0 = cam.y - vh / 2 / cam.z;
    var top = Math.min(90, (HORIZON_Y - y0) / DEG); // altitude of the view's top edge, degrees
    if (top <= 0) return 0;
    var N = 48, cx = IMG_W / 2, cy = IMG_H / 2, r2 = moonFill.r * moonFill.r, sr = 0, R = Math.PI / 180;
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) { // cells of the view's sky, in azimuth and altitude
      var wx = x0 + (i + 0.5) / N * (x1 - x0), h0 = top * j / N, h1 = top * (j + 1) / N, wy = HORIZON_Y - (h0 + h1) / 2 * DEG;
      var dx = wx - cx, dy = wy - cy;
      if (dx * dx + dy * dy <= r2) sr += (x1 - x0) / N / DEG * R * (Math.sin(h1 * R) - Math.sin(h0 * R));
    }
    return Math.max(0, sr / (R * R) / MOON_SQDEG - PATCH_MOONS);
  }
  function moonsText() { var n = moonsCovered(); return n < 100 ? Math.round(n).toLocaleString() : sig2(n); }
  function moonFillGoal() { // past the view's farthest corner from the patch, so no edge of the fill shows
    var hw = vw / 2 / cam.z, hh = vh / 2 / cam.z;
    return 1.15 * Math.hypot(Math.abs(cam.x - IMG_W / 2) + hw, Math.abs(cam.y - IMG_H / 2) + hh);
  }
  function drawMoons(dt) {
    moonFill.a += ((moonFill.on ? 1 : 0) - moonFill.a) * (1 - Math.exp(-dt / 300));
    if (moonFill.a < 0.01) return;
    if (!spriteReady) makeSprite();
    if (moonFill.on) { // the fill spreads out from the patch for a moment, then always reaches past the view's
      // corners, so while the camera pulls back the whole visible sky is Moons and no round edge shows
      moonFill.s += (1 - moonFill.s) * (1 - Math.exp(-dt / (reduceMotion ? 30 : 350)));
      moonFill.r = Math.max(moonFill.r, (moonFill.s > 0.995 ? 1 : moonFill.s) * moonFillGoal());
    }
    var x0 = cam.x - vw / 2 / cam.z, x1 = cam.x + vw / 2 / cam.z, y0 = cam.y - vh / 2 / cam.z, y1 = cam.y + vh / 2 / cam.z;
    var cx = IMG_W / 2, cy = IMG_H / 2, d = MOON_PX * cam.z;
    if (step === 'moons') { var mn = document.getElementById('moons-n'); if (mn) mn.textContent = moonsText(); } // the fill may still be spreading
    if (d < 12) { drawMoonPattern(cx, cy, d); return; } // tens of thousands of tiny Moons: one patterned fill
    var r0 = Math.floor((y0 - cy) / HEX_H) - 1, r1 = Math.ceil((y1 - cy) / HEX_H) + 1;
    var bx0 = DATA_BOX.x0 - MOON_PX * 0.45, bx1 = DATA_BOX.x1 + MOON_PX * 0.45, by0 = DATA_BOX.y0 - MOON_PX * 0.45, by1 = DATA_BOX.y1 + MOON_PX * 0.45;
    ctx.globalAlpha = moonFill.a * 0.92;
    for (var r = r0; r <= r1; r++) {
      var off = (r & 1) ? MOON_PX / 2 : 0, wy = cy + r * HEX_H;
      var c0 = Math.floor((x0 - cx - off) / MOON_PX) - 1, c1 = Math.ceil((x1 - cx - off) / MOON_PX) + 1;
      for (var c = c0; c <= c1; c++) {
        var wx = cx + off + c * MOON_PX;
        if (wx > bx0 && wx < bx1 && wy > by0 && wy < by1) continue; // leave Roman's patch showing
        var grow = clamp((moonFill.r - Math.hypot(wx - cx, wy - cy)) / (MOON_PX * 3), 0, 1);
        if (grow <= 0) continue;
        var s = d * (0.35 + 0.65 * grow) * 0.97;
        var sx = (wx - cam.x) * cam.z + vw / 2, sy = (wy - cam.y) * cam.z + vh / 2;
        ctx.drawImage(moonSprite, sx - s / 2, sy - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Tiny Moons as a repeating tile: two rows of the same honeycomb, scaled to the current zoom.
  var moonTile = null, TILE_D = 24;
  function drawMoonPattern(cx, cy, d) {
    if (!moonTile || !moonTile.ready && spriteReady) {
      var tw = TILE_D * 2, th = Math.round(TILE_D * Math.sqrt(3)); // two Moons across, two rows down
      var t = document.createElement('canvas'); t.width = tw; t.height = th;
      var tc = t.getContext('2d'), s = TILE_D * 0.97;
      [[0, 0], [TILE_D, 0], [tw, 0], [0, th], [TILE_D, th], [tw, th], [TILE_D / 2, th / 2], [TILE_D * 1.5, th / 2]].forEach(function (p) {
        tc.drawImage(moonSprite, p[0] - s / 2, p[1] - s / 2, s, s);
      });
      moonTile = { c: t, pat: ctx.createPattern(t, 'repeat'), th: th, ready: spriteReady };
    }
    var k = d / TILE_D, ox = (cx - cam.x) * cam.z + vw / 2, oy = (cy - cam.y) * cam.z + vh / 2;
    moonTile.pat.setTransform(new DOMMatrix().translateSelf(ox, oy).scaleSelf(k, d * Math.sqrt(3) / moonTile.th));
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, moonFill.r * cam.z, 0, Math.PI * 2);
    var bx0 = (DATA_BOX.x0 - MOON_PX * 0.45 - cam.x) * cam.z + vw / 2, by0 = (DATA_BOX.y0 - MOON_PX * 0.45 - cam.y) * cam.z + vh / 2;
    var bx1 = (DATA_BOX.x1 + MOON_PX * 0.45 - cam.x) * cam.z + vw / 2, by1 = (DATA_BOX.y1 + MOON_PX * 0.45 - cam.y) * cam.z + vh / 2;
    ctx.rect(bx0, by0, bx1 - bx0, by1 - by0); // a hole for Roman's patch
    ctx.globalAlpha = moonFill.a * 0.92; ctx.fillStyle = moonTile.pat; ctx.fill('evenodd');
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // The whole sky as a Mollweide map: equal-area, so every patch is the same size on it.
  var allsky = { a: 0, goal: 0, px: null, py: null, tex: null, texKey: '' };
  var ROMAN_RA = 52.65, ROMAN_DEC = -52.59;
  function mollweide(raDeg, decDeg) { // -> x in [-2, 2], y in [-1, 1] (north up)
    var lam = -((raDeg + 540) % 360 - 180) * Math.PI / 180, phi = decDeg * Math.PI / 180, th = phi;
    for (var i = 0; i < 20; i++) { var f = 2 * th + Math.sin(2 * th) - Math.PI * Math.sin(phi); th -= f / (2 + 2 * Math.cos(2 * th)); if (Math.abs(f) < 1e-9) break; }
    if (Math.abs(phi) > 1.5707) th = phi;
    return { x: 2 * lam / Math.PI * Math.cos(th), y: Math.sin(th) };
  }
  function skyRect() { // where the map sits: above the story panel, as big as fits
    var top = 16, bottom = storyEl.hidden ? vh - 16 : storyEl.getBoundingClientRect().top - 34;
    var b = Math.min((vw - 32) / 4, (bottom - top) / 2);
    return { cx: vw / 2, cy: top + (bottom - top) / 2, b: b, s: b * Math.sqrt(2 * Math.PI / SKY_PATCHES) };
  }
  function inOval(R, x, y) { var u = (x - R.cx) / (2 * R.b), v = (y - R.cy) / R.b; return u * u + v * v <= 1; }
  function skyTexture(R) { // fine grain, one speck per patch: drawn once per size
    var key = Math.round(R.b) + 'x' + dpr;
    if (allsky.texKey === key) return allsky.tex;
    var W = Math.ceil(4 * R.b * dpr) + 2, H = Math.ceil(2 * R.b * dpr) + 2, t = document.createElement('canvas');
    t.width = W; t.height = H;
    var tc = t.getContext('2d'), img = tc.createImageData(W, H), rnd = rngFrom(70000);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var u = (x - W / 2) / (2 * R.b * dpr), v = (y - H / 2) / (R.b * dpr), e = u * u + v * v;
      if (e > 1) continue;
      var k = (y * W + x) * 4, g = 40 + rnd() * 60, edge = clamp((1 - e) * R.b * dpr / 2, 0, 1);
      img.data[k] = g * 0.75; img.data[k + 1] = g * 0.85; img.data[k + 2] = g * 1.3; img.data[k + 3] = 255 * edge;
    }
    tc.putImageData(img, 0, 0);
    allsky.tex = t; allsky.texKey = key;
    return t;
  }
  function drawAllSky(dt, now) {
    allsky.a += (allsky.goal - allsky.a) * (1 - Math.exp(-dt / (reduceMotion ? 60 : 350)));
    if (allsky.a < 0.01) return;
    var R = skyRect(), A = allsky.a;
    ctx.globalAlpha = A * 0.93; ctx.fillStyle = SKY; ctx.fillRect(0, 0, vw, vh);
    ctx.globalAlpha = A;
    var tex = skyTexture(R);
    ctx.drawImage(tex, R.cx - tex.width / dpr / 2, R.cy - tex.height / dpr / 2, tex.width / dpr, tex.height / dpr);
    ctx.strokeStyle = 'rgba(160,180,230,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(R.cx, R.cy, 2 * R.b, R.b, 0, 0, Math.PI * 2); ctx.stroke();
    // Roman's patch: one speck, lit gold, with a ring that breathes.
    var p = mollweide(ROMAN_RA, ROMAN_DEC), rx = R.cx + p.x * R.b, ry = R.cy - p.y * R.b;
    ctx.fillStyle = '#ffd27a'; ctx.fillRect(rx - R.s / 2 - 0.5, ry - R.s / 2 - 0.5, R.s + 1, R.s + 1);
    var pulse = reduceMotion ? 0 : (Math.sin(now / 500) + 1) / 2;
    ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.5; ctx.globalAlpha = A * (0.6 + 0.4 * pulse);
    ctx.beginPath(); ctx.arc(rx, ry, 7 + 3 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = A;
    // Magnifier: where the player last pointed, or on Roman's patch.
    var mx = allsky.px == null ? rx : allsky.px, my = allsky.py == null ? ry : allsky.py;
    var M = 11, MR = clamp(R.b * 0.42, 44, 92);
    var lx = mx + (mx > R.cx ? -1 : 1) * (MR + 26), ly = clamp(my - MR * 0.6, MR + 6, vh - MR - 6);
    if (lx - MR < 6) lx = MR + 6; if (lx + MR > vw - 6) lx = vw - MR - 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(mx, my, MR / M + 2, 0, Math.PI * 2); ctx.stroke();
    var ang = Math.atan2(ly - my, lx - mx);
    ctx.beginPath(); ctx.moveTo(mx + Math.cos(ang) * (MR / M + 2), my + Math.sin(ang) * (MR / M + 2)); ctx.lineTo(lx - Math.cos(ang) * MR, ly - Math.sin(ang) * MR); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, MR, 0, Math.PI * 2); ctx.fillStyle = '#0b0a14'; ctx.fill(); ctx.clip();
    var gx0 = R.cx - 2 * R.b, gy0 = R.cy - R.b; // patch grid, anchored to the map's corner
    var span = MR / M, i0 = Math.floor((mx - span - gx0) / R.s), i1 = Math.ceil((mx + span - gx0) / R.s);
    var j0 = Math.floor((my - span - gy0) / R.s), j1 = Math.ceil((my + span - gy0) / R.s);
    var ri = Math.floor((rx - gx0) / R.s), rj = Math.floor((ry - gy0) / R.s), cs = R.s * M;
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      var ccx = gx0 + (i + 0.5) * R.s, ccy = gy0 + (j + 0.5) * R.s;
      if (!inOval(R, ccx, ccy)) continue;
      var qx = lx + (ccx - mx) * M, qy = ly + (ccy - my) * M, mine = i === ri && j === rj;
      ctx.fillStyle = mine ? '#ffd27a' : 'rgba(120,140,205,' + (0.28 + 0.2 * (hash3(i, j, 9) & 255) / 255) + ')';
      ctx.fillRect(qx - cs / 2 + 1, qy - cs / 2 + 1, cs - 2, cs - 2);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(lx, ly, MR, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#cfd8ee';
    var near = Math.abs(mx - rx) < span && Math.abs(my - ry) < span;
    ctx.fillText(near ? 'Roman\'s patch is the gold one' : 'Each square: one patch', lx, ly + MR + 16 > vh - 4 ? ly - MR - 8 : ly + MR + 16);
    ctx.fillStyle = '#8f9cc0';
    ctx.fillText('The whole sky, flattened like a map of the Earth', R.cx, R.cy + R.b + 18);
    ctx.globalAlpha = 1;
  }
  function allskyListen() {
    canvas.addEventListener('pointerdown', allskyPoint);
    canvas.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) allskyPoint(e); });
  }
  function allskyPoint(e) {
    if (step !== 'allsky') return;
    var R = skyRect();
    if (inOval(R, e.clientX, e.clientY)) { allsky.px = e.clientX; allsky.py = e.clientY; }
  }

  // ===== Story =========================================================================
  var mode = 'story'; // 'story' | 'explore' | 'tour' | 'life'
  var storyEl = document.getElementById('story'), storyText = document.getElementById('story-text'), storyBtn = document.getElementById('story-next');
  var storySkip = document.getElementById('story-skip');
  var hud = document.getElementById('hud');
  function zoomIn() { // from the sky, down into Roman's picture
    marker.goal = 0; moonFill.on = false; allsky.goal = 0; storyEl.classList.add('gone');
    fly(home(), wideStep() ? 4200 : 3200, function () { moonFill.r = 0; moonFill.s = 0; showStep('cluster'); });
    step = 'flying';
  }
  var STEPS = {
    sky: {
      html: 'This is a stretch of the night sky in the southern constellation Horologium.' +
        '<small>To the naked eye, there is almost nothing here: a few faint stars and a lot of dark.</small>',
      btn: 'Where did Roman look?',
      go: function () { marker.goal = 1; showStep('patch'); },
    },
    patch: {
      html: 'NASA\'s Roman Space Telescope photographed just the patch in the box, in October 2026.' +
        '<small>It is about two full Moons wide.</small>',
      btn: 'How much of the sky is that?',
      go: function () {
        moonFill.on = true; moonFill.r = 0; moonFill.s = 0; storyEl.classList.add('gone');
        step = 'moons'; // wide-view rules from here
        fly(moonsView(), 6200, function () { showStep('moons'); });
      },
    },
    moons: {
      html: function () {
        return 'Covering the whole sky would take about ' + sig2(SKY_MOONS) + ' full Moons.' +
          '<small>Roman\'s patch, in the gold ring, is about ' + Math.round(PATCH_MOONS) + ' Moons\' worth of sky. Just the sky in this view takes about <span id="moons-n">' + moonsText() + '</span>. ' +
          'Turn around or look up and there\'s more, and the other half of the sky is under your feet.</small>';
      },
      btn: 'Show me the whole sky',
      go: function () { allsky.goal = 1; allsky.px = allsky.py = null; showStep('allsky'); },
    },
    allsky: {
      html: 'Cut the whole sky into patches the size of Roman\'s and you get about 70,000 of them.' +
        '<small>Roman\'s is the gold speck. Tap or point anywhere on the map to look closer. Every patch, looked at this deeply, would be as full of galaxies.</small>',
      btn: MODE === 'patch' ? 'Start over' : 'Zoom into Roman\'s patch',
      go: function () {
        if (MODE === 'patch') { allsky.goal = 0; moonFill.on = false; restart(); return; }
        zoomIn();
      },
    },
    cluster: {
      html: 'This is Abell 3128, a cluster of galaxies about 800 million light-years away. Its light left long before the first animals appeared on Earth.' +
        '<small>Nearly every dot here is a whole galaxy, not a star. Scroll or pinch to zoom in, and drag to look around.</small>',
      btn: 'Zoom in',
      go: function () { startExplore(); zoomGoal = { z: clamp(cam.z * 2.5, minZ(), MAX_Z), sx: vw / 2, sy: vh / 2 }; },
    },
    tourintro: {
      html: function () {
        return 'Light is fast, but not instant. Everything in this picture is seen as it was when its light set out, and some of that light is very old.' +
          '<small>Five stops, from our own galaxy to near the start of time. The older the light, the deeper the camera dives: a way of picturing looking further back, not a distance scale. Each dot on the timeline is a stop: tap one to go straight there.</small>' + timelineHtml(-1);
      },
      btn: 'Start the tour',
      go: function () { tourGo(0); },
    },
    back: {
      html: 'Everything you just explored fits inside that little box.' +
        '<small>The rest of the sky is about 70,000 more patches like it.</small>',
      btn: 'Zoom back in',
      go: function () { zoomIn(); },
    },
  };
  var step = null;
  function setCard(html, btn, skip) {
    storyText.innerHTML = html;
    storyBtn.textContent = btn;
    storySkip.hidden = !skip; if (skip) storySkip.textContent = skip;
    storyEl.hidden = false;
    storyEl.classList.remove('gone');
    storyBtn.focus({ preventScroll: true });
  }
  function showStep(name) {
    step = name; mode = 'story';
    var h = STEPS[name].html;
    setCard(typeof h === 'function' ? h() : h, STEPS[name].btn);
  }
  storyBtn.addEventListener('click', function () {
    // The tour shows its card while the camera is still flying, so a click then must count: the next
    // flight simply starts from wherever the camera is. Other cards are hidden during their flights.
    if (flight && mode !== 'tour') return;
    if (mode === 'tour') tourNext(); else if (step && STEPS[step]) STEPS[step].go();
  });
  storySkip.addEventListener('click', function () { if (mode === 'tour') tourEnd(); });
  function hideCard() {
    storyEl.classList.add('gone');
    setTimeout(function () { if (mode === 'explore' || mode === 'life') storyEl.hidden = true; }, 450);
  }
  function startExplore() {
    mode = 'explore'; step = null; tourAt = -1;
    hideCard();
    hud.hidden = false;
  }

  // ===== Tour: one photo, many ages =========================================================
  function findLabel(test) { for (var i = 0; i < labels.length; i++) if (test(labels[i])) return labels[i]; return null; }
  var TOUR_ALL = [
    { id: 'star', lead: 'Start close to home: a star in our own galaxy.',
      o: function () { var best = null; labels.forEach(function (l) { if (l.k === 'star' && (!best || l.v < best.v)) best = l; }); return best; } },
    { id: 'galaxy', lead: 'Now the cluster itself. Nearly every smudge around here is a galaxy like our Milky Way.',
      o: function () { return findLabel(function (l) { return l.cat === 'IC 1945'; }) || findLabel(function (l) { return l.k === 'member'; }); } },
    { id: 'far-cluster', lead: 'Look past Abell 3128.',
      o: function () { return findLabel(function (l) { return l.cat === 'SPT-CL J0330-5228'; }); } },
    { id: 'lens', lead: 'Here, gravity bends light.',
      o: function () { return findLabel(function (l) { return l.k === 'lens'; }); } },
    { id: 'quasar', lead: 'The oldest light we could find in the picture.',
      o: function () { return findLabel(function (l) { return l.cat === '[MMK2007] J032956.24-522625.5'; }); } },
  ];
  var TOUR = null; // built on first use: the labels are read further down
  function tour() { if (!TOUR) TOUR = TOUR_ALL.filter(function (t) { t.obj = t.o(); return t.obj; }); return TOUR; }
  var tourAt = -1, tourObj = null;
  var UNIVERSE_GYR = 13.8;
  function ageYears(o) { return o.k === 'star' ? o.v : o.v * 1e9; } // a star's v is light-years: its light's age in years
  function tlLeft(years) { return 100 - years / 1e9 / UNIVERSE_GYR * 100; } // % along the timeline, Big Bang to now
  // The camera tells the time story: the older a stop's light, the deeper the camera dives into the picture.
  // The nearby star is the shallowest dive, just in from the whole picture; the quasar (the oldest light) the
  // deepest. It's a picture of looking further back in time, not a distance scale: very distant galaxies
  // don't keep getting smaller on the sky. Depth goes with the light's age on a log scale, from about 1.6x
  // the whole-picture zoom to 1.0 (a screen pixel per image pixel). A big object stops shallower so it still
  // fits above the card (the far cluster), but each stop is always deeper than the one before it in time.
  var TOUR_DEEP = 1.0;
  function tourZ(k) {
    var list = tour(), oldest = ageYears(list[list.length - 1].obj), z0 = fitZ() * 1.6, prev = 0;
    var top = storyEl.hidden ? vh : storyEl.getBoundingClientRect().top;
    for (var i = 0; i <= k; i++) {
      var o = list[i].obj, z = z0 * Math.pow(TOUR_DEEP / z0, ageYears(o) / oldest);
      if (o.k === 'cluster') z = Math.min(z, 0.4 * Math.max(top, vh * 0.4) / 900); // its dashed ring stays within the free space
      z = Math.max(z, prev * 1.25); // still deeper than the stop before
      prev = Math.min(z, MAX_Z);
    }
    return prev;
  }
  function yearsText(y) { // the readout while the camera dives: the light's age, ticking
    if (y < 1e3) return sig2(y) + ' years';
    if (y < 1e6) return sig2(y / 1e3) + ' thousand years';
    if (y < 1e9) return sig2(y / 1e6) + ' million years';
    return (y / 1e9).toFixed(1) + ' billion years';
  }
  function whenText(o) {
    if (o.k === 'star') return 'Light left around ' + Math.round((2026 - o.v) / 10) * 10;
    return 'Light left ' + gyrText(o.v) + ' ago';
  }
  // Every stop is a dot on the timeline at the age of its light, and a button: pressing one flies there.
  // k is the current stop (-1: none yet); stops already seen are brighter than those still ahead.
  function timelineHtml(k) {
    var marks = '';
    tour().forEach(function (t, i) {
      var gyr = t.obj.k === 'star' ? 0 : t.obj.v, left = 100 - gyr / UNIVERSE_GYR * 100;
      marks += '<button type="button" class="tl-stop' + (i === k ? ' now' : i < k ? ' seen' : '') + '" data-stop="' + i + '" style="left:' + left.toFixed(1) + '%;--c:' + KIND[t.obj.k].c + '"' +
        ' aria-label="Stop ' + (i + 1) + ': ' + labelTitle(t.obj) + ', ' + whenText(t.obj).toLowerCase() + '"' + (i === k ? ' aria-current="step"' : '') + '></button>';
    });
    if (k >= 0 && k < tour().length) marks += '<span class="tl-cur" aria-hidden="true" style="left:' + tlLeft(ageYears(tour()[k].obj)).toFixed(1) + '%"></span>'; // where the camera is in time
    return '<div class="tl"><div class="tl-bar">' + marks + '</div><div class="tl-ends" aria-hidden="true"><span>Big Bang, 13.8 billion years ago</span><span>Now</span></div></div>';
  }
  storyText.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tl-stop');
    if (b) tourGo(+b.getAttribute('data-stop'));
  });
  function centreOn(o, z) { // put o in the free space above the card
    var top = storyEl.hidden ? vh : storyEl.getBoundingClientRect().top;
    var right = hud.hidden ? vw : hud.getBoundingClientRect().left;
    var sx = right < vw - 40 ? right / 2 : vw / 2, sy = Math.max(top / 2, 60);
    return { x: o.x + (vw / 2 - sx) / z, y: o.y + (vh / 2 - sy) / z, z: z };
  }
  function tourGo(k) {
    var from = mode === 'tour' && tourObj ? tourObj : null; // the stop the camera is leaving, if any
    mode = 'tour'; step = null; tourAt = k; hud.hidden = true; showInfo(null);
    var t = tour()[k]; tourObj = t.obj;
    var last = k === tour().length - 1;
    setCard('<span class="tour-step">Stop ' + (k + 1) + ' of ' + tour().length + ' · ' + labelTitle(t.obj) + '</span>' +
      '<span class="tour-when">' + whenText(t.obj) + '</span>' + t.lead +
      '<small>' + labelNote(t.obj) + '</small>' + timelineHtml(k), last ? 'Finish' : 'Next stop', last ? '' : 'Skip tour');
    var to = centreOn(t.obj, tourZ(k));
    if (reduceMotion) { flight = null; zoomGoal = null; cam.x = to.x; cam.y = to.y; cam.z = to.z; return; } // a cut, not a swoop
    // A swoop: out toward the whole picture, so you see where the next object sits, then a dive in to it.
    // While it dives, the card's age readout ticks from the last stop's light to this one's, and the
    // timeline's marker slides along with it.
    var whenEl = storyText.querySelector('.tour-when'), cur = storyText.querySelector('.tl-cur');
    var y0 = from ? ageYears(from) : null, y1 = ageYears(t.obj), final = whenText(t.obj);
    var tick = y0 === null || y0 === y1 ? null : function (e) {
      var u = smooth(0.4, 1, e), y = Math.exp(Math.log(y0) + (Math.log(y1) - Math.log(y0)) * u);
      if (whenEl) whenEl.textContent = u >= 1 ? final : u <= 0 ? whenText(from) : 'Light left ' + yearsText(y) + ' ago';
      if (cur) cur.style.left = tlLeft(y).toFixed(2) + '%';
    };
    if (tick) tick(0);
    fly(to, k === 0 && !from ? 1700 : 2300, function () { if (tick) tick(1); }); // quick enough to feel like one move
    if (from) flight.swoop = Math.min(home().z, cam.z, to.z); // how far out the middle of the flight pulls back: the whole picture
    flight.tick = tick;
  }
  function tourNext() { if (tourAt < tour().length - 1) tourGo(tourAt + 1); else tourEnd(); }
  function tourEnd() {
    tourObj = null; tourAt = -1;
    setLabels(true);
    if (flight) flight = null;
    fly(home(), 2200);
    mode = 'story'; step = 'tourdone';
    STEPS.tourdone = {
      html: 'One photo, holding light from the 1870s and from 11 billion years ago.' +
        '<small>Every ring now marks something astronomers have catalogued. Tap one to read about it, or a dot on the timeline to go back to that stop.</small>' + timelineHtml(tour().length),
      btn: 'Explore', go: function () { startExplore(); },
    };
    showStep('tourdone');
  }
  function tourStart() { hud.hidden = true; showInfo(null); setLabels(false); fly(home(), 1200); showStep('tourintro'); }

  document.getElementById('btn-in').addEventListener('click', function () { zoomGoal = { z: clamp(cam.z * 2, minZ(), MAX_Z), sx: vw / 2, sy: vh / 2 }; });
  document.getElementById('btn-out').addEventListener('click', function () { zoomGoal = { z: clamp(cam.z / 2, minZ(), MAX_Z), sx: vw / 2, sy: vh / 2 }; });
  document.getElementById('btn-fit').addEventListener('click', function () { fly(home(), 1600); });
  document.getElementById('btn-tour').addEventListener('click', tourStart);
  document.getElementById('btn-sky').addEventListener('click', function () {
    showInfo(null);
    hud.hidden = true; mode = 'story'; step = 'flying';
    fly(skyView(), 2600, function () { marker.goal = 1; showStep('back'); });
  });

  // ===== How rare is life? =================================================================
  // A chain of odds over every star in Roman's patch. The first steps are what astronomers have
  // measured; the rest nobody knows, so the player picks them. Counts are for all of history
  // ("has it ever happened here?"), not how many are around at the same moment.
  var STARS_PER_GAL = 1e10;              // a modest average; galaxies range from millions to trillions
  var TOTAL_STARS = GALAXIES * STARS_PER_GAL;
  var LIFE_STAGES = [
    { kind: 'fact', title: 'The stars', factor: 1, what: 'stars in this patch',
      q: 'This patch holds roughly 300,000 galaxies. Galaxies range from millions of stars to trillions. Call it 10 billion each, a modest average.',
      hint: 'Counting one star per second, without ever stopping, would take about 95 million years.' },
    { kind: 'fact', title: 'Planets', factor: 1, what: 'stars with planets',
      q: 'Nearly every star has planets. NASA\'s Kepler telescope found that there are more planets in our galaxy than stars.',
      hint: '' },
    { kind: 'fact', title: 'The Goldilocks zone', factor: 0.2, what: 'planets in the Goldilocks zone',
      q: 'About 1 in 5 Sun-like stars has a rocky planet in its Goldilocks zone: not too hot, not too cold, so water can stay liquid.',
      hint: 'We\'ll use 1 in 5 for every star. Those are the numbers astronomers have measured. From here on, nobody knows the odds, so you decide.' },
    { kind: 'choice', id: 'homes', title: 'Other homes', def: 0, what: 'possible homes for life',
      q: 'Should life count only on Goldilocks planets? Life as we know it needs liquid water, but maybe not sunlight.',
      hint: 'Jupiter\'s moon Europa and Saturn\'s moon Enceladus likely hide oceans under their ice, warmed from inside. Some scientists have imagined life floating in a gas giant\'s clouds, or in Titan\'s methane lakes. Nobody knows if any of it is alive.',
      opts: [
        { label: 'Only Goldilocks planets', short: 'not counted', mult: 1, note: 'Earth-like worlds: the one kind we know works.' },
        { label: 'Plus icy moons with hidden oceans', short: 'plus ocean moons', mult: 3, note: 'Our solar system has one Earth but several likely ocean moons. Not every star has giant planets with moons, so call it about 3 times the homes. A rough guess.' },
        { label: 'Plus stranger life: gas-giant clouds, methane lakes', short: 'plus stranger life', mult: 10, note: 'Life unlike anything on Earth. Very speculative: call it 10 times the homes.' },
      ] },
    { kind: 'pick', id: 'simple', title: 'Simple life', min: -12, max: 1, def: -1, what: 'times simple life got started',
      q: 'On one of those worlds, over billions of years, how often does simple life get started?',
      hint: 'On Earth, life shows up early, within a few hundred million years of the planet cooling. That hints it might be easy, but we only have one example. It could even start more than once on the same world.' },
    { kind: 'pick', id: 'cells', title: 'Many cells', min: -12, max: 0, def: -1, what: 'times it became many-celled',
      q: 'How often does simple, single-celled life go on to become many-celled life?',
      hint: 'On Earth, single cells had the planet to themselves for about 2 billion years. Then many-celled life evolved many separate times: animals, plants, fungi, seaweeds.' },
    { kind: 'pick', id: 'thinking', title: 'Thinking animals', min: -12, max: 0, def: -1, what: 'times thinking animals evolved',
      q: 'How often does many-celled life lead to animals that think, as we understand thinking: learning, remembering, solving problems?',
      hint: 'On Earth, clever brains evolved separately in octopuses, in birds like crows, and in mammals like apes and dolphins.' },
    { kind: 'pick', id: 'minds', title: 'Minds like ours', min: -12, max: 0, def: -1, what: 'times a species became self-aware like us',
      q: 'How often do thinking animals become sentient the way we are: language, a sense of self, the ability to wonder about the stars?',
      hint: 'In more than 500 million years of animals on Earth, it has happened once that we know of.' },
    { kind: 'pick', id: 'space', title: 'Space travel', min: -12, max: 0, def: -1, what: 'civilizations that reached space',
      q: 'How often does a species like that make it to space?',
      hint: 'Humans took about 300,000 years, and first reached space in 1957. Plenty could stop a species first: its planet, its resources, itself.' },
    { kind: 'result', title: 'Your answer' },
  ];
  var lifePick = LIFE_STAGES.map(function (s) { return s.def; });
  var lifeAt = -1; // current stage, -1 = closed
  var lifeEl = document.getElementById('life'), lifeStep = document.getElementById('life-step');
  var lifeQ = document.getElementById('life-q'), lifeHint = document.getElementById('life-hint');
  var lifeChoice = document.getElementById('life-choice'), lifePickEl = document.getElementById('life-pick'), lifeRange = document.getElementById('life-range'), lifeVal = document.getElementById('life-val');
  var lifeCount = document.getElementById('life-count'), lifeNum = document.getElementById('life-num'), lifeWhat = document.getElementById('life-what');
  var lifeLegend = document.getElementById('life-legend'), lifeBack = document.getElementById('life-back'), lifeNext = document.getElementById('life-next');

  function bigWords(n) { // 3e15 -> "3 quadrillion"
    var units = [[1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
    for (var i = 0; i < units.length; i++) {
      if (n >= units[i][0] * 0.9995) {
        var v = n / units[i][0];
        if (v >= 1000) return sig2(v) + ' ' + units[i][1];
        return (v < 10 ? +v.toFixed(1) : Math.round(v)) + ' ' + units[i][1];
      }
    }
    return sig2(n);
  }
  function oddsLabel(e, k) { // 10^e per try, at stage k
    if (e > 0) return Math.round(Math.pow(10, e)) + ' times on every world';
    if (e === 0) return LIFE_STAGES[k].title === 'Simple life' ? 'once on every world' : 'every time';
    var n = Math.pow(10, -e);
    return '1 in ' + (n >= 1e6 ? bigWords(n).replace(/^1 /, 'a ') : sig2(n));
  }
  function countAfter(k) { // running count after stage k
    var n = TOTAL_STARS;
    for (var i = 0; i <= k; i++) {
      var s = LIFE_STAGES[i];
      if (s.kind === 'fact') n *= s.factor; else if (s.kind === 'pick') n *= Math.pow(10, lifePick[i]); else if (s.kind === 'choice') n *= s.opts[lifePick[i]].mult;
    }
    return n;
  }
  function countText(n) {
    if (n >= 1) return bigWords(n);
    return 'probably none';
  }
  var COMPARE = [
    [3e12, 'all the trees on Earth'], [8.2e9, 'all the people on Earth'], [3.4e8, 'everyone in the United States'],
    [8.3e6, 'everyone in New York City'], [1e5, 'the crowd in a packed 100,000-seat stadium'],
    [2000, 'the students in a big high school'], [30, 'the kids in a classroom'],
  ];
  function compareText(n) {
    if (n < 1) return 'With your odds, this whole patch has about a 1 in ' + bigWords(1 / n).replace(/^1 /, 'a ') + ' chance of even one. ' +
      (n * SKY_PATCHES >= 1 ? 'Across the whole sky, about ' + bigWords(n * SKY_PATCHES) + '.' : 'Even across the whole sky, probably none: we might be the only ones.');
    if (n < 30) return 'Few enough to name. Each one would be thousands or millions of light-years from the next.';
    for (var i = 0; i < COMPARE.length; i++) {
      if (n >= COMPARE[i][0]) {
        var r = n / COMPARE[i][0];
        return r < 1.5 ? 'About as many as ' + COMPARE[i][1] + '.' : 'About ' + (r < 10 ? +r.toFixed(1) : sig2(r)) + ' times as many as ' + COMPARE[i][1] + '.';
      }
    }
    return '';
  }

  // Green dots on the image: galaxies where it has happened at least once. We can't know which
  // galaxies, so the picks are random, but the first dots sit on real catalogued galaxies (labels.js, in a
  // shuffled order; not the image's bright point sources, which are mostly stars in our own galaxy).
  // Past those, random places in the slice.
  var LIFE_DOTS = 1200, lifeSpots = null;
  function spots() {
    if (lifeSpots) return lifeSpots;
    var rnd = rngFrom(20261010), real = [];
    labels.forEach(function (l) { if (l.k === 'member' || l.k === 'front' || l.k === 'behind') real.push({ x: l.x, y: l.y, real: true }); });
    for (var i = real.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = real[i]; real[i] = real[j]; real[j] = t; }
    lifeSpots = real;
    var tries = 0;
    while (lifeSpots.length < LIFE_DOTS && tries++ < 200000) {
      var x = rnd() * IMG_W, y = rnd() * IMG_H;
      if (maskAt(x, y) > 0.7) lifeSpots.push({ x: x, y: y });
    }
    lifeSpots.forEach(function (p) { p.tw = rnd() * 6.28; });
    return lifeSpots;
  }
  var lifeDots = { shown: 0, goal: 0, lm: 0, lmGoal: 0 }; // lm: log10 of how many times per galaxy, which sets each dot's size
  var RINGS = 6; // on the answer, a few of the dots get a ring and a "maybe here?" so the eye finds them
  function galaxiesWith(n) { return GALAXIES * (1 - Math.exp(-n / GALAXIES)); }
  function drawLifeDots(dt, now) {
    lifeDots.shown += (lifeDots.goal - lifeDots.shown) * (1 - Math.exp(-dt / (reduceMotion ? 40 : 350)));
    lifeDots.lm += (lifeDots.lmGoal - lifeDots.lm) * (1 - Math.exp(-dt / (reduceMotion ? 40 : 300)));
    if (Math.abs(lifeDots.goal - lifeDots.shown) < 0.02) lifeDots.shown = lifeDots.goal;
    var sp = spots(), n = Math.min(sp.length, lifeDots.shown);
    if (n <= 0) return;
    // Bigger when there are few, so a handful of dots still catch the eye at embed size.
    // Once every galaxy has it, the count alone can't change the picture, so the dots grow with how many
    // times it happened in each galaxy: every notch of the slider shows. Few dots are drawn big to be seen.
    var r = clamp(cam.z * 120, 1.6, 3) * (n < 30 ? 2.2 : n < 200 ? 1.5 : clamp(0.45 + 0.16 * lifeDots.lm, 0.45, 1.9));
    for (var i = 0; i < n; i++) {
      var p = sp[i];
      var x = (p.x - cam.x) * cam.z + vw / 2, y = (p.y - cam.y) * cam.z + vh / 2;
      if (x < -10 || y < -10 || x > vw + 10 || y > vh + 10) continue;
      var a = Math.min(1, n - i) * (reduceMotion ? 0.9 : 0.75 + 0.25 * Math.sin(now / 700 + p.tw));
      ctx.globalAlpha = a * 0.3; ctx.fillStyle = '#7dffb6';
      ctx.beginPath(); ctx.arc(x, y, r * 2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a; ctx.fillStyle = '#c8ffe2';
      ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    if (lifeAt >= 0 && LIFE_STAGES[lifeAt].kind === 'result' && !flight) { // the answer: point at a few of them
      var k = Math.min(RINGS, Math.floor(n)), pulse = reduceMotion ? 0.5 : (Math.sin(now / 450) + 1) / 2;
      ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (var j = 0; j < k; j++) {
        var q = sp[j], qx = (q.x - cam.x) * cam.z + vw / 2, qy = (q.y - cam.y) * cam.z + vh / 2;
        if (qx < 0 || qy < 0 || qx > vw || qy > vh) continue;
        ctx.globalAlpha = 0.6 + 0.4 * pulse; ctx.strokeStyle = '#7dffb6'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(qx, qy, 10 + 4 * pulse, 0, Math.PI * 2); ctx.stroke();
        if (j < 2) { ctx.globalAlpha = 0.95; ctx.fillStyle = 'rgba(8,10,22,0.8)'; ctx.fillRect(qx + 15, qy - 9, 84, 18); ctx.fillStyle = '#9ff5c4'; ctx.fillText('maybe here?', qx + 21, qy + 0.5); }
      }
      ctx.textBaseline = 'alphabetic';
    }
    ctx.globalAlpha = 1;
  }

  // The embedding page (the blog post) can hear the reader's answer: a 'start' when the questions begin, and an
  // 'answer' each time the result shows. odds: each guess's chosen log10 odds per try (for 'homes', the log10 of
  // its multiplier). The page checks the message's origin itself.
  function tellParent(msg) {
    if (window.parent === window) return;
    msg.jb = 'patch-of-sky';
    try { window.parent.postMessage(msg, '*'); } catch (e) {}
  }
  function tellAnswer(n) {
    var odds = {};
    LIFE_STAGES.forEach(function (st, i) {
      if (st.kind === 'pick') odds[st.id] = lifePick[i];
      else if (st.kind === 'choice') odds[st.id] = Math.log10(st.opts[lifePick[i]].mult);
    });
    tellParent({ type: 'answer', civilizations: n, odds: odds });
  }
  function lifeShow(k) {
    lifeAt = k;
    var s = LIFE_STAGES[k], picks = LIFE_STAGES.filter(function (t) { return t.kind === 'pick'; }).length;
    lifeStep.textContent = s.kind === 'fact' ? 'What we know · ' + s.title : s.kind === 'result' ? s.title : 'Your guess · ' + s.title;
    lifeBack.hidden = k === 0;
    lifeNext.textContent = s.kind === 'result' ? (MODE === 'life' ? 'Start over' : 'Done') : k === LIFE_STAGES.length - 2 ? 'See the answer' : 'Next';
    if (s.kind === 'result') {
      var n = countAfter(k - 1);
      tellAnswer(n);
      var rows = '<tr><td>Goldilocks planets</td><td>' + bigWords(countAfter(2)) + '</td></tr>';
      for (var i = 3; i < k; i++) {
        var st = LIFE_STAGES[i], odds = st.kind === 'choice' ? st.opts[lifePick[i]].short : oddsLabel(lifePick[i], i);
        rows += '<tr><td>' + st.title + ' <span class="odds">' + odds + '</span></td><td>' + countText(countAfter(i)) + '</td></tr>';
      }
      lifeQ.innerHTML = 'Civilizations that have ever reached space, in this one small patch of sky:' +
        '<span class="life-big">' + (n >= 1 ? bigWords(n) : 'Probably none') + '</span>' +
        '<table class="chain">' + rows + '</table>';
      lifeHint.textContent = compareText(n) + (n >= 1 ? ' And this patch is about 1/70,000 of the sky: if the rest is similar, about ' + bigWords(n * SKY_PATCHES) + ' across the whole sky.' : '') +
        ' These count all of history, not just today.';
      lifePickEl.hidden = true; lifeChoice.hidden = true; lifeCount.hidden = true;
      lifeBack.textContent = 'Change my odds';
      if (!flight) requestAnimationFrame(function () { fly(lifeView(), 700); }); // the result card is taller: refit
    } else {
      lifeQ.textContent = s.q; lifeHint.textContent = s.hint;
      lifeBack.textContent = 'Back';
      lifeCount.hidden = false;
      lifePickEl.hidden = s.kind !== 'pick';
      lifeChoice.hidden = s.kind !== 'choice';
      if (s.kind === 'choice') {
        lifeChoice.innerHTML = '';
        s.opts.forEach(function (o, i) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio');
          b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = o.label; b.lastChild.textContent = o.note;
          b.addEventListener('click', function () { lifePick[k] = i; lifeUpdate(); });
          lifeChoice.appendChild(b);
        });
      }
      if (s.kind === 'pick') { lifeRange.min = -s.max; lifeRange.max = -s.min; lifeRange.step = 1; lifeRange.value = -lifePick[k]; }
    }
    lifeUpdate();
  }
  function lifeUpdate() {
    var s = LIFE_STAGES[lifeAt];
    if (s.kind === 'pick') { lifePick[lifeAt] = -Number(lifeRange.value); lifeVal.textContent = oddsLabel(lifePick[lifeAt], lifeAt); }
    if (s.kind === 'choice') Array.prototype.forEach.call(lifeChoice.children, function (b, i) { b.setAttribute('aria-checked', String(i === lifePick[lifeAt])); });
    var n = countAfter(s.kind === 'result' ? lifeAt - 1 : lifeAt);
    lifeNum.textContent = countText(n); lifeWhat.textContent = n >= 1 ? s.what : '(' + s.what + ': about a 1 in ' + bigWords(1 / n).replace(/^1 /, 'a ') + ' chance of one)';
    // Dots only once guessing starts: before that, every galaxy qualifies.
    var g = s.kind === 'fact' || s.kind === 'choice' ? 0 : galaxiesWith(n), shown = Math.min(LIFE_DOTS, g);
    lifeDots.goal = n < 1 ? 0 : Math.max(1, shown);
    lifeDots.lmGoal = Math.max(0, Math.log10(Math.max(1, n / GALAXIES)));
    if (s.kind === 'fact' || s.kind === 'choice' || n < 1) lifeLegend.textContent = '';
    else if (g > LIFE_DOTS * 1.2) lifeLegend.textContent = 'Each green dot stands for about ' + sig2(g / LIFE_DOTS) + ' galaxies where this has happened' + (g > GALAXIES * 0.95 ? ' (that\'s nearly all of them). Bigger dots: it happened more times in each.' : '.');
    else lifeLegend.textContent = 'Each green dot is one galaxy where this has happened, placed at random: we can\'t know which.';
  }
  lifeRange.addEventListener('input', lifeUpdate);
  lifeNext.addEventListener('click', function () {
    if (lifeAt < LIFE_STAGES.length - 1) lifeShow(lifeAt + 1);
    else if (MODE === 'life') { lifePick = LIFE_STAGES.map(function (st) { return st.def; }); tellParent({ type: 'start' }); lifeShow(0); lifeNext.focus({ preventScroll: true }); }
    else lifeClose();
  });
  lifeBack.addEventListener('click', function () { lifeShow(LIFE_STAGES[lifeAt].kind === 'result' ? 3 : Math.max(0, lifeAt - 1)); });
  function lifeView() { // the whole image, fitted into the space the panel leaves free
    var r = lifeEl.getBoundingClientRect();
    if (r.left > vw * 0.4) { // panel on the right
      var roomW = r.left - 24, z1 = Math.min(roomW / IMG_W, vh / IMG_H) * 0.95;
      return { x: IMG_W / 2 + (vw / 2 - roomW / 2 - 12) / z1, y: IMG_H / 2, z: z1 };
    }
    var roomH = Math.max(vh * 0.3, vh * 0.42), z2 = Math.min(vw / IMG_W, roomH / IMG_H) * 0.95; // panel at the bottom
    return { x: IMG_W / 2, y: IMG_H / 2 + (vh / 2 - roomH / 2 - 8) / z2, z: z2 };
  }
  function lifeOpen() {
    hud.hidden = true; mode = 'life'; step = null; edgeNote.hidden = true; showInfo(null); storyEl.hidden = true;
    lifeEl.hidden = false;
    tellParent({ type: 'start' });
    lifeShow(0);
    fly(lifeView(), 1400);
    lifeNext.focus({ preventScroll: true });
  }
  function lifeClose() {
    lifeAt = -1; lifeEl.hidden = true; lifeDots.goal = 0;
    startExplore();
  }
  document.getElementById('btn-life').addEventListener('click', lifeOpen);

  // ===== What's here: known objects from NED and Gaia ======================================
  // labels.js (dev/build-labels.py) places catalogued objects on the image's pixels using the sky
  // coordinates NASA embedded in it. Rings are coloured by what the object is and how far away.
  var KIND = {
    cluster: { c: '#ffd27a', name: 'Galaxy cluster', key: 'Galaxy cluster' },
    lens: { c: '#ff9de2', name: 'Gravitational lens', key: 'Lens' },
    quasar: { c: '#c9a0ff', name: 'Quasar', key: 'Quasar' },
    sn: { c: '#ff8a5c', name: 'Supernova', key: 'Supernova' },
    star: { c: '#fff3a0', name: 'Star in our galaxy', key: 'Milky Way star' },
    front: { c: '#7fd4ff', name: 'Galaxy in front of the cluster', key: 'Galaxy in front' },
    member: { c: '#d8e0f0', name: 'Galaxy in Abell 3128', key: 'Cluster galaxy' },
    behind: { c: '#ff7a7a', name: 'Galaxy far behind the cluster', key: 'Galaxy behind' },
  };
  var labels = LABELS.filter(function (r) { return maskAt(r[0], r[1]) > 0.3; }).map(function (r) { // only inside Roman's slice
    var o = { x: r[0], y: r[1], k: LABEL_KINDS[r[2]], p: r[3], v: r[4], cat: r[5] };
    if (o.k === 'star') o.temp = r[6] || 0; else { o.title = r[6] || null; o.note = r[7] || null; }
    if (o.k === 'member') o.v = 0.8; // members' redshifts differ by their motion inside the cluster, not by distance
    return o;
  });
  var showLabels = false, picked = null;
  var infoEl = document.getElementById('info'), infoTitle = document.getElementById('info-title'), infoKind = document.getElementById('info-kind');
  var infoNote = document.getElementById('info-note'), infoCat = document.getElementById('info-cat'), labelsBtn = document.getElementById('btn-labels');
  var hudLegend = document.getElementById('hud-legend'), backLink = document.querySelector('.back'), creditEl = document.getElementById('credit');
  function gyrText(t) { return t < 1 ? Math.round(t * 100) * 10 + ' million years' : t.toFixed(1) + ' billion years'; }
  function labelTitle(o) { return o.title || KIND[o.k].name; }
  function labelShort(o) {
    if (o.k === 'star') return 'Star · ' + sig2(o.v) + ' ly';
    if (o.k === 'sn') return labelTitle(o);
    var base = o.title || { member: 'Cluster galaxy', front: 'Galaxy in front', behind: 'Galaxy behind', quasar: 'Quasar', cluster: 'Cluster' }[o.k] || KIND[o.k].name;
    return base + ' · ' + (o.v < 1 ? Math.round(o.v * 100) * 10 + ' million yrs' : o.v.toFixed(1) + ' billion yrs');
  }
  function labelNote(o) {
    var t = gyrText(o.v);
    if (o.note) return o.note.replace('{t}', t);
    if (o.k === 'star') {
      var ly = sig2(o.v);
      var when = o.v < 1900 ? 'around ' + Math.round((2026 - o.v) / 10) * 10 : 'about ' + ly + ' years ago';
      var temp = !o.temp ? '' : o.temp > 6500 ? ' It is hotter than the Sun.' : o.temp > 5300 ? ' It is a lot like the Sun.' : ' It is cooler and redder than the Sun.';
      return 'A star in our own Milky Way, about ' + ly + ' light-years away. Next to everything else here, it is right next door: its light left ' + when + '.' + temp;
    }
    if (o.k === 'member') return 'One of the galaxies of Abell 3128. Its light left about 800 million years ago, before the first animals lived on Earth.';
    if (o.k === 'front') return 'A galaxy between us and the cluster. Its light left about ' + t + ' ago.';
    if (o.k === 'behind') return 'Far behind the cluster. Its light left about ' + t + ' ago' + (o.v > 4.6 ? ', before the Sun and Earth existed.' : '.');
    if (o.k === 'quasar') return 'A giant black hole swallowing gas, shining brighter than a whole galaxy. Its light left about ' + t + ' ago.';
    if (o.k === 'cluster') return 'Another galaxy cluster, far behind Abell 3128. Its light left about ' + t + ' ago.';
    if (o.k === 'sn') return 'A star exploded in a galaxy here. Telescopes on Earth caught it in ' + o.v + '. The explosion itself happened long before: its light had to cross the gap first.';
    return '';
  }
  function ringR(o) { return clamp(cam.z * (o.k === 'cluster' ? 900 : o.k === 'star' ? 50 : 70), o.k === 'cluster' ? 18 : 6, o.k === 'cluster' ? 260 : 34); }
  var drawnLabels = [];
  function drawLabels() {
    drawnLabels = [];
    if (mode === 'tour' && tourObj && !flight) { // the tour shows just its current stop
      var tx = (tourObj.x - cam.x) * cam.z + vw / 2, ty = (tourObj.y - cam.y) * cam.z + vh / 2, tr = ringR(tourObj) * 1.15;
      ctx.globalAlpha = 0.95; ctx.strokeStyle = KIND[tourObj.k].c; ctx.lineWidth = 2.5;
      if (tourObj.k === 'cluster') ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      return;
    }
    if (!showLabels || (mode !== 'explore' && step !== 'tourdone') || flight && step === 'tourdone') return;
    var MAXR = clamp(vw * vh / 6000, 40, 160), MAXT = vw < 640 ? 7 : 18, boxes = []; // fewer on small screens
    [hud, infoEl, mwbar, backLink, creditEl, storyEl].forEach(function (el) { // keep text out from under the panels
      if (el.hidden || el.classList.contains('gone')) return;
      var rc = el.getBoundingClientRect(); boxes.push([rc.left, rc.top, rc.right, rc.bottom]);
    });
    ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (var i = 0; i < labels.length && drawnLabels.length < MAXR; i++) {
      var o = labels[i], x = (o.x - cam.x) * cam.z + vw / 2, y = (o.y - cam.y) * cam.z + vh / 2, r = ringR(o);
      if (x < -r || y < -r || x > vw + r || y > vh + r) continue;
      drawnLabels.push({ o: o, x: x, y: y, r: r });
    }
    for (var j = drawnLabels.length - 1; j >= 0; j--) { // least important first, so the best sit on top
      var d = drawnLabels[j], sel = picked === d.o;
      ctx.globalAlpha = sel ? 1 : 0.8; ctx.strokeStyle = KIND[d.o.k].c; ctx.lineWidth = sel ? 2.5 : d.o.k === 'cluster' ? 1.5 : 1.2;
      if (d.o.k === 'cluster') ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    var texts = 0;
    for (var k = 0; k < drawnLabels.length && texts < MAXT; k++) {
      var e = drawnLabels[k], txt = labelShort(e.o), w = ctx.measureText(txt).width + 10;
      var bx = e.x + e.r * 0.75 + 4, by = e.y - e.r * 0.75 - 9;
      if (bx + w > vw) bx = e.x - e.r * 0.75 - 4 - w;
      var hit = false;
      for (var b = 0; b < boxes.length; b++) if (bx < boxes[b][2] && bx + w > boxes[b][0] && by < boxes[b][3] && by + 18 > boxes[b][1]) { hit = true; break; }
      if (hit || by < 4 || bx < 4 || by + 18 > vh) continue;
      boxes.push([bx, by, bx + w, by + 18]); texts++;
      ctx.globalAlpha = 0.85; ctx.fillStyle = 'rgba(8,10,22,0.85)'; ctx.fillRect(bx, by, w, 18);
      ctx.globalAlpha = 1; ctx.fillStyle = KIND[e.o.k].c; ctx.fillText(txt, bx + 5, by + 9.5);
    }
    ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';
  }
  function pickAt(sx, sy) {
    var best = null, bd = Infinity;
    for (var i = 0; i < drawnLabels.length; i++) {
      var d = drawnLabels[i], dist = Math.hypot(d.x - sx, d.y - sy), reach = Math.max(18, d.r + 6);
      if (d.o.k === 'cluster') { if (dist > Math.max(18, d.r * 0.4)) continue; dist += 30; } // clusters are big: prefer what's inside
      if (dist <= reach && dist < bd) { best = d.o; bd = dist; }
    }
    showInfo(best);
  }
  function showInfo(o) {
    picked = o;
    infoEl.hidden = !o;
    if (!o) return;
    infoTitle.textContent = labelTitle(o);
    infoKind.textContent = KIND[o.k].name; infoKind.style.color = KIND[o.k].c;
    infoKind.hidden = !o.title || o.title === KIND[o.k].name;
    infoNote.textContent = labelNote(o);
    infoCat.textContent = 'Catalog name: ' + o.cat;
  }
  document.getElementById('info-close').addEventListener('click', function () { showInfo(null); });
  function setLabels(on) {
    showLabels = on;
    labelsBtn.textContent = on ? 'Hide labels' : 'What\'s here?';
    labelsBtn.setAttribute('aria-pressed', String(on));
    hudLegend.hidden = !on;
    if (!on) showInfo(null);
  }
  labelsBtn.addEventListener('click', function () { setLabels(!showLabels); });
  hudLegend.innerHTML = Object.keys(KIND).map(function (k) { return '<span><i style="border-color:' + KIND[k].c + '"></i>' + KIND[k].key + '</span>'; }).join('');

  // ===== Input =========================================================================
  var pointers = new Map(), pinch = null, vel = { x: 0, y: 0 }, lastMove = 0;
  function canInteract() { return !flight && (mode === 'explore' || mode === 'life' || mode === 'tour' || step === 'cluster' || step === 'tourdone'); } // zoom
  function canPan() { return !flight && step !== 'allsky'; }
  function firstTouch() { if (step === 'cluster' || step === 'tourdone') startExplore(); }
  canvas.addEventListener('pointerdown', function (e) {
    if (!canPan()) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    vel.x = vel.y = 0; zoomGoal = null;
    if (pointers.size === 1) tap = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    else tap = null;
    canvas.classList.add('dragging');
    if (pointers.size === 2 && canInteract()) {
      var p = Array.from(pointers.values());
      pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2 };
    }
  });
  canvas.addEventListener('pointermove', function (e) {
    var prev = pointers.get(e.pointerId);
    if (!prev || !canPan()) return;
    var now = performance.now(), cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size === 1) {
      var dx = cur.x - prev.x, dy = cur.y - prev.y;
      cam.x -= dx / cam.z; cam.y -= dy / cam.z; clampCenter();
      var dt = Math.max(1, now - lastMove);
      vel.x = 0.7 * vel.x + 0.3 * dx / dt; vel.y = 0.7 * vel.y + 0.3 * dy / dt;
      if (Math.abs(dx) + Math.abs(dy) > 2) firstTouch();
    } else if (pointers.size === 2 && pinch) {
      var p = Array.from(pointers.values());
      var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
      cam.x -= (mx - pinch.mx) / cam.z; cam.y -= (my - pinch.my) / cam.z;
      zoomAt(mx, my, cam.z * d / pinch.d);
      pinch = { d: d, mx: mx, my: my };
      firstTouch();
    }
    lastMove = now;
  });
  var tap = null;
  function up(e) {
    if (tap && pointers.size === 1 && pointers.has(e.pointerId) && e.type === 'pointerup' && performance.now() - tap.t < 450 &&
        Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8 && showLabels && (mode === 'explore' || step === 'tourdone')) { firstTouch(); pickAt(e.clientX, e.clientY); }
    tap = null;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      canvas.classList.remove('dragging');
      if (performance.now() - lastMove > 80) vel.x = vel.y = 0;
    }
  }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (!canInteract()) return;
    firstTouch();
    var dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? vh : 1);
    var k = e.ctrlKey ? 0.01 : 0.0018; // ctrlKey = trackpad pinch
    var base = zoomGoal ? zoomGoal.z : cam.z;
    zoomGoal = { z: clamp(base * Math.exp(-dy * k), minZ(), MAX_Z), sx: e.clientX, sy: e.clientY };
  }, { passive: false });
  // Safari sends a trackpad pinch as gesture events, not as ctrl+wheel; without these it zooms nothing.
  var gestureZ = null;
  canvas.addEventListener('gesturestart', function (e) { e.preventDefault(); gestureZ = cam.z; zoomGoal = null; });
  canvas.addEventListener('gesturechange', function (e) {
    e.preventDefault();
    if (gestureZ === null || !canInteract()) return;
    firstTouch();
    zoomAt(e.clientX, e.clientY, gestureZ * e.scale);
  });
  canvas.addEventListener('gestureend', function (e) { e.preventDefault(); gestureZ = null; });
  canvas.addEventListener('dblclick', function (e) {
    if (!canInteract()) return;
    firstTouch();
    zoomGoal = { z: clamp(cam.z * (e.shiftKey ? 0.4 : 2.5), minZ(), MAX_Z), sx: e.clientX, sy: e.clientY };
  });
  window.addEventListener('keydown', function (e) { // Enter moves the story on, wherever focus is (the article says "keep pressing Enter")
    if (e.key !== 'Enter' || e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.tagName === 'SUMMARY' || !aboutEl.hidden) return;
    if (!lifeEl.hidden) { e.preventDefault(); lifeNext.click(); }
    else if (!storyEl.hidden && !storyEl.classList.contains('gone')) { e.preventDefault(); storyBtn.click(); }
  });
  window.addEventListener('keydown', function (e) {
    if (!canPan() || e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    if (mode === 'life' && !lifePickEl.hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { // arrows set the odds
      lifeRange.value = Number(lifeRange.value) + (e.key === 'ArrowRight' ? 1 : -1); lifeUpdate(); e.preventDefault(); return;
    }
    var stepPx = 120 / cam.z;
    if (!canInteract() && (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_')) return;
    if (e.key === '+' || e.key === '=') zoomGoal = { z: clamp(cam.z * 1.6, minZ(), MAX_Z), sx: vw / 2, sy: vh / 2 };
    else if (e.key === '-' || e.key === '_') zoomGoal = { z: clamp(cam.z / 1.6, minZ(), MAX_Z), sx: vw / 2, sy: vh / 2 };
    else if (e.key === 'ArrowLeft') cam.x -= stepPx;
    else if (e.key === 'ArrowRight') cam.x += stepPx;
    else if (e.key === 'ArrowUp') cam.y -= stepPx;
    else if (e.key === 'ArrowDown') cam.y += stepPx;
    else return;
    firstTouch(); clampCenter();
  });

  // ===== HUD ===========================================================================
  var btnFit = document.getElementById('btn-fit');
  var hudW = document.getElementById('hud-width'), hudLy = document.getElementById('hud-ly');
  var hudMw = document.getElementById('hud-mw'), hudMwLabel = document.getElementById('hud-mw-label'), hudGal = document.getElementById('hud-gal'), hudGalLabel = document.getElementById('hud-gal-label');
  var hudMoon = document.getElementById('hud-moon'), hudMoonLabel = document.getElementById('hud-moon-label');
  var mwbar = document.getElementById('mwbar'), mwLine = mwbar.querySelector('.mwbar-line');
  var edgeNote = document.getElementById('edge-note');
  var hudStars = document.getElementById('hud-stars'), hudStarsRow = document.getElementById('hud-stars-row');
  function sig2(n) { if (n < 100) return Math.round(n).toLocaleString(); var p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return (Math.round(n / p) * p).toLocaleString(); }
  function angle(arcsec) {
    if (arcsec >= 3600) return (arcsec / 3600).toFixed(1) + '°';
    if (arcsec >= 60) return (arcsec / 60).toFixed(arcsec < 600 ? 1 : 0) + '′';
    return arcsec.toFixed(0) + '″';
  }
  function moonWidths(arcsec) { // the view's width, measured against the full Moon (31 arcminutes)
    var m = arcsec / 1860;
    if (m >= 1.5) return { n: (m < 10 ? +m.toFixed(1) : sig2(m)) + ' full Moons', l: 'side by side would span this view' };
    if (m >= 0.75) return { n: 'About 1 full Moon', l: 'would span this view' };
    return { n: '1/' + sig2(1 / m) + ' of the Moon', l: 'wide, compared with the full Moon' };
  }
  function lightYears(ly) { return ly >= 1e6 ? (ly / 1e6).toFixed(ly < 1e7 ? 1 : 0) + ' million ly' : sig2(ly) + ' ly'; }
  var lastHud = '';
  function updateHud(imgA) {
    var inSlice = maskAt(cam.x, cam.y) > 0.15;
    edgeNote.hidden = !(mode === 'explore' && !inSlice && imgA > 0.6);
    var key = cam.x.toFixed(0) + cam.y.toFixed(0) + cam.z.toPrecision(4) + vw + vh;
    if (key === lastHud || hud.hidden) return;
    lastHud = key;
    var home0 = home(), atHome = cam.z <= home0.z * 1.03 && Math.abs(cam.x - home0.x) * cam.z < 8 && Math.abs(cam.y - home0.y) * cam.z < 8;
    btnFit.disabled = atHome; // already showing the whole picture
    var wpx = vw / cam.z, ly = wpx * LY_PX, mw = ly / MW_LY;
    hudW.textContent = angle(wpx * ARCSEC_PX);
    hudLy.textContent = lightYears(ly);
    if (mw >= 1.5) { hudMw.textContent = sig2(mw); hudMwLabel.textContent = 'Milky Ways would fit side by side'; }
    else if (mw >= 0.67) { hudMw.textContent = '1'; hudMwLabel.textContent = 'Milky Way would just about span this view'; }
    else { hudMw.textContent = '1/' + Math.round(1 / mw); hudMwLabel.textContent = 'of the Milky Way\'s width fits in this view'; }
    // Galaxies: the share of the slice that is on screen, summed exactly through the mask.
    var hpx = vh / cam.z;
    var g = GALAXIES * sliceShare(cam.x - wpx / 2, cam.y - hpx / 2, cam.x + wpx / 2, cam.y + hpx / 2);
    hudGal.textContent = g < 1 ? '?' : g < 10 ? 'a few' : '≈ ' + sig2(g);
    hudGalLabel.textContent = g < 1 ? 'galaxies here: Roman hasn\'t looked yet' : 'galaxies in view';
    var mw2 = moonWidths(wpx * ARCSEC_PX); hudMoon.textContent = mw2.n; hudMoonLabel.textContent = mw2.l;
    hudStars.textContent = g < 1 ? '?' : '≈ ' + bigWords(g * STARS_PER_GAL);
    hudStarsRow.hidden = g < 1;
    var bar = MW_LY / LY_PX * cam.z;
    if (bar > 24 && bar < vw * 0.6) { mwbar.hidden = false; mwLine.style.width = bar + 'px'; } else mwbar.hidden = true;
  }

  // ===== Loop ==========================================================================
  var statusEl = document.getElementById('status');
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(64, now - last); last = now; frameNo++;

    if (flight) {
      var t = clamp((now - flight.t0) / flight.dur, 0, 1), e = flight.ease(t);
      var la = Math.log(flight.from.z), lb = Math.log(flight.to.z), pe = e, hump = 0;
      if (flight.swoop) { // zoom out through the swoop level, then in; the centre travels mostly while zoomed out
        hump = Math.max(0, (la + lb) / 2 - Math.log(flight.swoop));
        pe = smooth(0.15, 0.85, e);
      }
      cam.x = flight.from.x + (flight.to.x - flight.from.x) * pe;
      cam.y = flight.from.y + (flight.to.y - flight.from.y) * pe;
      cam.z = Math.exp(la + (lb - la) * e - 4 * hump * e * (1 - e));
      if (flight.tick) flight.tick(e);
      if (t >= 1) { var done = flight.done; flight = null; if (done) done(); }
    } else if (zoomGoal) {
      var nz = cam.z * Math.pow(zoomGoal.z / cam.z, 1 - Math.exp(-dt / 70));
      if (Math.abs(Math.log(zoomGoal.z / nz)) < 0.002) nz = zoomGoal.z;
      zoomAt(zoomGoal.sx, zoomGoal.sy, nz);
      if (nz === zoomGoal.z) zoomGoal = null;
    } else if (pointers.size === 0 && (vel.x || vel.y) && canPan()) {
      cam.x -= vel.x * dt / cam.z; cam.y -= vel.y * dt / cam.z; clampCenter();
      var decay = Math.exp(-dt / 250); vel.x *= decay; vel.y *= decay;
      if (Math.abs(vel.x) + Math.abs(vel.y) < 0.01) vel.x = vel.y = 0;
    }
    marker.a += (marker.goal - marker.a) * (1 - Math.exp(-dt / (reduceMotion ? 60 : 300)));
    groundA += ((cam.z >= introZ() * 0.7 || moonFill.on ? 1 : 0) - groundA) * (1 - Math.exp(-dt / 250));

    loadTiles(targetLevel());
    evict();

    var imgA = imageAlpha();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = SKY; ctx.fillRect(0, 0, vw, vh);
    drawGlow();
    drawStars(imgA);
    drawImageLayer(imgA);
    drawRealStars(imgA);
    drawLifeDots(dt, now);
    drawLabels();
    drawMoons(dt);
    drawGround();
    drawMarker();
    drawAllSky(dt, now);
    updateHud(imgA);
    keepHash(now);

    if (failCount >= 6 && loadedCount === 0 && statusEl.hidden) statusEl.hidden = false;
    requestAnimationFrame(frame);
  }

  // ===== About, credits, errors ============================================================
  var aboutEl = document.getElementById('about');
  function setAbout(on) { aboutEl.hidden = !on; if (on) document.getElementById('about-close').focus({ preventScroll: true }); }
  document.getElementById('btn-about').addEventListener('click', function () { setAbout(aboutEl.hidden); });
  document.getElementById('btn-how').addEventListener('click', function () { setAbout(true); });
  document.getElementById('about-close').addEventListener('click', function () { setAbout(false); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setAbout(false); showInfo(null); } });
  document.getElementById('status-retry').addEventListener('click', function () { // forget the failures and ask again
    cache.forEach(function (t, k) { if (t.err) cache.delete(k); });
    failCount = 0; statusEl.hidden = true;
  });
  allskyListen();

  // ===== Start =========================================================================
  // Each mode hides what isn't its job and starts where its story starts.
  function hideEl(id) { document.getElementById(id).hidden = true; }
  if (MODE !== 'full') hideEl('btn-sky');
  if (MODE === 'zoom') { hideEl('btn-life'); hideEl('btn-labels'); hideEl('btn-tour'); }
  if (MODE === 'tour') hideEl('btn-life');
  var DEEP = MODE === 'full' ? location.hash.slice(1) : '';
  function restart() {
    flight = null; zoomGoal = null; marker.goal = 0; marker.a = 0; moonFill.on = false; moonFill.r = 0; moonFill.s = 0; allsky.goal = 0;
    hud.hidden = true; showInfo(null); tourObj = null; tourAt = -1;
    if (MODE === 'full' || MODE === 'patch') { cam.x = IMG_W / 2; cam.y = IMG_H / 2; cam.z = introZ(); showStep('sky'); }
    else if (MODE === 'zoom') { var h = home(); cam.x = h.x; cam.y = h.y; cam.z = h.z; showStep('cluster'); }
    else if (MODE === 'tour') { var h2 = home(); cam.x = h2.x; cam.y = h2.y; cam.z = h2.z; showStep('tourintro'); }
    else if (MODE === 'life') { var h3 = home(); cam.x = h3.x; cam.y = h3.y; cam.z = h3.z; lifeOpen(); }
  }
  function deepLink(id) { // #lens, #quasar ...: straight to that object, labels on
    var t = null; tour().forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return false;
    var h = home(); cam.x = h.x; cam.y = h.y; cam.z = h.z;
    startExplore(); storyEl.hidden = true; setLabels(true);
    fly(centreOn(t.obj, tourZ(tour().indexOf(t))), 2400, function () { showInfo(t.obj); });
    return true;
  }
  // Share this view (full explorer only): while exploring, the address keeps the view as #v=x,y,zoom (image
  // pixels at the centre, rounded; zoom in screen px per image px, 3 significant figures). Opening such an
  // address skips the story and starts exploring right there.
  function viewHash() { return '#v=' + Math.round(cam.x) + ',' + Math.round(cam.y) + ',' + Number(cam.z.toPrecision(3)); }
  function viewLink(v) {
    var m = /^v=(-?[\d.]+),(-?[\d.]+),([\d.e-]+)$/.exec(v);
    if (!m) return false;
    cam.x = +m[1]; cam.y = +m[2];
    startExplore(); storyEl.hidden = true;
    cam.z = clamp(+m[3], minZ(), MAX_Z); clampCenter();
    return true;
  }
  var lastHash = 0;
  function keepHash(now) {
    if (MODE !== 'full' || !history.replaceState || now - lastHash < 400) return;
    lastHash = now;
    var h = mode === 'explore' && !flight ? viewHash() : '';
    if (!h && !/^#v=/.test(location.hash)) return; // leave other addresses (#lens) alone
    if (h !== location.hash) history.replaceState(null, '', location.pathname + location.search + h);
  }
  var shareBtn = document.getElementById('btn-share');
  if (MODE !== 'full') shareBtn.hidden = true;
  shareBtn.addEventListener('click', function () {
    lastHash = 0; keepHash(performance.now() + 1000);
    var url = location.href, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    function said(t) { shareBtn.textContent = t; setTimeout(function () { shareBtn.textContent = 'Share this view'; }, 2000); }
    if (coarse && navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { said('Link copied'); }, function () { window.prompt('Copy this link:', url); });
    else window.prompt('Copy this link:', url);
  });
  if (!(DEEP && (viewLink(DEEP) || deepLink(DEEP)))) restart();
  requestAnimationFrame(frame);

  // For dev checks
  window.__sky = { MODE: MODE, tourGo: tourGo, showStep: showStep, allsky: allsky, moonFill: moonFill, showInfo: showInfo, labels: labels, setLabels: setLabels, lifeOpen: lifeOpen, lifeShow: lifeShow, cam: cam, cache: cache, maskAt: maskAt, state: function () { return { mode: mode, step: step, loaded: loadedCount, failed: failCount, level: targetLevel(), imgA: imageAlpha() }; } };
})();

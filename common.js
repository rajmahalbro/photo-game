// Shared by the guest page (index.html), dashboard (gallery.html) and audience screen (screen.html).
var EXEC = 'https://script.google.com/macros/s/AKfycbwQ655otHkKiDgf3yTFR2SjloXX1K-gqqN3W__pvFCsiYKw5GhkcxPbwVb7eNDvDoTc/exec';
// Colour palettes: id, name, good for, swatches [bg, ink, accent, accent2], default font
var PALETTES = [
  ['raj', 'PartyBox', 'The house look: any party', ['#0b0b0e', '#f6f4ef', '#ff2d3d', '#3be8ff'], 'unbounded', '🎤'],
  ['retro', 'Retro Disco', 'Retro, 70s–90s nights', ['#1d1433', '#fff6e5', '#ff8a1f', '#19c3b1'], 'righteous', '🕺'],
  ['glitz', 'Glitz Gala', 'Awards, galas, black tie', ['#070605', '#fbf3dc', '#e2b84a', '#f7e3a1'], 'cinzel', '🥂'],
  ['midnight', 'Midnight Silver', 'Corporate formal, tech', ['#0b1530', '#eef2fa', '#c7d0e0', '#5b8cff'], 'bebas', '✨'],
  ['clean', 'Clean Corporate', 'Conferences, daytime', ['#f5f6f8', '#16181d', '#2b59ff', '#00a37a'], 'poppins', '🎉'],
  ['emerald', 'Emerald & Gold', 'Hari Raya, festive', ['#062b1f', '#f6f1dc', '#d9b44a', '#2fbf71'], 'playfair', '🌙'],
  ['red', 'Lucky Red', 'CNY, Deepavali, festive', ['#5a0b0b', '#fff3df', '#ffcf4d', '#ff6b4a'], 'cinzel', '🧧'],
  ['blush', 'Blush & Rose Gold', 'Weddings, D&D, launches', ['#fbf1ef', '#3b2a2a', '#c7837a', '#d79a8a'], 'vibes', '💐'],
  ['neon', 'Neon Night', 'Parties, Y2K, music', ['#0a0614', '#ffffff', '#ff2fa8', '#21e6ff'], 'bungee', '🪩'],
  ['retronights', 'Retro Nights', 'Neon 70s–90s, disco, arcade', ['#0b0a36', '#ffffff', '#f7e06a', '#2ee6ff'], 'pacifico', '🪩'],
  ['noir', 'Hollywood Noir', 'Gatsby, movie night', ['#0a0a0a', '#ffffff', '#ffffff', '#9e9e9e'], 'playfair', '🎬'],
  ['xmas', 'Christmas', 'Christmas parties, December', ['#0f2b1e', '#ffffff', '#e63946', '#f2c14e'], 'unbounded', ''],
  ['cola', 'Cola Blue', 'Bold blue, red and white (Pepsi-inspired)', ['#00205b', '#ffffff', '#e32934', '#4aa3ff'], 'unbounded', ''],
  ['go', 'Go Green', 'Fresh green and white (Grab-inspired)', ['#00a650', '#ffffff', '#04613a', '#c8f7dc'], 'unbounded', ''],
  ['blackgold', 'Black Gold', 'Black, gold and white: premium nights', ['#0a0a0a', '#ffffff', '#d4af37', '#f3e3b0'], 'unbounded', ''],
  ['custom', 'Client theme', 'From the client\u2019s holding screen', ['#0b0b0e', '#f6f4ef', '#ff2d3d', '#3be8ff'], 'unbounded', '✨']
];
// Font pairings: id, name, good for, title font, title weight
var FONTS = [
  ['unbounded', 'Unbounded + Instrument Sans', 'Raj Mahal brand', 'Unbounded', 800],
  ['righteous', 'Righteous + Inter', 'Retro, fun', 'Righteous', 400],
  ['cinzel', 'Cinzel + Inter', 'Gala, awards', 'Cinzel', 800],
  ['playfair', 'Playfair + Inter', 'Elegant, classic', 'Playfair Display', 700],
  ['bebas', 'Bebas Neue + Montserrat', 'Bold corporate', 'Bebas Neue', 400],
  ['vibes', 'Great Vibes + Montserrat', 'Weddings', 'Great Vibes', 400],
  ['bungee', 'Bungee + Inter', 'Party, neon', 'Bungee', 400],
  ['pacifico', 'Pacifico + Poppins', 'Retro script', 'Pacifico', 400],
  ['poppins', 'Poppins', 'Friendly, family day', 'Poppins', 700]
];
// The colourways offered in the Game Menu (others stay available by link for older events)
var COLOURWAYS = ['raj', 'xmas', 'cola', 'go', 'blackgold'];
function findP(id) { for (var i = 0; i < PALETTES.length; i++) if (PALETTES[i][0] === id) return PALETTES[i]; return null; }
function findF(id) { for (var i = 0; i < FONTS.length; i++) if (FONTS[i][0] === id) return FONTS[i]; return null; }
function cleanEvent(s) { return (String(s || '').replace(/[^\w &'().-]/g, '').trim().slice(0, 60)) || 'My Event'; }
function cleanTheme(t) { return findP(t) ? t : 'raj'; }
function cleanFont(f, theme) { return findF(f) ? f : findP(cleanTheme(theme))[4]; }
function themeClass(theme, font) { return 'p-' + cleanTheme(theme) + ' f-' + cleanFont(font, theme); }
function themeEmoji(theme) { return findP(cleanTheme(theme))[5]; }
function api(params, body) {
  var url = EXEC + '?' + new URLSearchParams(params).toString();
  return fetch(url, body ? { method: 'POST', body: JSON.stringify(body) } : {})
    .then(function (r) { return r.json(); })
    .then(function (j) { if (!j.ok) throw new Error(j.error || 'Something went wrong'); return j.data; });
}
function guestLink(ev, theme, font, custom) {
  var base = location.href.split('?')[0].replace(/(index|gallery|screen)\.html$/, '');
  return base + '?' + new URLSearchParams(themeParams(ev, theme, font, custom)).toString();
}
function themeParams(ev, theme, font, custom) {
  var p = { event: ev, theme: cleanTheme(theme), font: cleanFont(font, theme) };
  if (p.theme === 'custom' && customVars(custom)) p.c = custom;
  return p;
}
function qrSvg(text) { var q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 0 }); }
function fmtTime(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
// Screen transitions + timer styles (chosen in the dashboard's Settings tab, saved per laptop)
var MOTIONS = [
  ['wipe', '🟥', 'Red curtain', 'A curtain in your theme colour sweeps across.'],
  ['circle', '', 'Circle out', 'A circle bursts out from the centre, then opens on the new screen.'],
  ['checker', '', 'Checkerboard', 'Squares flip in across the screen, then flip away.'],
  ['blinds', '', 'Blinds', 'Vertical strips close like blinds, then open again.'],
  ['diamond', '', 'Diamond', 'A diamond grows from the centre, then shrinks away.'],
  ['slide', '➡️', 'Slide', 'The new screen pushes the old one off.'],
  ['zoom', '🔍', 'Zoom through', 'The old screen zooms away, then the new one flies in.'],
  ['rise', '⬆️', 'Rise up', 'The old screen drops away, then pieces pop up one by one.']
];
var TIMERS = [
  ['flip', '🕰️', 'Flip clock', 'Split-flap digits that flip every second.'],
  ['ring', '⭕', 'Shrinking ring', 'A ring drains around the number.'],
  ['fuse', '🔥', 'Burning fuse', 'A flame burns down the fuse.'],
  ['led', '🚨', 'Game-show LED', 'Glowing digits, like a studio countdown.']
];
var COVERS = ['wipe', 'circle', 'checker', 'blinds', 'diamond'];   // transitions that cover the screen in the theme colour, swap, then uncover
function cleanMotion(m) { return MOTIONS.some(function (x) { return x[0] === m; }) ? m : 'wipe'; }
function cleanTimer(t) { return TIMERS.some(function (x) { return x[0] === t; }) ? t : 'flip'; }
// Moving backgrounds (Raj's own clips, stored greyscale in bg/). Tinted with the theme colour on the screen, kept subtle.
// Chosen per event in the Game Menu's Settings; every audience screen follows it live.
var BGS = [
  ['none', 'Plain', 'Just the theme colour, nothing moving.'],
  ['dust', 'Floating dust', 'Tiny specks drifting through the light.'],
  ['smoke', 'Silk smoke', 'Soft ribbons of smoke curling slowly.'],
  ['streaks', 'Light streaks', 'Diagonal beams gliding across.'],
  ['liquid', 'Liquid glow', 'A slow, flowing glow.'],
  ['tunnel', 'Neon tunnel', 'Rings pulsing out from the centre.'],
  ['waves', 'Soft waves', 'Gentle colour waves drifting by.']
];
function cleanBg(b) { return BGS.some(function (x) { return x[0] === b; }) ? b : 'dust'; }
function eventBg(ev) { try { return cleanBg(localStorage.getItem('rm-bg:' + cleanEvent(ev))); } catch (x) { return 'dust'; } }
function setEventBg(ev, b) { try { localStorage.setItem('rm-bg:' + cleanEvent(ev), cleanBg(b)); } catch (x) {} }
function isLightColour(c) { var m = String(c).match(/\d+(\.\d+)?/g); if (!m || m.length < 3) { var h = String(c).trim().replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&'); if (h.length < 6) return false; m = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] > 150; }
// WebM first (Chrome/Edge/Firefox), MP4 for Safari
function bgSources(k) { return '<source src="bg/' + k + '.webm?v=1" type="video/webm"><source src="bg/' + k + '.mp4?v=1" type="video/mp4">'; }
var bgFxEv = '';
function bgFx(ev) {
  if (ev != null) bgFxEv = ev;
  var kind = eventBg(bgFxEv), w = document.getElementById('bgfx');
  if (!w) {
    var css = document.createElement('style');
    css.textContent = '#bgfx{position:fixed;inset:0;z-index:0;pointer-events:none;background:var(--accent);isolation:isolate;opacity:.3;mix-blend-mode:screen;transition:opacity .8s}' +
      '#bgfx video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply}' +
      '#bgfx.lite{opacity:.22;mix-blend-mode:multiply}#bgfx.lite video{mix-blend-mode:screen;filter:invert(1)}' +
      '#bgfx.off{opacity:0}@media (prefers-reduced-motion:reduce){#bgfx{display:none}}';
    document.head.appendChild(css);
    w = document.createElement('div'); w.id = 'bgfx'; w.innerHTML = '<video muted loop playsinline autoplay></video>';
    var bd = document.getElementById('backdrop');
    if (bd) bd.parentNode.insertBefore(w, bd.nextSibling); else document.body.insertBefore(w, document.body.firstChild);
    window.addEventListener('storage', function (e) { if (e.key === 'rm-bg:' + cleanEvent(bgFxEv)) bgFx(); });
  }
  var v = w.firstChild, src = kind === 'none' ? '' : kind;
  w.classList.toggle('lite', isLightColour(getComputedStyle(document.body).getPropertyValue('--bg') || getComputedStyle(document.body).backgroundColor));
  w.classList.toggle('off', !src);
  document.body.classList.toggle('has-bgfx', !!src);   // screens drop their own spotlights so the background stays just a background
  if (src && v.dataset.k !== src) { v.dataset.k = src; v.innerHTML = bgSources(src); v.load(); var pr = v.play(); if (pr) pr.catch(function () {}); }
  if (!src && v.dataset.k) { v.dataset.k = ''; v.pause(); v.innerHTML = ''; v.load(); }
}

// ---- Client theme from an uploaded holding screen ----
// Colours travel as "bg-ink-accent-accent2" (6-digit hex each) so the guest page link can carry them.
function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgbHex(c) { return '#' + c.map(function (v) { return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2); }).join(''); }
function mixHex(a, b, t) { var x = hexRgb(a), y = hexRgb(b); return rgbHex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; })); }
function lum(c) { c = typeof c === 'string' ? hexRgb(c) : c;
  var v = c.map(function (u) { u /= 255; return u <= 0.03928 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4); });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function customVars(c) {
  var p = String(c || '').split('-');
  if (p.length !== 4 || !p.every(function (x) { return /^[0-9a-f]{6}$/i.test(x); })) return null;
  var bg = '#' + p[0], a = '#' + p[2], a2 = '#' + p[3], ink = inkFor(bg);
  // Headings and accents must stand out on the background too
  for (var n = 0; n < 8 && contrast(a, bg) < 4.5; n++) a = mixHex(a, ink, 0.18);
  for (n = 0; n < 8 && contrast(a2, bg) < 3; n++) a2 = mixHex(a2, ink, 0.18);
  return { '--bg': bg, '--card': mixHex(bg, ink, 0.08), '--ink': ink, '--muted': ink + 'b3',
           '--accent': a, '--accent2': a2, '--btnInk': lum(a) > 0.4 ? '#111111' : '#ffffff' };
}
// Raj's rule: text is white on a dark background and near-black on a bright one, never a brand colour
function isDarkBg(bg) { return contrast('#ffffff', bg) >= contrast('#000000', bg); }
function inkFor(bg) {
  return isDarkBg(bg) ? '#ffffff' : '#141414';   // text is only ever a shade of white or black
}
function applyCustom(el, c) {
  var v = customVars(c);
  ['--bg', '--card', '--ink', '--muted', '--accent', '--accent2', '--btnInk'].forEach(function (k) {
    if (v) el.style.setProperty(k, v[k]); else el.style.removeProperty(k); });
  return v;
}
// Reads an image and picks: background (the big colour, mostly from the edges), text (light or dark),
// and the two strongest brand colours that stand out from the background.
function extractColours(img) {
  var w = 120, h = Math.max(1, Math.round(120 * img.height / img.width)), cv = document.createElement('canvas');
  cv.width = w; cv.height = h; var g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  var d = g.getImageData(0, 0, w, h).data, bins = {};
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    var i = (y * w + x) * 4; if (d[i + 3] < 128) continue;
    var k = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4);
    var b = bins[k] || (bins[k] = { n: 0, e: 0, r: 0, g: 0, b: 0 });
    b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2];
    if (x < 4 || y < 4 || x >= w - 4 || y >= h - 4) b.e++;
  }
  var list = Object.keys(bins).map(function (k) { var b = bins[k]; return { n: b.n, e: b.e, c: [b.r / b.n, b.g / b.n, b.b / b.n] }; });
  if (!list.length) return null;
  list.sort(function (a, b) { return (b.n + b.e * 4) - (a.n + a.e * 4); });
  var bg = list[0].c, bgHex = rgbHex(bg);
  function sat(c) { var mx = Math.max.apply(null, c), mn = Math.min.apply(null, c); return mx === 0 ? 0 : (mx - mn) / mx; }
  function dist(a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)); }
  var cands = list.filter(function (o) { return dist(o.c, bg) > 90 && o.n >= 3; })
    .map(function (o) { o.s = Math.sqrt(o.n) * (0.25 + sat(o.c)) * (dist(o.c, bg) / 441); return o; })
    .sort(function (a, b) { return b.s - a.s; });
  var inkHex = inkFor(bgHex);
  var a1 = cands[0] ? cands[0].c : hexRgb(inkHex);
  var rest = cands.filter(function (o) { return dist(o.c, a1) > 90; });
  var a2 = rest[0] ? rest[0].c : null;
  var a1Hex = rgbHex(a1), a2Hex = a2 ? rgbHex(a2) : mixHex(a1Hex, inkHex, 0.45);
  // Make sure the brand colours can be read on the background
  for (var n = 0; n < 6 && contrast(a1Hex, bgHex) < 3; n++) a1Hex = mixHex(a1Hex, inkHex, 0.2);
  for (n = 0; n < 6 && contrast(a2Hex, bgHex) < 3; n++) a2Hex = mixHex(a2Hex, inkHex, 0.2);
  return [bgHex, inkHex, a1Hex, a2Hex].map(function (x) { return x.slice(1); }).join('-');
}

// ---- Client logo (per event) ----
// Kept on this laptop for speed and saved online (Apps Script "setlogo") so guests' phones and other laptops get it too.
function logoKey(ev) { return 'rm-logo:' + cleanEvent(ev); }
function eventLogo(ev) { try { return localStorage.getItem(logoKey(ev)) || ''; } catch (x) { return ''; } }
function keepLogo(ev, img) { try { if (img) localStorage.setItem(logoKey(ev), img); else localStorage.removeItem(logoKey(ev)); } catch (x) {} }
function fetchLogo(ev) { return api({ action: 'logo', event: cleanEvent(ev) }).then(function (img) { img = /^data:image\//.test(img || '') ? img : ''; keepLogo(ev, img); return img; }); }
function saveLogo(ev, pin, img) { return api({}, { action: 'setlogo', event: cleanEvent(ev), pin: pin, image: img || '' }); }
// Shrinks an uploaded logo (max 640 x 320) and keeps its transparent background
function readLogoFile(file, cb) {
  var url = URL.createObjectURL(file), img = new Image();
  img.onload = function () {
    var s = Math.min(1, 640 / img.width, 320 / img.height), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.width * s)); cv.height = Math.max(1, Math.round(img.height * s));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    var out = cv.toDataURL('image/png'); if (out.length > 1500000) out = cv.toDataURL('image/webp', 0.9);
    cb(out);
  };
  img.onerror = function () { URL.revokeObjectURL(url); cb(''); };
  img.src = url;
}

/* "Table 4 - 124303.jpg" -> "Table 4": photo labels without the upload stamp or file type */
function tableLabel(t) {
  var s = String(t == null ? '' : t).trim().replace(/\.(jpe?g|png|webp|heic|gif)$/i, '')
    .replace(/\s+-\s+\d{4,}$/, '').replace(/^table(?![a-z])\s*/i, '').trim();
  return 'Table ' + (s || '?');
}

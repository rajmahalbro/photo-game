// Raj Mahal Lucky Draw: shared by the dashboard (draw.html) and the audience screen (draw-screen.html).
// Games: Light Trail Race, Mystery Envelope Wall, Balloon Pop. Winners are picked with the browser's
// crypto random first; the animations are then drawn from a seed so the preview and venue screen match.
var DRAW_CH = 'rajmahal-draw';
var GAMES = {
  race: { name: 'Light Trail Race', emo: '🏁', short: 'Race' },
  env: { name: 'Mystery Envelope Wall', emo: '✉️', short: 'Envelopes' },
  balloon: { name: 'Balloon Pop', emo: '🎈', short: 'Balloons' }
};
var RACER_COLS = ['#ff2d3d', '#3be8ff', '#ffd23f', '#ff3da5', '#2ee08a', '#a78bfa', '#ff8a1f', '#f6f4ef'];

function seededRng(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fairInt(n) {   // unbiased 0..n-1 from crypto
  var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
  do { crypto.getRandomValues(a); } while (a[0] >= lim);
  return a[0] % n;
}
function newSeed() { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]; }
function fairShuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = fairInt(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

// ---------- Race model: each racer has a speed curve 1 + Σ a·sin(ωt+φ) (always > 0, so nobody runs backwards).
// The winner reaches the line at exactly `dur`; a runner-up is only a hair behind, the rest spread out.
function raceModel(run) {
  var r = seededRng(run.seed), n = run.names.length, dur = run.dur, out = [];
  var runnerUp = n > 1 ? (run.win + 1 + Math.floor(r() * (n - 1))) % n : -1;
  for (var i = 0; i < n; i++) {
    var T = i === run.win ? dur : i === runnerUp ? dur * (1.012 + r() * 0.01) : dur * (1.03 + Math.pow(r(), 1.4) * 0.3);
    var terms = [];
    for (var k = 0; k < 3; k++) terms.push([0.1 + r() * 0.17, 2 * Math.PI * (0.5 + r() * 2.2) / dur, r() * 2 * Math.PI]);
    var m = { T: T, terms: terms }; m.norm = raceP(m, T); out.push(m);
  }
  return out;
}
function raceP(m, t) { var s = t; m.terms.forEach(function (q) { s += q[0] * (Math.cos(q[2]) - Math.cos(q[1] * t + q[2])) / q[1]; }); return s; }
function raceProgress(m, t) { if (t <= 0) return 0; if (t >= m.T) return 1; return Math.min(1, raceP(m, t) / m.norm); }

// ---------- Names: from .xlsx / .csv / pasted text. Column A = name, column B (optional) = table / department.
function parseRows(rows) {
  rows = rows.map(function (r) { return r.map(function (c) { return String(c == null ? '' : c).trim(); }); })
             .filter(function (r) { return r[0]; });
  if (rows.length && /^(full\s*)?names?$|^nama$|^participant|^staff/i.test(rows[0][0])) rows.shift();   // header row
  return rows.map(function (r) { return { n: r[0].slice(0, 60), d: (r[1] || '').slice(0, 40) }; });
}
function parseText(txt) {
  var lines = String(txt).replace(/\r/g, '').split('\n');
  return parseRows(lines.map(function (l) { return l.indexOf('\t') >= 0 ? l.split('\t') : csvLine(l); }));
}
function csvLine(l) {
  var out = [], cur = '', q = false;
  for (var i = 0; i < l.length; i++) { var c = l[i];
    if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c; }
  out.push(cur); return out;
}
// Tiny .xlsx reader (no library, works offline): unzip with the browser's DecompressionStream, read sheet 1.
function readXlsx(buf) { return readXlsxRows(buf).then(parseRows); }
function readXlsxRows(buf) {
  var dv = new DataView(buf), u8 = new Uint8Array(buf), eocd = -1;
  for (var i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return Promise.reject(new Error('Not an Excel file'));
  var cnt = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true), files = {};
  for (var k = 0; k < cnt; k++) {
    var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true),
        xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    var name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    files[name] = { method: method, csize: csize, lo: lo }; p += 46 + nl + xl + cl;
  }
  function get(name) {
    var f = files[name]; if (!f) return Promise.resolve(null);
    var start = f.lo + 30 + dv.getUint16(f.lo + 26, true) + dv.getUint16(f.lo + 28, true), data = u8.subarray(start, start + f.csize);
    if (f.method === 0) return Promise.resolve(new TextDecoder().decode(data));
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  var sheet = Object.keys(files).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
                    .sort(function (a, b) { return parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, '')); })[0];
  if (!sheet) return Promise.reject(new Error('No sheet found'));
  return Promise.all([get('xl/sharedStrings.xml'), get(sheet)]).then(function (x) {
    var P = new DOMParser(), ss = [];
    if (x[0]) [].forEach.call(P.parseFromString(x[0], 'application/xml').getElementsByTagName('si'), function (si) {
      ss.push([].map.call(si.getElementsByTagName('t'), function (t) { return t.textContent; }).join('')); });
    var rows = [];
    [].forEach.call(P.parseFromString(x[1], 'application/xml').getElementsByTagName('row'), function (row) {
      var r = [];
      [].forEach.call(row.getElementsByTagName('c'), function (c) {
        var col = (c.getAttribute('r') || 'A').replace(/\d/g, ''), ci = 0;
        for (var j = 0; j < col.length; j++) ci = ci * 26 + col.charCodeAt(j) - 64;
        var t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = '';
        if (t === 's' && v) val = ss[+v.textContent] || '';
        else if (t === 'inlineStr') val = [].map.call(c.getElementsByTagName('t'), function (q) { return q.textContent; }).join('');
        else if (v) val = v.textContent;
        r[ci - 1] = val;
      });
      for (var q = 0; q < r.length; q++) if (r[q] == null) r[q] = '';
      rows.push(r);
    });
    return rows;
  });
}
var SAMPLE_NAMES = ['Aisyah Rahman', 'Daniel Lim', 'Priya Nair', 'Hafiz Ismail', 'Mei Ling Tan', 'Arjun Kumar', 'Nurul Huda', 'Jason Wong',
  'Siti Aminah', 'Kavitha Raj', 'Farid Hassan', 'Chloe Ng', 'Ravi Shankar', 'Amirah Zain', 'Kelvin Ong', 'Deepa Menon', 'Haziq Azmi',
  'Grace Teo', 'Vignesh Pillai', 'Liyana Yusof', 'Marcus Chan', 'Anita Devi', 'Iskandar Musa', 'Rachel Lee', 'Suresh Babu',
  'Fatimah Omar', 'Bryan Koh', 'Lakshmi Iyer', 'Zulkifli Ahmad', 'Jasmine Yap', 'Harith Danial', 'Shalini Das', 'Edwin Goh',
  'Nadia Kamal', 'Ganesh Rao', 'Wei Jie Loh', 'Balqis Hamid', 'Sanjay Varma', 'Elaine Chua', 'Irfan Shah'];

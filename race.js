// Raj Mahal PartyBox · Lucky Draw Race: shared by the dashboard (race.html) and the audience screen (race-screen.html).
// Fair first, funny second: the dashboard draws the winners with crypto random, then the whole race is scripted
// from a seed so the winners cross the line first, in prize order. Crashes and mishaps only ever happen to
// racers who are not winning. Preview and venue screen run the same script, so they always match.
// Needs draw.js (seededRng, fairInt, fairShuffle).
var RACE_CH = 'rajmahal-race';
var RACE_MAX = 20;
var RACE_LOOKS = {
  xmas: { name: 'Christmas KL', short: 'Christmas' },
  track: { name: 'Athletics', short: 'Athletics' }
};
function cleanLook(l) { return RACE_LOOKS[l] ? l : 'xmas'; }
function firstName(n) { var p = String(n || '').trim().split(/\s+/), s = p[0] || ''; if (s.length <= 3 && p[1]) s += ' ' + p[1]; return s; }
function tagName(n) { n = String(n || '').trim(); if (n.length <= 16) return n; var p = n.split(/\s+/); return p[0] + (p.length > 1 ? ' ' + p[p.length - 1][0] + '.' : ''); }
function placeWord(k) { return ['1st', '2nd', '3rd'][k - 1] || k + 'th'; }

// ---------------- Script ----------------
var RACE_LINES = {
  xmas: {
    crash: ["{a}'s sleigh just crashed into {b}!", '{a} and {b} collide in the snow!', '{a} bumps {b} right off the road!', 'Sleigh pile-up! {a} and {b}!'],
    stop: ["{a}'s sleigh broke down!", "{a}'s reindeer stopped for a snack!", '{a} stopped to check the naughty list!', "{a}'s sleigh is out of fuel!"],
    fall: ['{a} slipped on the ice!', '{a} fell into a snowdrift!', '{a} is down in the snow!'],
    wrong: ['{a} is going the wrong way!', '{a} turned back for the presents!', 'Wrong way, {a}!'],
    surge: ['{a} is flying!', '{a} found the turbo bells!', 'Look at {a} go!']
  },
  track: {
    crash: ['{a} just ran into {b}!', '{a} and {b} tangle up!', '{a} trips over {b}!', 'Collision! {a} and {b}!'],
    stop: ['{a} stopped to tie a shoelace!', '{a} is waving to the crowd!', '{a} stopped for a selfie!', '{a} needs a breather!'],
    fall: ['{a} tripped and fell!', '{a} is down! And back up!', '{a} took a tumble!'],
    wrong: ['{a} is running the wrong way!', '{a} forgot where the finish is!', 'Wrong way, {a}!'],
    surge: ['{a} is sprinting!', '{a} kicks into top gear!', 'Look at {a} go!']
  }
};
var DT = 1 / 30;

// round = { seed, look, dur, racers: [{ n, d, k, w }] }   w = finishing place (1, 2, …) for winners, 0 for everyone else.
function raceScript(round) {
  var r = seededRng(round.seed), N = round.racers.length, D = round.dur || 18, look = cleanLook(round.look);
  var wins = round.racers.map(function (x, i) { return x.w ? i : -1; }).filter(function (i) { return i >= 0; });
  var nW = wins.length, gap = nW > 1 ? Math.min(0.9, 5 / nW) : 0, Tlast = D + (nW - 1) * gap, Tend = Tlast + 2.4;
  var steps = Math.ceil((Tend + 4) / DT) + 1, others = [];
  for (var i = 0; i < N; i++) if (!round.racers[i].w) others.push(i);

  // Mishaps: only for racers who are not winning, spread through the middle of the race.
  var events = [], busy = {}, lines = RACE_LINES[look], nEv = Math.min(Math.max(2, Math.round(N * 0.45)), others.length + 2, 9);
  if (others.length) for (var e = 0; e < nEv; e++) {
    var t0 = 2.6 + (D - 6.2) * (e + 0.3 + r() * 0.4) / nEv, pool = others.filter(function (i) { return !busy[i]; });
    if (!pool.length) pool = others.slice();
    var a = pool[Math.floor(r() * pool.length)], kinds = ['stop', 'fall', 'wrong', 'surge'], b = -1;
    var near = others.filter(function (i) { return i !== a && !busy[i] && Math.abs(i - a) <= 2; });
    if (near.length && r() < 0.55) { kinds = ['crash']; b = near[Math.floor(r() * near.length)]; }
    var kind = kinds[Math.floor(r() * kinds.length)];
    if (kind === 'surge' && events.some(function (x) { return x.kind === 'surge'; })) kind = 'stop';
    var len = { crash: 1.8, stop: 2.6, fall: 2.0, wrong: 2.2, surge: 3.2 }[kind];
    busy[a] = 1; if (b >= 0) busy[b] = 1;
    var tl = lines[kind][Math.floor(r() * lines[kind].length)];
    events.push({ kind: kind, a: a, b: b, t0: t0, t1: t0 + len,
      text: tl.replace('{a}', firstName(round.racers[a].n)).replace('{b}', b >= 0 ? firstName(round.racers[b].n) : '') });
  }
  function mod(i, t) {
    for (var k = 0; k < events.length; k++) { var v = events[k]; if ((v.a === i || v.b === i) && t >= v.t0 && t < v.t1) {
      var f = (t - v.t0) / (v.t1 - v.t0);
      if (v.kind === 'crash') return f < 0.25 ? -0.5 : f < 0.8 ? 0 : 0.5;
      if (v.kind === 'stop') return f < 0.85 ? 0 : 0.6;
      if (v.kind === 'fall') return f < 0.12 ? 0.3 : f < 0.85 ? 0 : 0.5;
      if (v.kind === 'wrong') return f < 0.12 ? 0 : f < 0.88 ? -0.85 : 0;
      if (v.kind === 'surge') return 1.9;
    } }
    return 1;
  }
  // Each racer: wavy base speed × mishap modifier, integrated, then scaled so winners hit the line exactly on time.
  var P = [];
  for (var i = 0; i < N; i++) {
    var terms = []; for (var k = 0; k < 3; k++) terms.push([0.18 + r() * 0.28, 2 * Math.PI * (0.3 + r() * 1.3) / D, r() * 6.283]);
    var s = new Float32Array(steps), x = 0;
    for (var j = 1; j < steps; j++) { var t = j * DT, v = 1; terms.forEach(function (q) { v += q[0] * Math.sin(q[1] * t + q[2]); });
      x += Math.max(0.15, v) * mod(i, t) * DT; s[j] = x; }
    var w = round.racers[i].w, T = w ? D + (w - 1) * gap : Tlast, at = Math.min(steps - 1, Math.round(T / DT)), ref = s[at] || 1;
    var goal = w ? 1 : (0.8 + r() * 0.16), p = new Float32Array(steps);
    for (j = 0; j < steps; j++) p[j] = s[j] / ref * goal;
    if (w) for (j = at; j < steps; j++) p[j] = 1 + Math.min(0.05, (j - at) * DT * 0.03);   // coast past the line
    else for (j = at; j < steps; j++) p[j] = Math.min(0.985, p[at] + (j - at) * DT * 0.025);
    P.push(p);
  }
  if (others.length) { var ch = others[Math.floor(r() * others.length)], pc = P[ch], atL = Math.round(Tlast / DT), sc = 0.972 / Math.max(0.01, pc[atL]);
    for (var j2 = 0; j2 < steps; j2++) pc[j2] = Math.min(0.985, pc[j2] * (j2 <= atL ? sc : 1)); }   // one chaser makes it a photo finish

  var caps = [{ t: 0.2, text: "And they're off!" }];
  events.forEach(function (v) { caps.push({ t: v.t0 + 0.15, text: v.text }); });
  caps.push({ t: Math.max(3, D - 3.2), text: 'Final stretch!' });
  caps.sort(function (a, b) { return a.t - b.t; });
  for (var c = 1; c < caps.length; c++) if (caps[c].t < caps[c - 1].t + 1.6) caps[c].t = caps[c - 1].t + 1.6;
  caps = caps.filter(function (c) { return c.t < D - 0.6; });
  return { N: N, D: D, Tlast: Tlast, Tend: Tend, steps: steps, P: P, events: events, caps: caps, wins: wins,
    finishT: round.racers.map(function (x) { return x.w ? D + (x.w - 1) * gap : 0; }) };
}
function raceAt(sc, i, t) {
  if (t <= 0) return 0; var f = t / DT, j = Math.floor(f), p = sc.P[i];
  if (j >= sc.steps - 1) return p[sc.steps - 1];
  return p[j] + (p[j + 1] - p[j]) * (f - j);
}
function raceEvent(sc, i, t) {
  for (var k = 0; k < sc.events.length; k++) { var v = sc.events[k]; if ((v.a === i || v.b === i) && t >= v.t0 && t < v.t1) return { kind: v.kind, f: (t - v.t0) / (v.t1 - v.t0), other: v.a === i ? v.b : v.a }; }
  return null;
}

// ---------------- Drawing ----------------
// All art is drawn in code (original): a night highway into the city at Christmas, and a floodlit athletics track.
var KITS = [['#ff2d3d', '#131316'], ['#3be8ff', '#0b2a4a'], ['#ffd23f', '#1f3a8a'], ['#2ee08a', '#0d3b2a'], ['#ff3da5', '#2b1140'], ['#a78bfa', '#1e1b4b'],
  ['#ff8a1f', '#3b1d06'], ['#f6f4ef', '#d81e2c'], ['#1f6feb', '#f6f4ef'], ['#10b981', '#f6f4ef']];
function hashStr(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function RaceArt(cv) {
  var cx = cv.getContext('2d'), cam = null, snow = [], lastW = 0, crowd = null;
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function circ(x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); }
  function ell(x, y, a, b, rot) { cx.beginPath(); cx.ellipse(x, y, a, b, rot || 0, 0, 6.2832); }
  function line(x1, y1, x2, y2) { cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); }

  // ---- Backgrounds ----
  function bgXmas(W, H, off, time, horizon) {
    var g = cx.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, '#050816'); g.addColorStop(1, '#1b2f63');
    cx.fillStyle = g; cx.fillRect(0, 0, W, horizon + 2);
    var r = seededRng(7); cx.fillStyle = '#ffffff';
    for (var i = 0; i < 90; i++) { var sx = r() * W, sy = r() * horizon * 0.7, tw = 0.4 + 0.6 * Math.abs(Math.sin(time * (0.5 + r()) + i)); cx.globalAlpha = tw * 0.8; cx.fillRect(sx, sy, 1.6, 1.6); }
    cx.globalAlpha = 1; cx.fillStyle = '#f3efe0'; circ(W * 0.84, horizon * 0.2, H * 0.045); cx.fill();
    cx.fillStyle = '#1b2f63'; circ(W * 0.84 + H * 0.018, horizon * 0.2 - H * 0.01, H * 0.04); cx.fill();
    // far city skyline (twin towers + a needle tower), slow parallax
    var span = W * 1.6, o = (off * 0.06) % span;
    for (var rep = -1; rep < 2; rep++) skyline(rep * span - o, horizon, span, H);
    // road side: barrier, lamps, decorated trees, overhead signs (mid parallax)
    var mid = off * 0.45;
    cx.fillStyle = '#0d1530'; cx.fillRect(0, horizon - H * 0.035, W, H * 0.035);
    cx.fillStyle = '#e8eef8'; cx.fillRect(0, horizon - H * 0.038, W, H * 0.006);
    var step = W * 0.22, s0 = Math.floor(mid / step) - 1;
    for (var k = s0; k < s0 + Math.ceil(W / step) + 2; k++) { var x = k * step - mid, rk = seededRng(k * 31 + 5);
      if (k % 5 === 0) sign(x, horizon, H, k); else if (rk() < 0.55) tree(x + step * 0.4, horizon - H * 0.02, H * 0.13, time, k); else lamp(x, horizon, H); }
    // snowy road
    var rg = cx.createLinearGradient(0, horizon, 0, H); rg.addColorStop(0, '#46536f'); rg.addColorStop(1, '#2a3247');
    cx.fillStyle = rg; cx.fillRect(0, horizon, W, H - horizon);
    cx.fillStyle = '#eef3fb'; cx.fillRect(0, horizon, W, H * 0.012);
    for (var b = 0; b < 40; b++) { var bx = ((b * 97.3 - off) % (W + 60) + W + 60) % (W + 60) - 30; ell(bx, horizon + H * 0.012, H * 0.03, H * 0.008); cx.fill(); }
  }
  function skyline(x0, horizon, span, H) {
    var r = seededRng(42), x = x0, base = horizon - H * 0.03;
    cx.fillStyle = '#16244d';
    while (x < x0 + span) { var w = H * (0.04 + r() * 0.06), h = H * (0.06 + r() * 0.16);
      cx.fillRect(x, base - h, w, h); if (r() < 0.5) { cx.fillStyle = '#ffd98a'; cx.globalAlpha = 0.5;
        for (var wy = base - h + 6; wy < base - 6; wy += 9) for (var wx = x + 4; wx < x + w - 4; wx += 8) if (r() < 0.3) cx.fillRect(wx, wy, 2.5, 3);
        cx.globalAlpha = 1; cx.fillStyle = '#16244d'; }
      x += w + H * 0.004; }
    // twin towers
    var tx = x0 + span * 0.38, th = H * 0.36, tw = H * 0.05;
    cx.fillStyle = '#1d2d5c';
    [0, tw * 1.9].forEach(function (dx) { var bx = tx + dx; cx.beginPath(); cx.moveTo(bx, base); cx.lineTo(bx, base - th * 0.7);
      cx.lineTo(bx + tw * 0.12, base - th * 0.78); cx.lineTo(bx + tw * 0.12, base - th * 0.86); cx.lineTo(bx + tw * 0.28, base - th * 0.92); cx.lineTo(bx + tw * 0.5, base - th * 1.08);
      cx.lineTo(bx + tw * 0.72, base - th * 0.92); cx.lineTo(bx + tw * 0.88, base - th * 0.86); cx.lineTo(bx + tw * 0.88, base - th * 0.78); cx.lineTo(bx + tw, base - th * 0.7); cx.lineTo(bx + tw, base); cx.fill(); });
    cx.fillRect(tx + tw, base - th * 0.5, tw * 0.9, H * 0.008);
    cx.fillStyle = '#ffe9b0'; cx.globalAlpha = 0.6; for (var lv = 0; lv < 14; lv++) { cx.fillRect(tx + tw * 0.2, base - th * 0.05 * lv - 8, tw * 0.6, 1.5); cx.fillRect(tx + tw * 2.1, base - th * 0.05 * lv - 8, tw * 0.6, 1.5); }
    cx.globalAlpha = 1;
    // needle tower with a pod
    var nx = x0 + span * 0.72; cx.fillStyle = '#1d2d5c'; cx.fillRect(nx - H * 0.006, base - H * 0.3, H * 0.012, H * 0.3);
    ell(nx, base - H * 0.27, H * 0.022, H * 0.016); cx.fill(); cx.fillRect(nx - 1, base - H * 0.36, 2, H * 0.07);
    cx.fillStyle = '#ff2d3d'; circ(nx, base - H * 0.36, 2.5); cx.fill();
  }
  function lamp(x, horizon, H) { cx.strokeStyle = '#25345f'; cx.lineWidth = 3; line(x, horizon - H * 0.03, x, horizon - H * 0.16); line(x, horizon - H * 0.16, x + H * 0.03, horizon - H * 0.16);
    var g = cx.createRadialGradient(x + H * 0.03, horizon - H * 0.155, 0, x + H * 0.03, horizon - H * 0.155, H * 0.05); g.addColorStop(0, '#ffe6a8cc'); g.addColorStop(1, '#ffe6a800');
    cx.fillStyle = g; circ(x + H * 0.03, horizon - H * 0.155, H * 0.05); cx.fill(); }
  function tree(x, y, h, time, k) {
    cx.fillStyle = '#5b3a1e'; cx.fillRect(x - h * 0.04, y - h * 0.12, h * 0.08, h * 0.12);
    cx.fillStyle = '#0f5a3a'; for (var t = 0; t < 3; t++) { var ty = y - h * 0.1 - t * h * 0.26, tw = h * (0.36 - t * 0.08);
      cx.beginPath(); cx.moveTo(x - tw, ty); cx.lineTo(x, ty - h * 0.42); cx.lineTo(x + tw, ty); cx.fill(); }
    cx.fillStyle = '#ffffff'; cx.globalAlpha = 0.85; cx.beginPath(); cx.moveTo(x - h * 0.1, y - h * 0.82); cx.lineTo(x, y - h * 0.98); cx.lineTo(x + h * 0.1, y - h * 0.82); cx.fill(); cx.globalAlpha = 1;
    var cols = ['#ff2d3d', '#ffd23f', '#3be8ff', '#ff3da5'];
    for (var b = 0; b < 9; b++) { var on = Math.sin(time * 3 + b + k) > 0; cx.fillStyle = cols[b % 4]; cx.globalAlpha = on ? 1 : 0.35;
      circ(x + Math.sin(b * 2.3) * h * 0.2 * (1 - b / 12), y - h * 0.16 - b * h * 0.07, h * 0.022); cx.fill(); }
    cx.globalAlpha = 1; cx.fillStyle = '#ffd23f'; star(x, y - h * 1.0, h * 0.06);
  }
  function star(x, y, r) { cx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; cx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } cx.closePath(); cx.fill(); }
  function sign(x, horizon, H, k) {
    var txt = ['KL CITY  2 km', "SANTA'S LANE", 'JLN KRISMAS', 'NORTH POLE  4 km'][((k / 5) % 4 + 4) % 4];
    cx.strokeStyle = '#25345f'; cx.lineWidth = 4; line(x, horizon - H * 0.03, x, horizon - H * 0.2);
    cx.font = '700 ' + H * 0.022 + 'px "Instrument Sans",sans-serif'; var w = cx.measureText(txt).width + H * 0.04;
    cx.fillStyle = '#0b6b3a'; rr(x - 4, horizon - H * 0.25, w, H * 0.055, 5); cx.fill(); cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; rr(x, horizon - H * 0.245, w - 8, H * 0.045, 4); cx.stroke();
    cx.fillStyle = '#ffffff'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillText(txt, x + H * 0.016, horizon - H * 0.222);
  }
  function bgTrack(W, H, off, time, horizon) {
    var g = cx.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, '#05070d'); g.addColorStop(1, '#13203a'); cx.fillStyle = g; cx.fillRect(0, 0, W, horizon);
    // floodlights
    [0.18, 0.5, 0.82].forEach(function (fx) { var lx = W * fx, ly = H * 0.06, gl = cx.createRadialGradient(lx, ly, 0, lx, ly, H * 0.35);
      gl.addColorStop(0, '#ffffff55'); gl.addColorStop(1, '#ffffff00'); cx.fillStyle = gl; circ(lx, ly, H * 0.35); cx.fill();
      cx.fillStyle = '#f6f4ef'; for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) { rr(lx - H * 0.04 + i * H * 0.021, ly - H * 0.02 + j * H * 0.021, H * 0.017, H * 0.017, 2); cx.fill(); } });
    // stands + crowd (slow parallax)
    var st0 = horizon - H * 0.3; cx.fillStyle = '#1b2540'; cx.fillRect(0, st0, W, H * 0.3);
    if (!crowd || crowd.H !== H) { var rc = seededRng(3); crowd = { H: H, dots: [] }; for (var c = 0; c < 650; c++) crowd.dots.push([rc(), rc(), rc()]); }
    var cw = W * 1.4, co = (off * 0.12) % cw, cols = ['#ff2d3d', '#3be8ff', '#ffd23f', '#f6f4ef', '#2ee08a', '#ff3da5', '#a78bfa'];
    for (var c2 = 0; c2 < crowd.dots.length; c2++) { var d = crowd.dots[c2], x = ((d[0] * cw - co) % cw + cw) % cw - W * 0.2, y = st0 + H * 0.02 + d[1] * H * 0.24;
      if (x < -10 || x > W + 10) continue; var bob = Math.sin(time * 6 + d[2] * 20) * 2;
      cx.fillStyle = cols[Math.floor(d[2] * 7)]; cx.globalAlpha = 0.3; circ(x, y + bob, H * 0.0065); cx.fill();
      if (d[2] > 0.985 && Math.sin(time * 9 + c2) > 0.6) { cx.globalAlpha = 1; cx.fillStyle = '#ffffff'; circ(x, y - 4, 2.5); cx.fill(); } }
    cx.globalAlpha = 1; for (var row = 0; row < 6; row++) { cx.fillStyle = '#0e1528'; cx.fillRect(0, st0 + row * H * 0.05, W, 2); }
    // advertising boards (mid parallax)
    var bo = off * 0.5, bw = W * 0.3, b0 = Math.floor(bo / bw) - 1;
    for (var bb = b0; bb < b0 + W / bw + 3; bb++) { var bx = bb * bw - bo, bc = ['#ff2d3d', '#1f6feb', '#ffd23f', '#2ee08a'][((bb % 4) + 4) % 4];
      cx.fillStyle = bc; cx.fillRect(bx, horizon - H * 0.05, bw - 4, H * 0.05);
      cx.fillStyle = bc === '#ffd23f' || bc === '#2ee08a' ? '#131316' : '#ffffff'; cx.font = '800 ' + H * 0.026 + 'px "Unbounded",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(['PARTYBOX', 'RAJ MAHAL', 'LUCKY DRAW', 'GO GO GO'][((bb % 4) + 4) % 4], bx + bw / 2, horizon - H * 0.025); }
    // track
    cx.fillStyle = '#2f7d3b'; cx.fillRect(0, horizon, W, H * 0.02);
    var tg = cx.createLinearGradient(0, horizon, 0, H); tg.addColorStop(0, '#a8452f'); tg.addColorStop(1, '#c4553a'); cx.fillStyle = tg; cx.fillRect(0, horizon + H * 0.02, W, H);
  }

  // ---- Racers ----
  function face(img, x, y, r, n) {
    cx.save(); circ(x, y, r); cx.fillStyle = '#d9b99b'; cx.fill();
    if (img && img.complete && img.naturalWidth) { cx.clip(); cx.drawImage(img, x - r, y - r, r * 2, r * 2); }
    else { cx.fillStyle = '#131316'; cx.font = '800 ' + r * 0.8 + 'px "Instrument Sans",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      var p = String(n || '').split(/\s+/); cx.fillText(((p[0] || '')[0] || '') + ((p[1] || '')[0] || ''), x, y + r * 0.05); }
    cx.restore(); cx.strokeStyle = '#ffffff'; cx.lineWidth = Math.max(1.5, r * 0.09); circ(x, y, r); cx.stroke();
  }
  function hat(kind, x, y, r, ph) {
    if (kind === 'santa') { cx.fillStyle = '#d81e2c'; cx.beginPath(); cx.moveTo(x - r * 0.95, y - r * 0.55); cx.quadraticCurveTo(x, y - r * 1.9, x + r * 1.25, y - r * 1.15 + Math.sin(ph) * r * 0.1); cx.lineTo(x + r * 0.95, y - r * 0.55); cx.fill();
      cx.fillStyle = '#ffffff'; rr(x - r * 1.05, y - r * 0.75, r * 2.1, r * 0.38, r * 0.19); cx.fill(); circ(x + r * 1.25, y - r * 1.15 + Math.sin(ph) * r * 0.1, r * 0.22); cx.fill(); }
    else if (kind === 'elf') { cx.fillStyle = '#1f9d55'; cx.beginPath(); cx.moveTo(x - r * 0.95, y - r * 0.6); cx.lineTo(x - r * 0.2 + Math.sin(ph) * r * 0.1, y - r * 2.1); cx.lineTo(x + r * 0.95, y - r * 0.6); cx.fill();
      cx.fillStyle = '#d81e2c'; rr(x - r, y - r * 0.78, r * 2, r * 0.3, r * 0.15); cx.fill(); cx.fillStyle = '#ffd23f'; circ(x - r * 0.2 + Math.sin(ph) * r * 0.1, y - r * 2.1, r * 0.17); cx.fill(); }
    else if (kind === 'snow') { cx.fillStyle = '#131316'; cx.fillRect(x - r * 1.05, y - r * 0.85, r * 2.1, r * 0.22); cx.fillRect(x - r * 0.65, y - r * 1.75, r * 1.3, r * 0.95);
      cx.fillStyle = '#d81e2c'; cx.fillRect(x - r * 0.65, y - r * 1.02, r * 1.3, r * 0.17); }
    else if (kind === 'band') { cx.fillStyle = '#ffffff'; rr(x - r * 1.02, y - r * 0.62, r * 2.04, r * 0.26, r * 0.12); cx.fill(); }
  }
  // Rider in a costume, sitting (xmas) — body + arms, then the face and hat.
  function rider(kind, x, y, h, img, n, ph, kit) {
    var r = h * 0.21, bodyC = kind === 'santa' ? '#d81e2c' : kind === 'elf' ? '#1f9d55' : '#f4f7fb';
    cx.fillStyle = bodyC; rr(x - h * 0.13, y - h * 0.3, h * 0.26, h * 0.32, h * 0.1); cx.fill();
    if (kind === 'santa') { cx.fillStyle = '#131316'; cx.fillRect(x - h * 0.13, y - h * 0.08, h * 0.26, h * 0.04); cx.fillStyle = '#ffd23f'; cx.fillRect(x - h * 0.025, y - h * 0.085, h * 0.05, h * 0.05); }
    if (kind === 'snow') { cx.fillStyle = '#131316'; circ(x, y - h * 0.22, h * 0.015); cx.fill(); circ(x, y - h * 0.14, h * 0.015); cx.fill(); cx.fillStyle = kit; cx.fillRect(x - h * 0.14, y - h * 0.32, h * 0.28, h * 0.06); cx.fillRect(x + h * 0.06, y - h * 0.3, h * 0.05, h * 0.14); }
    cx.strokeStyle = bodyC; cx.lineWidth = h * 0.06; cx.lineCap = 'round'; line(x + h * 0.08, y - h * 0.22, x + h * 0.24, y - h * 0.16 + Math.sin(ph) * h * 0.03);
    face(img, x, y - h * 0.3 - r * 0.85, r, n); hat(kind, x, y - h * 0.3 - r * 0.85, r, ph);
  }
  function animal(kind, x, y, h, ph, moving) {
    var col = kind === 'deer' ? '#8a5a35' : '#e9e4da', dark = kind === 'deer' ? '#5e3b20' : '#bdb5a6', L = h * 0.22, sw = moving ? Math.sin(ph) : 0;
    cx.strokeStyle = dark; cx.lineWidth = h * 0.045; cx.lineCap = 'round';
    [[-0.16, 1], [-0.1, -1], [0.14, -1], [0.2, 1]].forEach(function (q) { var lx = x + q[0] * h, a = sw * q[1] * 0.5;
      line(lx, y - L, lx + Math.sin(a) * L, y - L + Math.cos(a) * L); });
    cx.fillStyle = col; ell(x, y - L - h * 0.06, h * 0.26, h * 0.1); cx.fill();
    cx.beginPath(); cx.moveTo(x + h * 0.18, y - L - h * 0.1); cx.lineTo(x + h * 0.3, y - L - h * 0.28); cx.lineTo(x + h * 0.36, y - L - h * 0.22); cx.lineTo(x + h * 0.26, y - L - h * 0.02); cx.fill();
    ell(x + h * 0.36, y - L - h * 0.27, h * 0.085, h * 0.05, 0.4); cx.fill();
    cx.fillStyle = '#131316'; circ(x + h * 0.35, y - L - h * 0.3, h * 0.012); cx.fill();
    if (kind === 'deer') { cx.fillStyle = '#ff2d3d'; circ(x + h * 0.43, y - L - h * 0.25, h * 0.025); cx.fill();
      cx.strokeStyle = '#d8c39a'; cx.lineWidth = h * 0.018; line(x + h * 0.32, y - L - h * 0.32, x + h * 0.27, y - L - h * 0.46); line(x + h * 0.29, y - L - h * 0.4, x + h * 0.22, y - L - h * 0.43);
      line(x + h * 0.36, y - L - h * 0.32, x + h * 0.38, y - L - h * 0.47); line(x + h * 0.375, y - L - h * 0.41, x + h * 0.43, y - L - h * 0.44); }
    else { cx.fillStyle = '#8f8577'; cx.beginPath(); cx.moveTo(x + h * 0.18, y - L - h * 0.12); cx.lineTo(x + h * 0.3, y - L - h * 0.32); cx.lineTo(x + h * 0.25, y - L - h * 0.1); cx.fill();
      cx.strokeStyle = '#8f8577'; cx.lineWidth = h * 0.03; line(x - h * 0.25, y - L - h * 0.08, x - h * 0.33, y - L + h * 0.06 + sw * h * 0.02); }
    return y - L - h * 0.12;   // saddle height
  }
  function sleigh(x, y, h, ph, moving, smoke) {
    cx.strokeStyle = '#ffd23f'; cx.lineWidth = h * 0.025; cx.beginPath(); cx.moveTo(x - h * 0.34, y - h * 0.02); cx.lineTo(x + h * 0.26, y - h * 0.02); cx.quadraticCurveTo(x + h * 0.38, y - h * 0.02, x + h * 0.36, y - h * 0.14); cx.stroke();
    line(x - h * 0.2, y - h * 0.02, x - h * 0.2, y - h * 0.1); line(x + h * 0.14, y - h * 0.02, x + h * 0.14, y - h * 0.1);
    cx.fillStyle = '#b3121f'; cx.beginPath(); cx.moveTo(x - h * 0.36, y - h * 0.34); cx.quadraticCurveTo(x - h * 0.4, y - h * 0.1, x - h * 0.26, y - h * 0.1); cx.lineTo(x + h * 0.22, y - h * 0.1);
    cx.quadraticCurveTo(x + h * 0.3, y - h * 0.18, x + h * 0.24, y - h * 0.26); cx.lineTo(x - h * 0.1, y - h * 0.26); cx.lineTo(x - h * 0.16, y - h * 0.34); cx.closePath(); cx.fill();
    cx.strokeStyle = '#ffd23f'; cx.lineWidth = h * 0.012; cx.beginPath(); cx.moveTo(x - h * 0.3, y - h * 0.15); cx.lineTo(x + h * 0.2, y - h * 0.15); cx.stroke();
    // little gift box behind the rider
    cx.fillStyle = '#2ee08a'; cx.fillRect(x - h * 0.33, y - h * 0.42, h * 0.11, h * 0.1); cx.fillStyle = '#ffd23f'; cx.fillRect(x - h * 0.285, y - h * 0.42, h * 0.02, h * 0.1);
    return y - h * 0.22;
  }
  function puffs(x, y, h, f) { for (var i = 0; i < 4; i++) { var k = (f * 3 + i / 4) % 1; cx.fillStyle = '#c9ced8'; cx.globalAlpha = 0.7 * (1 - k);
    circ(x - k * h * 0.3 - i * h * 0.04, y - k * h * 0.5, h * (0.05 + k * 0.08)); cx.fill(); } cx.globalAlpha = 1; }
  function dizzy(x, y, r, time) { cx.fillStyle = '#ffd23f'; for (var i = 0; i < 3; i++) { var a = time * 6 + i * 2.1; star(x + Math.cos(a) * r * 1.3, y - r * 1.2 + Math.sin(a) * r * 0.35, r * 0.28); } }
  function speedLines(x, y, h) { cx.strokeStyle = '#ffffff'; cx.globalAlpha = 0.6; cx.lineWidth = 2; for (var i = 0; i < 3; i++) line(x - h * (0.5 + i * 0.12), y - h * (0.2 + i * 0.12), x - h * (0.9 + i * 0.12), y - h * (0.2 + i * 0.12)); cx.globalAlpha = 1; }

  function xmasRacer(i, x, y, h, rc, img, ph, ev, time, moving) {
    var hs = hashStr(rc.k || rc.n), who = ['santa', 'elf', 'snow'][hs % 3], ride = ['deer', 'horse', 'sleigh'][(hs >>> 3) % 3], kit = KITS[(hs >>> 6) % KITS.length][0];
    cx.save(); cx.translate(x, y);
    if (ev && ev.kind === 'wrong' && ev.f > 0.12 && ev.f < 0.88) cx.scale(-1, 1);
    if (ev && ev.kind === 'crash') cx.rotate(Math.sin(ev.f * 18) * 0.35 * (1 - ev.f));
    if (ev && ev.kind === 'fall') { var fr = ev.f < 0.15 ? ev.f / 0.15 : ev.f > 0.8 ? (1 - ev.f) / 0.2 : 1; cx.rotate(-1.35 * fr); }
    var bob = moving ? Math.abs(Math.sin(ph)) * h * 0.03 : 0, seat;
    if (ride === 'sleigh') { animal('deer', h * 0.42, -bob * 0.5, h * 0.7, ph, moving); cx.strokeStyle = '#d8c39a'; cx.lineWidth = 2; line(h * 0.24, -h * 0.2, h * 0.38, -h * 0.26); seat = sleigh(0, -bob * 0.3, h, ph, moving); }
    else seat = animal(ride, 0, -bob, h, ph, moving);
    rider(who, ride === 'sleigh' ? -h * 0.02 : -h * 0.02, seat + h * 0.02, h, img, rc.n, ph, kit);
    cx.restore();
    if (ev && ev.kind === 'stop') puffs(x - h * 0.3, y - h * 0.25, h, ev.f);
    if (ev && (ev.kind === 'crash' || ev.kind === 'fall')) dizzy(x, y - h * 0.85, h * 0.12, time);
    if (ev && ev.kind === 'surge') speedLines(x, y, h);
    return y - h * 1.08;
  }
  function trackRacer(i, x, y, h, rc, img, ph, ev, time, moving) {
    var hs = hashStr(rc.k || rc.n), kit = KITS[hs % KITS.length], skin = ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#ffdbac'][(hs >>> 4) % 5];
    cx.save(); cx.translate(x, y);
    if (ev && ev.kind === 'wrong' && ev.f > 0.12 && ev.f < 0.88) cx.scale(-1, 1);
    if (ev && ev.kind === 'crash') cx.rotate(Math.sin(ev.f * 18) * 0.35 * (1 - ev.f));
    if (ev && ev.kind === 'fall') { var fr = ev.f < 0.15 ? ev.f / 0.15 : ev.f > 0.8 ? (1 - ev.f) / 0.2 : 1; cx.rotate(1.4 * fr); }
    var sw = moving ? Math.sin(ph) : 0, L = h * 0.3, hip = -L - h * 0.02 - (moving ? Math.abs(Math.cos(ph)) * h * 0.03 : 0);
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    function leg(a, back) { cx.strokeStyle = back ? shade(skin) : skin; cx.lineWidth = h * 0.06; var kx = Math.sin(a) * L * 0.55, ky = hip + L * 0.5;
      cx.beginPath(); cx.moveTo(0, hip); cx.lineTo(kx, ky); cx.lineTo(kx + Math.sin(a - 0.9) * L * 0.5 * (a < 0 ? 1.4 : 1), ky + L * 0.5); cx.stroke();
      cx.fillStyle = back ? '#999' : '#ffffff'; ell(kx + Math.sin(a - 0.9) * L * 0.5 * (a < 0 ? 1.4 : 1) + h * 0.03, ky + L * 0.5, h * 0.045, h * 0.02); cx.fill(); }
    leg(-sw * 0.8, true);
    var sh = hip - h * 0.3;
    function arm(a, back) { cx.strokeStyle = back ? shade(skin) : skin; cx.lineWidth = h * 0.045; var ex = Math.sin(a) * h * 0.12, ey = sh + h * 0.12;
      cx.beginPath(); cx.moveTo(0, sh + h * 0.03); cx.lineTo(ex, ey); cx.lineTo(ex + h * 0.08, ey - h * 0.04 * Math.sign(a || 1)); cx.stroke(); }
    arm(sw * 0.9, true);
    cx.fillStyle = kit[1]; rr(-h * 0.1, hip - h * 0.04, h * 0.2, h * 0.1, h * 0.03); cx.fill();
    cx.fillStyle = kit[0]; rr(-h * 0.11, sh, h * 0.22, hip - sh + h * 0.01, h * 0.06); cx.fill();
    cx.fillStyle = '#ffffff'; cx.fillRect(-h * 0.07, sh + h * 0.08, h * 0.14, h * 0.1);
    cx.fillStyle = '#131316'; cx.font = '800 ' + h * 0.07 + 'px "Instrument Sans",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(String(i + 1), 0, sh + h * 0.13);
    leg(sw * 0.8, false); arm(-sw * 0.9, false);
    var r = h * 0.2; face(img, 0, sh - r * 0.9, r, rc.n); hat('band', 0, sh - r * 0.9, r, ph);
    cx.restore();
    if (ev && ev.kind === 'stop') { cx.fillStyle = '#ffffff'; cx.globalAlpha = 0.9; circ(x + h * 0.25, y - h * 0.95, h * 0.05); cx.fill(); circ(x + h * 0.3, y - h * 1.05, h * 0.03); cx.fill(); cx.globalAlpha = 1; }
    if (ev && (ev.kind === 'crash' || ev.kind === 'fall')) dizzy(x, y - h * 0.9, h * 0.12, time);
    if (ev && ev.kind === 'surge') speedLines(x, y, h);
    return y - h * 1.0;
  }
  function shade(hex) { var n = parseInt(hex.slice(1), 16), f = 0.78; return 'rgb(' + Math.round((n >> 16) * f) + ',' + Math.round(((n >> 8) & 255) * f) + ',' + Math.round((n & 255) * f) + ')'; }

  // ---- One frame ----
  // o: { round, sc, t (seconds since GO, <0 = countdown, null = lined up), faces: {k: Image}, look, time, body/display fonts }
  this.frame = function (W, H, o) {
    var look = cleanLook(o.look), sc = o.sc, rd = o.round, N = rd ? rd.racers.length : 0, t = o.t == null ? 0 : Math.max(0, o.t);
    var horizon = H * 0.4, top = H * 0.47, bot = H * 0.95;
    var pos = []; for (var i = 0; i < N; i++) pos.push(sc ? raceAt(sc, i, t) : 0);
    var lead = N ? Math.max.apply(null, pos) : 0, tail = N ? Math.min.apply(null, pos) : 0;
    var span = Math.max(0.28, Math.min(1.15, lead - tail + 0.16)), want = { r: Math.max(lead + 0.07, span - 0.07), s: span };
    if (!cam || o.t == null || o.snap) cam = { r: want.r, s: want.s };
    cam.r += (want.r - cam.r) * 0.08; cam.s += (want.s - cam.s) * 0.05;
    var vl = cam.r - cam.s, X0 = W * 0.05, X1 = W * 0.95, px = function (p) { return X0 + (p - vl) / cam.s * (X1 - X0); };
    var world = (X1 - X0) / cam.s, off = vl * world * 1.0;
    if (look === 'xmas') bgXmas(W, H, off, o.time, horizon); else bgTrack(W, H, off, o.time, horizon);
    // lanes
    var L = Math.max(N, 6), lh = (bot - top) / L;
    if (look === 'track') { cx.strokeStyle = '#ffffffb0'; cx.lineWidth = 2; for (var l = 0; l <= L; l++) line(0, top + l * lh - lh * 0.15, W, top + l * lh - lh * 0.15); }
    else { cx.strokeStyle = '#ffffff55'; cx.lineWidth = 3; cx.setLineDash([W * 0.04, W * 0.05]); cx.lineDashOffset = off % (W * 0.09);
      for (var l2 = 2; l2 < L; l2 += 3) line(0, top + l2 * lh, W, top + l2 * lh); cx.setLineDash([]); }
    // start + finish lines
    [[0, false], [1, true]].forEach(function (q) { var x = px(q[0]); if (x < -50 || x > W + 50) return;
      var sq = Math.max(8, H * 0.016);
      for (var y = horizon + H * 0.02, k = 0; y < H; y += sq, k++) for (var c = 0; c < (q[1] ? 3 : 1); c++) { cx.fillStyle = q[1] ? ((k + c) % 2 ? '#ffffff' : '#131316') : '#ffffffcc'; cx.fillRect(x + c * sq, y, sq, Math.min(sq, H - y)); }
      if (q[1]) { cx.fillStyle = '#131316'; cx.fillRect(x - H * 0.008, horizon - H * 0.2, H * 0.012, H * 0.22); cx.fillRect(x + sq * 3, horizon - H * 0.2, H * 0.012, H * 0.22);
        cx.fillStyle = 'rgba(0,0,0,.7)'; rr(x - H * 0.09, horizon - H * 0.27, sq * 3 + H * 0.18, H * 0.08, H * 0.02); cx.fill();
        cx.fillStyle = '#ffffff'; cx.font = (o.dw || 800) + ' ' + H * 0.042 + 'px ' + o.display; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('FINISH', x + sq * 1.5, horizon - H * 0.23); } });
    // racers, far lane first
    var tags = [], baseH = Math.min(H * 0.3, lh * 9);
    for (var j = 0; j < N; j++) {
      var rc = rd.racers[j], lane = N < L ? Math.round((j + 0.5) * L / N - 0.5) : j, y = top + (lane + 0.75) * lh, depth = 0.72 + 0.28 * (lane / Math.max(1, L - 1)), h = baseH * depth;
      var ev = sc && o.t != null && o.t > 0 ? raceEvent(sc, j, o.t) : null, x = px(pos[j]);
      var moving = o.t != null && o.t > 0 && !(ev && (ev.kind === 'stop' || ev.kind === 'fall')) && pos[j] < 1.045;
      var ph = pos[j] * 160 + j * 1.7;
      if (x < -h * 1.2 || x > W + h * 1.2) { tags.push({ off: true, x: Math.max(10, Math.min(W - 10, x)), y: y, j: j, h: h }); continue; }
      cx.fillStyle = 'rgba(0,0,0,.28)'; ell(x, y + h * 0.01, h * 0.32, h * 0.045); cx.fill();
      var ty = look === 'xmas' ? xmasRacer(j, x, y, h, rc, o.faces[rc.k], ph, ev, o.time, moving) : trackRacer(j, x, y, h, rc, o.faces[rc.k], ph, ev, o.time, moving);
      tags.push({ x: x, y: ty, j: j, h: h, done: sc && rc.w && o.t != null && o.t >= sc.finishT[j] });
    }
    // name tags above heads, nudged so they don't sit on top of each other
    var fs = Math.max(13, Math.min(H * 0.024, lh * 0.9)), placed = [];
    cx.font = '700 ' + fs + 'px ' + o.body; cx.textBaseline = 'middle'; cx.textAlign = 'center';
    tags.sort(function (a, b) { return b.y - a.y; }).forEach(function (g) {
      if (g.off) return;
      var rc = rd.racers[g.j], txt = (g.done ? placeWord(rc.w) + '  ' : '') + tagName(rc.n), w = cx.measureText(txt).width + fs * 1.1, hh = fs * 1.55, y = g.y - hh * 0.6;
      for (var tries = 0; tries < 6; tries++) { var hit = placed.some(function (p) { return Math.abs(p.x - g.x) < (p.w + w) / 2 + 2 && Math.abs(p.y - y) < hh; }); if (!hit) break; y -= hh * 0.9; }
      placed.push({ x: g.x, y: y, w: w });
      if (y < g.y - hh) { cx.strokeStyle = '#ffffff66'; cx.lineWidth = 1.5; line(g.x, y + hh / 2, g.x, g.y - 4); }
      cx.fillStyle = g.done ? '#ffffff' : 'rgba(10,10,14,.78)'; rr(g.x - w / 2, y - hh / 2, w, hh, hh / 2); cx.fill();
      cx.fillStyle = g.done ? '#131316' : '#ffffff'; cx.fillText(txt, g.x, y + 1);
    });
    return { lead: lead };
  };
  this.reset = function () { cam = null; };
  // gentle snowfall over everything (Christmas)
  this.snow = function (W, H, dt) {
    if (lastW !== W) { snow = []; for (var i = 0; i < 160; i++) snow.push([Math.random() * W, Math.random() * H, 0.5 + Math.random() * 1.8, Math.random() * 6]); lastW = W; }
    cx.fillStyle = '#ffffff';
    snow.forEach(function (s) { s[1] += s[2] * 40 * dt; s[0] += Math.sin(s[3] += dt) * 0.4 - 0.6; if (s[1] > H) { s[1] = -4; s[0] = Math.random() * W; } if (s[0] < -4) s[0] = W + 4;
      cx.globalAlpha = 0.5 + s[2] * 0.2; circ(s[0], s[1], s[2] * 1.3); cx.fill(); });
    cx.globalAlpha = 1;
  };
}

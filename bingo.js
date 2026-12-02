// Raj Mahal People Bingo: shared by the phone card (bingo-play.html), dashboard (bingo.html) and screen (bingo-screen.html).
// Every guest gets their own 5x5 card (FREE centre) of "find someone who..." boxes: 8 easy + 8 medium + 8 hard, shuffled per person.
// For each box they snap a photo with that person and type the person's name. Every box a different person; first full line of 5 wins.
var BINGO_CH = 'rajmahal-bingo';
var LEVELS = [['e', 'Easy', '#2ee08a'], ['m', 'Medium', '#ffd23f'], ['h', 'Hard', '#ff2d3d']];
var BANK = {
  e: ['is wearing glasses', 'is wearing something red', 'has a pet at home', 'drinks coffee every day', 'is wearing a watch',
      'was born in the same month as you', 'has a name starting with the same letter as yours', 'is left-handed', 'has a sibling',
      'is wearing something sparkly', 'loves durian', 'can whistle a tune', 'has a dimple when they smile', 'took a selfie today already',
      'is wearing black shoes', 'is wearing a ring', 'came here by Grab or taxi', 'has a birthday in the first half of the year',
      'is wearing something blue', 'has curly hair'],
  m: ['has travelled to more than 5 countries', 'speaks 3 or more languages', 'plays a musical instrument', 'has run a 10K or longer',
      'has met a celebrity', 'can cook a dish from scratch without a recipe', 'has a birthday this month', 'has a tattoo',
      'has lived or worked in another country', 'drove more than 1 hour to get here', 'has never eaten durian', 'can do a perfect moonwalk',
      'has been to a concert this year', 'has twins in their family', 'can touch their nose with their tongue', 'has been to Japan or Korea',
      'can do 10 push-ups right now', 'has a hobby most people don\u2019t know about', 'was born outside Malaysia', 'can sing a full song in Tamil, Malay or Mandarin'],
  h: ['has been on a plane more than 10 hours long', 'has been on TV, radio or in a newspaper', 'can say "thank you" in 5 languages',
      'has climbed a mountain', 'shares your birthday month and has the same star sign', 'has been to 3 or more continents', 'can solve a Rubik\u2019s cube',
      'has won a trophy or medal', 'has performed on a stage', 'has gone snorkelling or scuba diving', 'has tried a really unusual food',
      'has run a half marathon', 'has 3 or more children', 'can juggle 3 things', 'has met a famous athlete', 'has been to a wedding abroad',
      'has a twin', 'can play chess well enough to beat you', 'has been camping in a jungle', 'has an award at work']
};
function bingoEvent(ev) { return ev + ' People Bingo'; }
function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function pbRng(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function pbShuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function cleanPrompt(s) { return String(s || '').replace(/[|~\n\r<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70); }
// Custom prompts travel in the QR link: pe / pm / ph = prompts joined by "~"
function customFrom(params) { var c = {}; LEVELS.forEach(function (l) {
  c[l[0]] = String(params.get('p' + l[0]) || '').split('~').map(cleanPrompt).filter(Boolean).slice(0, 15); }); return c; }
function customParams(c) { var p = {}; LEVELS.forEach(function (l) { if (c && c[l[0]] && c[l[0]].length) p['p' + l[0]] = c[l[0]].join('~'); }); return p; }
// 5x5 card with a FREE centre: 8 easy + 8 medium + 8 hard, shuffled. Any full line of 5 (row, column or diagonal) wins.
var SIZE = 5, FREE = 12, PER_LEVEL = 8;
var LINES = (function () { var L = [], r, c;
  for (r = 0; r < 5; r++) { L.push([0, 1, 2, 3, 4].map(function (c) { return r * 5 + c; })); }
  for (c = 0; c < 5; c++) { L.push([0, 1, 2, 3, 4].map(function (r) { return r * 5 + c; })); }
  L.push([0, 6, 12, 18, 24]); L.push([4, 8, 12, 16, 20]); return L; })();
// Custom prompts get picked first (so the client's own lines show up), then the starter bank fills the rest.
function makeCard(seed, custom) {
  var r = pbRng(seed), out = [];
  LEVELS.forEach(function (l) {
    var mine = pbShuffle((custom && custom[l[0]]) || [], r), pool = pbShuffle(BANK[l[0]], r);
    var pick = [], take = Math.min(3, mine.length);           // at most 3 custom per level, so cards still differ
    for (var i = 0; i < take; i++) pick.push(mine[i]);
    for (i = 0; pick.length < PER_LEVEL && i < pool.length; i++) if (pick.indexOf(pool[i]) < 0) pick.push(pool[i]);
    pick.forEach(function (t) { out.push({ t: t, lv: l[0] }); });
  });
  out = pbShuffle(out, r); out.splice(FREE, 0, { free: true });
  return out;
}
// Best line so far: how many of its 5 are done (FREE counts), and which line
function bestLine(done) { var best = 0, line = null;
  LINES.forEach(function (L) { var n = L.filter(function (i) { return i === FREE || done[i]; }).length; if (n > best) { best = n; line = L; } });
  return { n: best, line: line }; }
// Each photo carries: PB1|playerId|playerName|box|level|personName|prompt
function pbMeta(pid, player, box, lv, person, prompt) {
  var c = function (s, n) { return String(s || '').replace(/[|\n\r<>]/g, ' ').trim().slice(0, n); };
  return ['PB1', c(pid, 8), c(player, 30), box, lv, c(person, 30), c(prompt, 70)].join('|');
}
function pbParse(desc) {
  var p = String(desc || '').split('|'); if (p[0] !== 'PB1' || p.length < 7) return null;
  return { pid: p[1], player: p[2], box: +p[3], lv: p[4], person: p[5], prompt: p.slice(6).join('|') };
}
function lvInfo(lv) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i][0] === lv) return LEVELS[i]; return LEVELS[0]; }
function normName(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9À-￿]/g, ''); }
// Turn the photo list into players: boxes done, best line, finish time (when their first full line landed), repeated names
function pbPlayers(list) {
  var by = {};
  list.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (ph) {
    var m = pbParse(ph.table); if (!m || m.box === FREE || m.box < 0 || m.box > 24) return;
    var p = by[m.pid] || (by[m.pid] = { pid: m.pid, name: m.player, boxes: {}, last: 0, done: 0 });
    p.name = m.player || p.name; p.boxes[m.box] = { id: ph.id, t: ph.t, person: m.person, prompt: m.prompt, lv: m.lv }; p.last = ph.t;
    if (!p.done) { var b = bestLine(p.boxes); if (b.n >= 5) { p.done = ph.t; p.line = b.line; } }
  });
  return Object.keys(by).map(function (k) { var p = by[k], seen = {};
    p.sent = Object.keys(p.boxes).length; var b = bestLine(p.boxes); p.count = b.n; if (!p.line) p.lineNow = b.line; p.dupes = 0;
    Object.keys(p.boxes).forEach(function (b) { var n = normName(p.boxes[b].person); if (seen[n]) p.dupes++; seen[n] = 1; });
    return p; });
}
function pbPlace(n) { return ['1st', '2nd', '3rd'][n] || (n + 1) + 'th'; }

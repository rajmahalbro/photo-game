// Raj Mahal People Bingo: shared by the phone card (bingo-play.html), dashboard (bingo.html) and screen (bingo-screen.html).
// Every guest gets their own 3x3 card: 3 easy + 3 medium + 3 hard "find someone who..." boxes, shuffled per person.
// For each box they snap a photo with that person and type the person's name. 9 different people = full card.
var BINGO_CH = 'rajmahal-bingo';
var LEVELS = [['e', 'Easy', '#2ee08a'], ['m', 'Medium', '#ffd23f'], ['h', 'Hard', '#ff2d3d']];
var BANK = {
  e: ['is wearing glasses', 'is wearing something red', 'has a pet at home', 'drinks coffee every day', 'is wearing a watch',
      'was born in the same month as you', 'has a name starting with the same letter as yours', 'is left-handed', 'has a sibling',
      'is wearing something sparkly', 'loves durian', 'can whistle a tune', 'has a dimple when they smile', 'took a selfie today already',
      'is wearing black shoes'],
  m: ['has travelled to more than 5 countries', 'speaks 3 or more languages', 'plays a musical instrument', 'has run a 10K or longer',
      'has met a celebrity', 'can cook a dish from scratch without a recipe', 'has a birthday this month', 'has a tattoo',
      'has lived or worked in another country', 'drove more than 1 hour to get here', 'has never eaten durian', 'can do a perfect moonwalk',
      'has been to a concert this year', 'has twins in their family', 'can touch their nose with their tongue'],
  h: ['has been skydiving or bungee jumping', 'has been on TV, radio or in a newspaper', 'can say "thank you" in 6 languages',
      'has climbed a mountain over 4,000 m', 'shares your exact birthday', 'has been to 4 or more continents', 'can solve a Rubik’s cube',
      'has won a trophy in a competition', 'has performed on a stage in front of 100+ people', 'has gone scuba diving',
      'has eaten an insect on purpose', 'has run a full marathon', 'was born in a leap year', 'has 3 or more children',
      'can recite 20 digits of pi']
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
// Custom prompts get picked first (so the client's own lines always show up), then the starter bank fills the rest.
function makeCard(seed, custom) {
  var r = pbRng(seed), out = [];
  LEVELS.forEach(function (l) {
    var mine = pbShuffle((custom && custom[l[0]]) || [], r), pool = pbShuffle(BANK[l[0]], r);
    var pick = [], take = Math.min(2, mine.length);           // at most 2 custom per level, so cards still differ
    for (var i = 0; i < take; i++) pick.push(mine[i]);
    for (i = 0; pick.length < 3 && i < pool.length; i++) if (pick.indexOf(pool[i]) < 0) pick.push(pool[i]);
    pick.forEach(function (t) { out.push({ t: t, lv: l[0] }); });
  });
  return pbShuffle(out, r);
}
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
// Turn the photo list into players: boxes done, finish time (when their 9th different box landed), duplicates
function pbPlayers(list) {
  var by = {};
  list.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (ph) {
    var m = pbParse(ph.table); if (!m) return;
    var p = by[m.pid] || (by[m.pid] = { pid: m.pid, name: m.player, boxes: {}, last: 0, done: 0 });
    p.name = m.player || p.name; p.boxes[m.box] = { id: ph.id, t: ph.t, person: m.person, prompt: m.prompt, lv: m.lv }; p.last = ph.t;
    var n = Object.keys(p.boxes).length; if (n >= 9 && !p.done) p.done = ph.t;
  });
  return Object.keys(by).map(function (k) { var p = by[k], seen = {};
    p.count = Object.keys(p.boxes).length; p.dupes = 0;
    Object.keys(p.boxes).forEach(function (b) { var n = normName(p.boxes[b].person); if (seen[n]) p.dupes++; seen[n] = 1; });
    return p; });
}
function pbPlace(n) { return ['1st', '2nd', '3rd'][n] || (n + 1) + 'th'; }

// Shared by the Game Menu and every game dashboard: current event, PIN guard, and the one audience-screen window.
// The venue screen is stage.html: one window the AV person drags to the projector once. It shows whichever game's
// screen the dashboard you opened last asks for, so switching games never means re-dragging windows.
var STAGE_CH = 'rajmahal-stage';
function loadJSON(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (x) { return d; } }
function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }
function eventList() { return loadJSON('rm-photo-events', []); }
function eventInfo(name) { return eventList().filter(function (e) { return e.event === name; })[0] || null; }
// Current event: from the URL if given, else the last one used on this laptop.
function currentEvent() {
  var Q = new URLSearchParams(location.search), last = loadJSON('rm-photo-last', {});
  var ev = cleanEvent(Q.get('event') || last.event), info = eventInfo(ev) || (last.event === ev ? last : {});
  var theme = cleanTheme(Q.get('theme') || info.theme), font = cleanFont(Q.get('font') || info.font, theme);
  return { event: ev, theme: theme, font: font, custom: Q.get('c') || info.custom || '' };
}
function setCurrentEvent(e) {
  saveJSON('rm-photo-last', { event: e.event, theme: e.theme, font: e.font, custom: e.custom });
  var list = eventList().filter(function (x) { return x.event !== e.event; });
  list.unshift({ event: e.event, theme: e.theme, font: e.font, custom: e.custom, used: Date.now() });
  saveJSON('rm-photo-events', list.slice(0, 30));
}
function eventQuery(e) { return new URLSearchParams(themeParams(e.event, e.theme, e.font, e.custom)).toString(); }
function getPin() { try { return sessionStorage.getItem('rm-pin') || ''; } catch (x) { return ''; } }
function needPin() { var p = getPin(); if (!p) location.replace('menu.html'); return p; }
// Venue screen
function stageShow(src) { saveJSON('rm-stage-src', src); new BroadcastChannel(STAGE_CH).postMessage({ type: 'show', src: src }); }
function openStage(src) {
  if (src) stageShow(src);
  var w = window.open('', 'rajmahal-stage', 'popup,width=1280,height=720');
  try { if (w && (!w.location.href || w.location.href === 'about:blank')) w.location.href = 'stage.html?v=1'; } catch (x) {}
  return w;
}
function holdingSrc() { return 'holding.html?v=5&' + eventQuery(currentEvent()); }
// RM logo on every game dashboard: press and hold 1 second (a line draws around it) to go back to the Game Menu.
(function () {
  if (/(menu|stage|holding)\.html$/.test(location.pathname) || typeof document === 'undefined') return;
  var css = document.createElement('style');
  css.textContent = '.deck .mark{position:relative;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none}' +
    '.deck .mark .ring{position:absolute;left:-6px;top:-6px;pointer-events:none;overflow:visible}' +
    '.deck .mark .ring rect{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-dasharray:1 1;stroke-dashoffset:1}' +
    '.deck .mark.holding .ring rect{stroke-dashoffset:0;transition:stroke-dashoffset 1s linear}';
  document.head.appendChild(css);
  var t = 0, on = null;
  function stop() { clearTimeout(t); if (on) { on.classList.remove('holding'); var r = on.querySelector('.ring'); if (r) r.remove(); } on = null; }
  document.addEventListener('pointerdown', function (e) {
    var m = e.target.closest && e.target.closest('.mark'); if (!m) return; e.preventDefault(); stop(); on = m;
    var w = m.offsetWidth + 12, h = m.offsetHeight + 12, rx = parseFloat(getComputedStyle(m).borderTopLeftRadius) + 6 || 14;
    m.insertAdjacentHTML('beforeend', '<svg class="ring" width="' + w + '" height="' + h + '"><rect x="1.5" y="1.5" width="' + (w - 3) +
      '" height="' + (h - 3) + '" rx="' + rx + '" pathLength="1"/></svg>');
    m.getBoundingClientRect(); requestAnimationFrame(function () { if (on === m) m.classList.add('holding'); });
    t = setTimeout(function () { location.href = 'menu.html'; }, 1000);
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (ev) { window.addEventListener(ev, stop); });
  document.addEventListener('pointerleave', stop);
  document.addEventListener('pointerout', function (e) { if (on && !on.contains(e.relatedTarget)) stop(); });
  // Back arrow to the Game Menu, top left before the logo (where people look for "back")
  css.textContent += '.deck .backmenu{flex:none;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px 0 10px;border:0;border-radius:12px;background:var(--panel2);color:var(--ink);font:700 14px var(--body);cursor:pointer;text-decoration:none}' +
    '.deck .backmenu:hover{background:var(--edge)}.deck .backmenu svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
  function addBack() {
    var top = document.querySelector('header.top');
    if (top && !/menu\.html/.test(location.pathname) && !top.querySelector('.backmenu')) top.insertAdjacentHTML('afterbegin', '<a class="backmenu" href="menu.html" title="Back to the Game Menu"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Menu</a>');
  }
  if (document.readyState !== 'loading') addBack(); else document.addEventListener('DOMContentLoaded', addBack);
})();

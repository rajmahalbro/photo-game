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

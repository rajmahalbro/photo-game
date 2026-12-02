// Raj Mahal UI icons: one hand-drawn 24px set, three looks chosen by a class on <body>:
//   ic-line (thin line), ic-bold (bold rounded), ic-duo (line + soft colour fill).
// Parts marked class="f" are the fill areas used by the duotone look.
var ICONS = {
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle class="f" cx="15" cy="7" r="2.2"/><circle class="f" cx="9" cy="17" r="2.2"/>',
  calendar: '<rect class="f" x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14.5h3"/>',
  sun: '<circle class="f" cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  moon: '<path class="f" d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  mode: '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/>',
  screen: '<rect class="f" x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8.5 21h7M12 17v4"/><path d="M10 8.5h4.5V13M14.5 8.5L9.5 13.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowl: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  camera: '<path class="f" d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
  grid: '<rect class="f" x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect class="f" x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
  race: '<path d="M5 21.5V3.5"/><path class="f" d="M5 4.5c2.6-1.6 5.2 1.6 7.8 0s4.6-1.6 6.7 0v9c-2.1-1.6-4.1-1.6-6.7 0S7.6 15 5 13.5z"/><path d="M9 4.6v9.4M13 4.2v9.2M16.7 3.6v9M5 9c2.6-1.6 5.2 1.6 7.8 0s4.6-1.6 6.7 0"/>',
  envelope: '<rect class="f" x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
  palette: '<path class="f" d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 1.5-2.2-.6-1.3.2-2.8 1.7-2.8H18a2.5 2.5 0 0 0 2.5-2.5c0-5.2-3.8-9.5-8.5-9.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.8" r="1"/>',
  motion: '<path d="M3 12h4M3 7h7M3 17h7"/><path class="f" d="M13 5.5l7.5 6.5-7.5 6.5z"/>',
  waves: '<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>',
  timer: '<circle class="f" cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.5h5"/>',
  play: '<path class="f" d="M7 4.5v15l12-7.5z"/>',
  pause: '<rect class="f" x="6" y="4.5" width="4" height="15" rx="1.2"/><rect class="f" x="14" y="4.5" width="4" height="15" rx="1.2"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v4h4"/>',
  upload: '<path d="M12 15.5V4M7 8.5l5-5 5 5"/><path class="f" d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4h5v2.5"/><path class="f" d="M6 6.5l1 13a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5l1-13z"/>',
  trophy: '<path class="f" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3 3 0 0 0 7 10.5M17 6h3v1.5a3 3 0 0 1-3 3M12 14v3.5M8 20.5h8"/>',
  qr: '<rect class="f" x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2"/><path d="M14 14h2.5v2.5M20.5 14v6.5H14M17.5 17.5h.01"/>',
  title: '<rect class="f" x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M12 9v7"/>',
  dice: '<rect class="f" x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r=".6"/><circle cx="15.5" cy="15.5" r=".6"/><circle cx="12" cy="12" r=".6"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle class="f" cx="4.5" cy="6.5" r="1.3"/><circle class="f" cx="4.5" cy="12" r="1.3"/><circle class="f" cx="4.5" cy="17.5" r="1.3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  bell: '<path class="f" d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>',
  star: '<path class="f" d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  pencil: '<path class="f" d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
  game: '<path class="f" d="M7 7.5h10a4.5 4.5 0 0 1 4.4 5.4l-.8 3.9a2.4 2.4 0 0 1-4.1 1.1L14.5 16h-5l-2 1.9a2.4 2.4 0 0 1-4.1-1.1l-.8-3.9A4.5 4.5 0 0 1 7 7.5z"/><path d="M8 10.5v3M6.5 12h3M15.5 11.5h.01M17.5 13h.01"/>',
  warn: '<path class="f" d="M12 3.8l9 15.7H3z"/><path d="M12 10v4M12 17h.01"/>',
  users: '<circle class="f" cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 6"/>'
};
// PartyBox logo "Lid Pop" (Raj picked it 2026-12-02): a thin-line box, no tile. On the menu and PIN screen it loops:
// the lid flips open and the plus shoots out with a boom. On game pages it stays still and plays once on hover.
var PB_LOGO = '<svg class="pbl" viewBox="5 -1 56 54" aria-label="PartyBox" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' +
  '<g class="pb-cube"><path d="M16 22v18l16 8 16-8V22M32 30v18"/><g class="pb-lid"><path d="M32 14l16 8-16 8-16-8z"/></g></g>' +
  '<g class="pb-spark" stroke="#ffd23f" stroke-width="2"><path d="M51 1v-3M59 10h3M57 4l2-2M44 3l-2-2"/></g>' +
  '<path class="pb-plus" d="M51 5v10M46 10h10" stroke="#ff2d3d" stroke-width="3.2"/>' +
  '<circle class="pb-dot" cx="11" cy="11" r="2.4" fill="#3be8ff" stroke="none"/></svg>';
function icon(name, cls) {
  return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}
// Fill every <i data-ic="name"></i> placeholder
function paintIcons(root) {
  (root || document).querySelectorAll('.mark').forEach(function (m) { if (!m.querySelector('.pbl')) { m.textContent = ''; m.insertAdjacentHTML('afterbegin', PB_LOGO); } });
  (root || document).querySelectorAll('[data-ic]').forEach(function (e) { if (!e.firstChild || e.dataset.icDone !== e.dataset.ic) { e.innerHTML = icon(e.dataset.ic); e.dataset.icDone = e.dataset.ic; } });
}
(function () {
  var css = document.createElement('style');
  css.textContent = '.ic{width:1.25em;height:1.25em;flex:none;display:inline-block;vertical-align:-.25em;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.ic .f{fill:none}' +
    '.ic-bold .ic{stroke-width:2.4}' +
    '.ic-duo .ic{stroke-width:1.8}.ic-duo .ic .f{fill:currentColor;fill-opacity:.4}' +
    '.mark .pbl{width:100%;height:100%;overflow:visible}.deck .mark{font-size:0}' +
    '.pb-lid{transform-box:view-box;transform-origin:16px 22px}.pb-plus,.pb-spark{transform-box:fill-box;transform-origin:center}.pb-spark{opacity:0}' +
    '.mark.live .pb-lid,.mark:hover .pb-lid{animation:pbLid 2.8s cubic-bezier(.3,0,.3,1) infinite}.mark.live .pb-plus,.mark:hover .pb-plus{animation:pbShoot 2.8s cubic-bezier(.3,0,.3,1) infinite}' +
    '.mark.live .pb-spark,.mark:hover .pb-spark{animation:pbSpark 2.8s infinite .05s}.mark.live .pb-cube,.mark:hover .pb-cube{animation:pbThud 2.8s infinite}' +
    '@keyframes pbLid{0%,20%,62%,100%{transform:none}32%,48%{transform:translateY(-9px) rotate(-16deg)}}' +
    '@keyframes pbShoot{0%,24%{transform:translate(-14px,14px) scale(.4);opacity:0}34%{opacity:1}42%{transform:translate(0,-2px) scale(1.8) rotate(90deg)}56%,100%{transform:rotate(90deg);opacity:1}}' +
    '@keyframes pbSpark{0%,40%{opacity:0;transform:scale(.3)}46%{opacity:1}62%{opacity:0;transform:scale(1.6)}100%{opacity:0}}' +
    '@keyframes pbThud{0%,58%,70%,100%{transform:none}63%{transform:scale(1.05,.94)}}' +
    '@media (prefers-reduced-motion:reduce){.mark *{animation:none!important}}' +
    'i[data-ic]{font-style:normal;display:inline-flex;align-items:center;justify-content:center}';
  document.head.appendChild(css);
  // Small legal line at the foot of every PartyBox dashboard
  function legal() {
    if (!document.body.classList.contains('deck') || document.querySelector('.legal')) return;
    var f = document.createElement('footer'); f.className = 'legal';
    f.textContent = '\u00a9 ' + new Date().getFullYear() + ' Raj Mahal. All rights reserved. Raj Mahal PartyBox, its games, designs and content belong to Chameleon Global. For authorised event use only.';
    document.body.appendChild(f);
  }
  css.textContent += '.legal{max-width:1100px;margin:28px auto 18px;padding:14px 0 0;border-top:1px solid var(--edge);text-align:center;font:500 11.5px/1.5 var(--body);color:var(--sub);opacity:.75}';
  function boot() { paintIcons(); legal(); }
  if (document.readyState !== 'loading') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();

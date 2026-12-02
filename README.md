# Raj Mahal Game Box

Start here (PIN): `https://rajmahalbro.github.io/photo-game/menu.html`

The Game Menu holds tonight's event and four games. On every dashboard, press and hold the RM logo for 1 second to get back.

| Game | Dashboard | Guests use |
|---|---|---|
| 📸 Table Photo Game | `gallery.html` | `index.html` (QR) |
| 🧩 People Bingo | `bingo.html` | `bingo-play.html` (QR) |
| 🏁 Light Trail Race | `draw.html?game=race` | none (lucky draw from an Excel/CSV list) |
| ✉️ Envelope Wall | `draw.html?game=env` | none |

**One audience screen:** `stage.html` opens from the Game Menu on a holding screen (`holding.html`, "The party is getting started"). Drag it to the projector once; it switches to a game only when you open that game's dashboard.

Photos (photo game + bingo) are saved to Google Drive by the Apps Script backend. People Bingo needs the Dec 2026 `Code.gs` (longer photo labels).

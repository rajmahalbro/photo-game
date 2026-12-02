# Raj Mahal Game Box

Start here (PIN): `https://rajmahalbro.github.io/photo-game/menu.html`

The Game Menu holds tonight's event and four games. On every dashboard, press and hold the RM logo for 1 second to get back.

| Game | Dashboard | Guests use |
|---|---|---|
| 📸 Table Photo Game | `gallery.html` | `index.html` (QR) |
| 🧩 People Bingo | `bingo.html` | `bingo-play.html` (QR) |
| 🏁 Lucky Draw Race | `race.html` | `race-join.html` (QR: name + selfie), or an Excel/CSV list |
| ✉️ Envelope Wall | `draw.html?game=env` | none |

**One audience screen:** `stage.html` opens from the Game Menu on a holding screen (`holding.html`, "The party is getting started"). Drag it to the projector once; it switches to a game only when you open that game's dashboard.

Photos (photo game + bingo) are saved to Google Drive by the Apps Script backend. People Bingo needs the Dec 2026 `Code.gs` (longer photo labels).

## Lucky Draw Race
Plan: `docs/race-plan.md`. Guests sign up on `race-join.html` (name, optional department, selfie in a circle). The dashboard `race.html` draws the winners fairly first (crypto random), then `race-screen.html` plays a scripted race (Christmas KL or Athletics) where the winners cross first, in prize order. Mishaps and captions only happen to racers who aren't winning. Prizes come from their own Excel/CSV (Qty column or "x 10" expands), in draw order. No-show: quick re-roll or race again. Needs the Dec 2026 `Code.gs` (actions `join`, `entries`, `faces`, `drop`).

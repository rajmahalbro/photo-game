# Lucky Draw Race: build plan

Raj's brief (2 Dec 2026): guests scan a QR, type their full name and take a selfie. That is their lucky draw entry.
The draw is a funny race on the venue screen, with each guest's face on a racer.

## How it works
1. **Sign up (guest phone, `race-join.html`).** Scan the QR, type a full name (and department if asked), then take a selfie inside a circle guide. Each phone signs up once.
2. **Entries (Apps Script).** Each entry is saved in the event's Drive folder `<event> Race`, holding the name and department plus a small square selfie. The dashboard lists the entries with the PIN, and fetches up to 20 faces in one call.
3. **Dashboard (`race.html`).**
   - **Entries:** QR sign-ins, or a backup Excel/CSV of names and departments, or names added by hand.
   - **Prizes:** a separate Excel/CSV, or added by hand. Drag or use the arrows to reorder.
   - **Each round:** pick the number of winners, and the next prizes in the list are used. Steps: Line up, then Go, then Winners.
   - **No-show:** re-roll that one prize instantly, or run a new race for it.
   - Nobody wins twice.
   - Theme pads: Christmas KL or Athletics.
4. **Fair winners first.**
   - The winners are drawn with the browser's crypto random from everyone who hasn't won.
   - The race is then scripted from a seed, so the winners cross the line first, in prize order.
   - The preview and the venue screen play the exact same race.
5. **The field.**
   - At most 20 racers on screen: this round's winners plus random others.
   - Names float above the heads.
   - The camera keeps the whole pack in view.
6. **Funny moments.** Only racers who aren't winning get these: a crash between two racers, a breakdown, a fall, running the wrong way. Each one shows a live caption with the guests' names, such as "Aisyah's sleigh just crashed into Ken!".
7. **Themes** (original art, drawn in code):
   - **Snowy KL Christmas:** a highway at night with the city skyline, snow, Santas, elves and snowmen on reindeer, horses and sleds.
   - **Athletics:** a stadium track, with runners in different kits.

## Issues
- [ ] Guest sign-up page with the circle selfie
- [ ] Apps Script: race entries + faces
- [ ] Race dashboard: entries, uploads, prizes, rounds, no-shows
- [ ] Race engine: scripted finish, field of 20, funny moments, captions
- [ ] Theme: Snowy KL Christmas
- [ ] Theme: Athletics
- [ ] Menu tile, README, end-to-end test
- [ ] Later: import names from a PDF or a photo of a list (text reading, with a check screen)

Checkpoints for Raj: mockups of both themes, then the finished game.

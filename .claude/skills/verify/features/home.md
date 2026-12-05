# Home (`/`)

## Sub-features
- Hero: photo (`/robert.jpg`), name, "DevOps Lead", location, "Read my résumé" button, email link.
- "Selected work at Eldermark" cards, "Personal project" (Flightdeck) section, "Contact".
- Header nav anchors: Work `#work`, Project `#flightdeck`, Résumé `/resume.html`, Contact `#contact`.

## How to get to it (user POV)
Open the site root; the header name links back here from other pages.

## Driving it with check-pages.mjs and the browser pane
- `node .claude/skills/verify/scripts/check-pages.mjs` checks title "Robert Puffe | DevOps Lead", key text and every local asset.
- Browser pane: `find` "Sections" (nav landmark), click "Work"/"Contact", confirm `location.hash` and that the heading is in view.

## Gotchas
- Photo fallback: if `/robert.jpg` 404s the page still renders; the script's local-ref check catches it.

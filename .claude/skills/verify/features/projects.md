# Flightdeck case study (`/projects.html`)

## Sub-features
- Sections: The problem, See it running (`#demo`), Architecture (`#architecture`, inline SVG diagram with an aria-label), Why I built it this way (`#decisions`), What broke, and what I tested (`#hardening`), Boundaries and next steps.
- External links: repository, specification, Golf production/development demos.

## How to get to it (user POV)
Header "Project" on the home page goes to `#flightdeck`; its link opens `/projects.html`. "Back to home" returns.

## Driving it with check-pages.mjs and the browser pane
- The script checks title "Flightdeck Case Study | Robert Puffe" and key headings.
- Browser pane: `find` "Flightdeck architecture" to confirm the diagram is in the accessibility tree; screenshot the Architecture section at desktop and mobile widths (the SVG is the likeliest thing to overflow).

## Gotchas
- External demo links point at live AWS apps that may be asleep; don't fail the site check on them.

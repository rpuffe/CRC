# Theme toggle

## Sub-features
- Initial theme follows `prefers-color-scheme` unless `localStorage.theme` is set (inline script in `Base.astro`, before paint).
- Button "Toggle light or dark theme" flips `html.dark` and stores `light`/`dark`.

## How to get to it (user POV)
Sun/moon icon at the right of the header on every page.

## Driving it with the browser pane
1. `navigate` `http://127.0.0.1:4321/`; `javascript_tool`: `localStorage.removeItem('theme'); location.reload()`.
2. Record `document.documentElement.classList.contains('dark')`.
3. `find` "Toggle light or dark theme", click the ref.
4. Confirm the class flipped, `localStorage.getItem('theme')` matches, and `getComputedStyle(document.body).backgroundColor` changed.
5. `navigate` `/resume.html`; confirm the same theme loads (persistence).
6. Cleanup: `localStorage.removeItem('theme')`.

## Gotchas
- Headless Chrome follows the OS appearance unless told otherwise; `check-pages.mjs` pins it with `--blink-settings=preferredColorScheme=0|1`.

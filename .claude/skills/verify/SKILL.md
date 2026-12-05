---
name: verify
description: Serve the robertpuffe.com Astro site locally from a production build and prove its pages load and look right (titles, copy, local assets, light/dark and narrow screenshots, theme toggle). Use after any change under src/, public/ or astro.config.mjs, before saying a site change works.
---

# Verify robertpuffe.com

The surface is three static pages: `/` (home), `/resume.html`, `/projects.html` (Flightdeck case study). The only client-side behaviour is the theme toggle (React island). Verify the production build (`dist/`), not `npm run dev`: that is what CodeBuild ships.

## Launch
```sh
npm ci                      # once per checkout
npm run build               # writes dist/
npx astro preview --port 4321 --host 127.0.0.1
```
Astro 7 preview detaches by itself and prints `Preview server running at http://127.0.0.1:4321 (pid N)`. Ready = `curl -sf -o /dev/null http://127.0.0.1:4321/` exits 0. Port 4321 is used so it never collides with Robert's `npm run dev` on 4173 (`.claude/launch.json`). Rebuild before re-checking: preview serves `dist/` as it was built.

## Doctor (read-only)
```sh
npx astro preview status    # running, pid, uptime; run from this checkout
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4321/resume.html   # 200
```
If status says not running but the port answers, something else owns 4321: pick another port rather than driving it.

## Drive
1. Pages and assets (any OS with Node 22+):
   ```sh
   node .claude/skills/verify/scripts/check-pages.mjs http://127.0.0.1:4321
   ```
   Fails on: non-200 page, wrong `<title>`, missing key text, em dash, missing theme toggle, any local `href`/`src` that is not 200. Writes each page's HTML plus 12 screenshots (3 pages x desktop 1280 / narrow 500 x light / dark) when Chrome is found (`CHROME=` overrides). Edit the `pages` table in the script when page copy or titles change on purpose.
2. Look at the screenshots (Read the PNGs). Check: photo and header render, no text cut off at narrow width, both themes readable.
3. Interactive behaviour (theme toggle, nav anchors, phone width) in the desktop app's browser pane: navigate to `http://127.0.0.1:4321/`, `find` "Toggle light or dark theme", click it, then confirm with `javascript_tool`: `document.documentElement.classList.contains('dark')` flipped and `localStorage.theme` is set; navigate to `/resume.html` and confirm the theme stuck. Use `resize_window` preset `mobile` for a true 375px check. Per-feature steps: `features/`.
4. Copy rules: `bash scripts/check-copy.sh` (em dashes, "built by hand").

## Evidence
`.verify-evidence/<timestamp>/` (gitignored): `summary.json`, page HTML, PNGs. Report the path, the pass/fail lines, and what you saw in the screenshots. Prove the change through the served pages, not by reading source.

## Cleanup
```sh
npx astro preview stop      # stops only the preview this checkout started
```
In the browser pane, clear what you set: `localStorage.removeItem('theme')`. Keep `.verify-evidence/`.

## Limits
Headless Chrome won't lay out narrower than 500px; use the browser pane for phone widths. The visitor-counter API is not on these pages and is only checked live by `scripts/smoke-test.sh` after a deploy. Nothing here deploys; deploys happen only on push to `main`.

# robertpuffe.com verification map

One file per user-facing feature. Read this index, then use the matching file as the recipe.

## Baseline preconditions
- Fresh `npm run build`, served by `npx astro preview --port 4321 --host 127.0.0.1` from this checkout (see `../SKILL.md`).
- Browser-pane checks start with `localStorage.theme` unset on `http://127.0.0.1:4321`.

## Features
| ID | File | Entry points |
|---|---|---|
| home | `home.md` | `/`, header name link |
| resume | `resume.md` | `/resume.html`, header "Résumé", "Read my résumé" button |
| projects | `projects.md` | `/projects.html`, header "Project" on home |
| theme | `theme.md` | header button "Toggle light or dark theme" on every page |

## Proof
Every feature: `check-pages.mjs` pass line for the page, the screenshot(s) you looked at, and for `theme` the before/after `dark` class and stored value.

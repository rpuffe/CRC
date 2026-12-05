# robertpuffe.com (Cloud Resume Challenge)

Stakes: critical

Robert Puffe's résumé site. Astro 7 + Tailwind 4 + shadcn/ui, rendered to static HTML in `dist/` and served from S3 behind CloudFront.

## Layout
- `src/pages/` `index.astro`, `resume.astro`, `projects.astro` (Flightdeck case study). `build.format: "file"` keeps URLs as `/resume.html`, `/projects.html`.
- `src/data/resume.ts` holds the résumé copy; edit copy there, not in page markup.
- `src/layouts/Base.astro` shared head/header/footer; `src/styles/globals.css` theme tokens.
- `public/` is copied as-is: photo `robert.jpg`, favicons, `Robert-Puffe-Resume.pdf` (stable filename, overwritten in place).
- `deploy/` CloudFormation template + `deployparams.yml`; `scripts/` validate, smoke-test, make-pdf, check-copy.
- There is no `site/` dir any more; old branches and notes that mention `site/index.html` or a `?v=N` stylesheet query predate the Astro rebuild. Astro hashes assets, so no manual cache busting.

## Build and verify
- `npm ci && npm run build` then `SRC_DIR=dist EXPECTED_CONTENT="Robert Puffe" bash scripts/validate.sh` (same check as CodeBuild and the `validate-site` GitHub workflow).
- `bash scripts/check-copy.sh` (after a build) fails on em dashes or "built by hand" style claims in the built pages.
- `npm run dev` serves on http://localhost:4173. To prove a change, use the `verify` skill (`.claude/skills/verify/`): production build, preview on 4321, page/asset checks and screenshots.
- `npm run pdf` rebuilds and prints `dist/resume.html` to `public/Robert-Puffe-Resume.pdf` with headless Chrome (macOS path by default, `CHROME=` to override).

## Deploy (dangerous: pushes go live)
- A push to `main` touching `src/`, `public/`, `scripts/`, `package*.json`, `astro.config.mjs` or `buildspec.yml` fires the CodeBuild webhook (not CodePipeline): build, validate, `aws s3 sync dist/ --delete`, CloudFront invalidation, then `scripts/smoke-test.sh` against the live site.
- Other branches and PRs do not deploy (webhook HEAD_REF filter `^refs/heads/main$`). Merging a PR does.
- Pushes to `deploy/` update the CloudFormation stack via Git sync. `validate.sh`/`smoke-test.sh` are generic and shared with Robert's other static sites; keep them env-driven.
- The visitor-counter API is only checked by `smoke-test.sh`; the Astro pages don't call it. Its CORS allows localhost ports.

## Copy rules
| Rule | Enforced by |
|---|---|
| No em dashes in site copy (they read as AI-generated) | `scripts/check-copy.sh`, CI `validate-site` |
| Never claim the site was built or written "by hand"; credit AI pair programming | `scripts/check-copy.sh`, CI `validate-site` |
| Humble first person: "I work on / I help" over "I own / I drive / I led"; no swagger | judgment |
| The site deploys via a CodeBuild webhook, not CodePipeline (CodePipeline is fine in job bullets) | judgment |
| Facts and numbers come only from Robert; never invent metrics or money figures | judgment |
| Keep site and PDF consistent (titles, dates, environment counts); regenerate PDF with `npm run pdf` | judgment |
| Don't name employer products or describe its AWS account layout; no phone number on the site | judgment |
| DevOps Engineer and DevOps Lead stay one stacked entry (same duties); don't split it | judgment |
| Keep the terminal-flavoured look and the "how this site works" architecture section; no certifications section unless Robert asks | judgment |

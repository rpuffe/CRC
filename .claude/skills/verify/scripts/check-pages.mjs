#!/usr/bin/env node
// Drive the served site over HTTP and capture screenshots.
// Usage: node .claude/skills/verify/scripts/check-pages.mjs [baseUrl] [evidenceDir]
//   baseUrl      default http://127.0.0.1:4321
//   evidenceDir  default .verify-evidence/<timestamp>
// Exit 1 if any page or local asset fails. Screenshots need Chrome (CHROME=path
// overrides; macOS and Windows default install paths are tried). Headless Chrome
// will not lay out narrower than 500px, so "narrow" shots are 500px wide (still
// below Tailwind's 640px sm breakpoint); use the browser pane for true phone widths.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

const base = (process.argv[2] || "http://127.0.0.1:4321").replace(/\/$/, "");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const out = resolve(process.argv[3] || join(".verify-evidence", stamp));
mkdirSync(out, { recursive: true });

// What a visitor must see on each page. Keep in sync with src/pages/*.astro.
const pages = [
  { path: "/", title: "Robert Puffe | DevOps Lead", text: ["Robert Puffe", "Selected work at Eldermark", "Read my résumé", "Contact"] },
  { path: "/resume.html", title: "Résumé | Robert Puffe", text: ["Summary", "Experience", "Skills", "promoted to DevOps Lead"] },
  { path: "/projects.html", title: "Flightdeck Case Study | Robert Puffe", text: ["Flightdeck", "Architecture", "What broke, and what I tested"] },
];

const failures = [];
const fail = (msg) => { failures.push(msg); console.log(`FAIL ${msg}`); };
const checkedAssets = new Map();

async function status(url) {
  if (!checkedAssets.has(url)) {
    checkedAssets.set(url, fetch(url).then((r) => r.status, () => 0));
  }
  return checkedAssets.get(url);
}

for (const page of pages) {
  const url = base + page.path;
  const res = await fetch(url).catch(() => null);
  if (!res || res.status !== 200) { fail(`${page.path} -> HTTP ${res ? res.status : "unreachable"}`); continue; }
  const html = await res.text();
  writeFileSync(join(out, (page.path === "/" ? "index" : page.path.slice(1).replace(".html", "")) + ".html"), html);

  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (title !== page.title) fail(`${page.path} title "${title}" != "${page.title}"`);
  for (const t of page.text) if (!html.includes(t)) fail(`${page.path} missing text "${t}"`);
  if (/—|&mdash;/.test(html)) fail(`${page.path} contains an em dash`);
  if (!html.includes('aria-label="Toggle light or dark theme"')) fail(`${page.path} has no theme toggle`);

  const refs = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const ref of new Set(refs)) {
    const code = await status(base + ref);
    if (code !== 200) fail(`${page.path} -> ${ref} HTTP ${code}`);
  }
  console.log(`ok   ${page.path} (${new Set(refs).size} local refs)`);
}

const chrome = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));

const shots = [];
if (!chrome) {
  console.log("skip screenshots: Chrome not found (set CHROME=path)");
} else {
  for (const page of pages) {
    for (const [label, size] of [["desktop", "1280,1600"], ["narrow", "500,1600"]]) {
      for (const scheme of ["light", "dark"]) {
        const file = join(out, `${page.path === "/" ? "index" : page.path.slice(1, -5)}-${label}-${scheme}.png`);
        const args = ["--headless", "--disable-gpu", "--hide-scrollbars", `--window-size=${size}`, `--screenshot=${file}`];
        args.push(`--blink-settings=preferredColorScheme=${scheme === "dark" ? 0 : 1}`);
        spawnSync(chrome, [...args, base + page.path], { stdio: "ignore", timeout: 60000 });
        if (existsSync(file)) shots.push(file); else fail(`screenshot not written: ${file}`);
      }
    }
  }
  console.log(`${shots.length} screenshots written`);
}

writeFileSync(join(out, "summary.json"), JSON.stringify({ base, failures, screenshots: shots }, null, 2));
console.log(`evidence: ${out}`);
console.log(failures.length ? `${failures.length} failure(s)` : "All page checks passed.");
process.exit(failures.length ? 1 : 0);

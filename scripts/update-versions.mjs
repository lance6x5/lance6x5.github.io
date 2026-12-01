// Silverlight DevTech homepage · © 2026 Silverlight DevTech.
// Writes versions.json: the current version of every app in apps.js, read
// from its GitHub repo, so each card can show it. Sources, in order:
//   1. "version" in package.json on the default branch
//   2. a VERSION constant in js/version.js, version.js or src/version.js
//   3. the latest release, then the latest tag (a leading "v" is dropped)
//   4. the newest "## [x.y.z]" or "## x.y.z" heading in CHANGELOG.md
//   5. a version-looking string in sw.js (cache names like "app-v1.2.3")
// An app with none of these is left out, and its card shows no version.
// Run by .github/workflows/versions.yml (GITHUB_TOKEN), or by hand:
//   node scripts/update-versions.mjs          (needs GITHUB_TOKEN or GH_TOKEN)
//   node scripts/update-versions.mjs --gh     (uses the gh CLI instead of fetch)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const USE_GH = process.argv.includes("--gh");
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
const SEMVER = /\bv?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\b/;

/** GET a GitHub API path; null on 404 or any error. @param {string} p */
async function api(p) {
  try {
    if (USE_GH) return JSON.parse(execFileSync("gh", ["api", p], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
    const res = await fetch(`https://api.github.com/${p}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "silverlight-homepage", ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) },
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/** A file's text from the repo's default branch, or null. @param {string} repo @param {string} file */
async function file(repo, file) {
  const r = await api(`repos/${repo}/contents/${file}`);
  return r && r.content ? Buffer.from(r.content, "base64").toString("utf8") : null;
}

/** @param {string} repo @returns {Promise<string | null>} */
export async function versionOf(repo) {
  const pkg = await file(repo, "package.json");
  if (pkg) {
    try {
      const v = JSON.parse(pkg).version;
      if (typeof v === "string" && SEMVER.test(v)) return v;
    } catch {}
  }
  for (const f of ["js/version.js", "version.js", "src/version.js"]) {
    const m = /VERSION\s*=\s*['"](\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)['"]/.exec((await file(repo, f)) ?? "");
    if (m) return m[1];
  }
  const rel = await api(`repos/${repo}/releases/latest`);
  if (rel && SEMVER.test(rel.tag_name ?? "")) return SEMVER.exec(rel.tag_name)[1];
  const tags = await api(`repos/${repo}/tags?per_page=1`);
  if (Array.isArray(tags) && tags[0] && SEMVER.test(tags[0].name)) return SEMVER.exec(tags[0].name)[1];
  const log = await file(repo, "CHANGELOG.md");
  if (log) {
    const v = changelogVersion(log);
    if (v) return v;
  }
  const sw = await file(repo, "sw.js");
  if (sw && SEMVER.test(sw)) return SEMVER.exec(sw)[1];
  return null;
}

/** The newest released version in a changelog ("Unreleased" is skipped). @param {string} text */
export function changelogVersion(text) {
  for (const line of text.split(/\r?\n/)) {
    const m = /^##\s+\[?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\]?/.exec(line);
    if (m) return m[1];
  }
  return null;
}

/** The app catalogue, read by running apps.js in a sandbox. */
export function loadApps() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "apps.js"), "utf8"), sandbox);
  return { site: sandbox.window.SITE, apps: sandbox.window.APPS };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { site, apps } = loadApps();
  /** @type {Record<string, string>} */
  const versions = {};
  const missing = [];
  for (const a of apps) {
    const v = await versionOf(`${site.owner}/${a.id}`);
    if (v) versions[a.id] = v;
    else missing.push(a.id);
  }
  const out = path.join(ROOT, "versions.json");
  const next = JSON.stringify({ apps: versions }, null, 2) + "\n";
  const prev = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
  if (next !== prev) fs.writeFileSync(out, next);
  console.log(`${Object.keys(versions).length} versions${next === prev ? " (unchanged)" : " written"}${missing.length ? `; none found for: ${missing.join(", ")}` : ""}`);
}
